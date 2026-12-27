import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const script = fileURLToPath(new URL("./submit-indexnow.mjs", import.meta.url));
const key = "test-key-12345";

test("default IndexNow key matches the exact committed file bytes", async () => {
  const source = await readFile(script, "utf8");
  const published = source.match(/env\.INDEXNOW_KEY \|\| "([a-f0-9]{32})"/)?.[1];
  assert.ok(published);
  const file = new URL(`../client/public/${published}.txt`, import.meta.url);
  assert.deepEqual(await readFile(file), Buffer.from(published));
});

for (const [scenario, statuses, expectedPosts, expected, exitCode] of [
  ["accepted", [200], 1, /200: IndexNow acknowledged 1/, 0],
  ["pending", [202], 1, /202:.*key validation is pending/, 0],
  ["forbidden", [403], 1, /failed: IndexNow HTTP 403/, 1],
  ["wrong host response", [422], 1, /failed: IndexNow HTTP 422/, 1],
  ["temporary failure", [503, 200], 2, /200: IndexNow acknowledged/, 0],
  ["exhausted retries", [429, 429, 429], 3, /failed: IndexNow HTTP 429/, 1],
  ["key mismatch", [], 0, /must return HTTP 200 and the configured key/, 1],
  ["newline", [], 0, /trailing line breaks/, 1],
  ["BOM", [], 0, /BOM/, 1],
  ["challenge", [], 0, /Cloudflare returned a challenge/, 1],
  ["HTML", [], 0, /content type/, 1],
  ["key redirect", [], 0, /HTTP 301/, 1],
  ["key rollout", [200], 1, /200: IndexNow acknowledged 1/, 0],
  ["custom key path", [200], 1, /200: IndexNow acknowledged 1/, 0],
  ["verify only", [], 0, /Verified public key and 1 sitemap URLs/, 0],
  ["out of scope URL", [], 0, /Expected 1–10000 sitemap URLs/, 1],
]) {
  test(scenario, async t => {
    let posts = 0;
    let reads = 0;
    const keyPath = scenario === "custom key path" ? "/ownership.txt" : "/" + key + ".txt";
    let submitted;
    const server = createServer(async (request, response) => {
      if (request.url === "/sitemap.xml") {
        const site = scenario === "out of scope URL" ? "https://example.invalid" : origin;
        response.end(`<urlset><url><loc>${site}/en/</loc></url></urlset>`);
      } else if (request.url === keyPath) {
        reads++;
        if (scenario === "key rollout" && reads === 1) return response.writeHead(404).end();
        if (scenario === "key redirect") return response.writeHead(301, { Location: "/" }).end();
        if (scenario === "challenge") return response.writeHead(403, { "cf-mitigated": "challenge" }).end();
        response.setHeader("Content-Type", scenario === "HTML" ? "text/html" : "text/plain; charset=utf-8");
        const invalid = { "key mismatch": "wrong", newline: key + "\n", BOM: "\uFEFF" + key };
        response.end(invalid[scenario] ?? key);
      } else if (request.url === "/notify" && request.method === "POST") {
        let json = "";
        for await (const chunk of request) json += chunk;
        submitted = JSON.parse(json);
        response.writeHead(statuses[posts++] || 500).end();
      } else {
        response.writeHead(404).end();
      }
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    const origin = `http://127.0.0.1:${server.address().port}`;
    const keyLocation = scenario === "custom key path" ? origin + keyPath : "";
    const result = await run(process.execPath, [script], { env: {
      ...process.env, SITE_ORIGIN: origin, INDEXNOW_KEY: key, INDEXNOW_KEY_LOCATION: keyLocation,
      INDEXNOW_ENDPOINT: origin + "/notify", INDEXNOW_SITEMAP_PATH: join(tmpdir(), "indexnow-test-no-sitemap-" + server.address().port),
      INDEXNOW_RETRY_DELAY_MS: "0", INDEXNOW_MAX_ATTEMPTS: "3", INDEXNOW_DRY_RUN: "0",
      INDEXNOW_VERIFY_ONLY: scenario === "verify only" ? "1" : "0", GITHUB_STEP_SUMMARY: "",
    } }).catch(error => error);
    assert.equal(result.code ?? 0, exitCode);
    assert.match(result.stdout + result.stderr, expected);
    assert.equal(posts, expectedPosts);
    if (scenario === "key rollout") assert.equal(reads, 2);
    if (posts) assert.deepEqual(submitted, {
      host: new URL(origin).host, key, ...(keyLocation ? { keyLocation } : {}), urlList: [origin + "/en/"],
    });
  });
}
