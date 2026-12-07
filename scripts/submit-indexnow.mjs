import { appendFile, readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const env = process.env;
const origin = new URL(env.SITE_ORIGIN || "https://lecprima.com").origin;
const key = env.INDEXNOW_KEY || "fe393f1f46b7ffcb746b5cff3661cfbfb127389f73ff6e422e73edfa9802fdba";
const keyLocation = new URL(env.INDEXNOW_KEY_LOCATION || `${origin}/${key}.txt`);
const endpoint = env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
const sitemapPath = env.INDEXNOW_SITEMAP_PATH || "dist/public/sitemap.xml";
const agent = { "User-Agent": "Lecprima-IndexNow/1.0" };

async function loadSitemap() {
  try {
    return await readFile(sitemapPath, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const response = await fetch(`${origin}/sitemap.xml`, { headers: agent, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Published sitemap returned HTTP ${response.status}.`);
  return response.text();
}

async function notify() {
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key) || keyLocation.origin !== origin) {
    throw new Error("Check the IndexNow key format and the host of its verification file.");
  }
  const sitemap = await loadSitemap();
  const urls = [...new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1].trim().replaceAll("&amp;", "&")))];
  if (!urls.length || urls.length > 10000 || urls.some(url => new URL(url).origin !== origin)) {
    throw new Error(`Expected 1–10000 sitemap URLs on ${origin}.`);
  }
  if (env.INDEXNOW_DRY_RUN === "1") return `Dry run: verified ${urls.length} local sitemap URLs.`;

  const keyResponse = await fetch(keyLocation, { headers: agent, redirect: "error", signal: AbortSignal.timeout(15000) });
  if (keyResponse.status !== 200 || (await keyResponse.text()).trim() !== key) {
    throw new Error(`Verification file ${keyLocation} must return HTTP 200 and the configured key as plain text (HTTP ${keyResponse.status}).`);
  }
  if (env.INDEXNOW_VERIFY_ONLY === "1") return `Verified public key and ${urls.length} sitemap URLs; no URLs submitted.`;

  const payload = JSON.stringify({ host: new URL(origin).host, key, keyLocation: keyLocation.href, urlList: urls });
  const attempts = Math.max(1, Math.min(5, Number.parseInt(env.INDEXNOW_MAX_ATTEMPTS || "3", 10) || 1));
  const retryDelay = Math.max(0, Number(env.INDEXNOW_RETRY_DELAY_MS ?? "10000") || 0);
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let response;
    try {
      response = await fetch(endpoint, { method: "POST", headers: { ...agent, "Content-Type": "application/json; charset=utf-8" }, body: payload, signal: AbortSignal.timeout(20000) });
    } catch (error) {
      if (attempt === attempts) throw error;
      console.warn(`IndexNow network error on attempt ${attempt}: ${error.message}`);
    }
    if (response) {
      const detail = (await response.text()).slice(0, 400);
      if (response.status === 200) return `HTTP 200: IndexNow acknowledged ${urls.length} submitted URLs.`;
      if (response.status === 202) return `HTTP 202: IndexNow received ${urls.length} URLs; key validation is pending.`;
      const hint = [403, 422].includes(response.status) ? ` Check host ownership and keyLocation ${keyLocation} with the receiving engine.` : "";
      const error = `IndexNow HTTP ${response.status}: ${detail}.${hint}`;
      const transient = [408, 429].includes(response.status) || response.status >= 500;
      if (!transient || attempt === attempts) throw new Error(error);
      console.warn(`${error} Retrying after attempt ${attempt}.`);
    }
    await delay(retryDelay);
  }
}

let receipt;
try {
  receipt = await notify();
  console.log(receipt);
} catch (error) {
  receipt = `IndexNow failed: ${error.message}`;
  console.error(receipt);
  process.exitCode = 1;
}
if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, `\n### IndexNow\n\n${receipt}\n`);
