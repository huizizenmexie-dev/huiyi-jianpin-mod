import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { gzipSync } from "node:zlib";
import { chromium, type Page } from "playwright-core";
import { preview } from "vite";
import { LOCALES } from "../client/src/i18n/config";
import { WEB3FORMS_ENDPOINT } from "../client/src/lib/web3Forms";

declare const axe: typeof import("axe-core");
const axeScript = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const product = "soy-lecithin-powder";
const detail = `products/${product}/`;
// Sum the gzipped JS responses of a cold visit. External analytics are blocked.
// Leave some room for translations and toolchain changes, but not an entire UI library.
const budgets = new Map([
  ["", 90_000],
  ["products/", 96_000],
  [detail, 97_000],
  ["contact/", 100_000],
]);
const routes = [
  ...Array.from(budgets.keys()),
  "insights/",
  "insights/high-purity-lecithin-granules-guide/",
  "quality/",
  "industry-solutions/",
  "about/",
];

async function visit(page: Page, path: string) {
  const scripts: Promise<number>[] = [];
  const sizes = (response: import("playwright-core").Response) => {
    if (response.request().resourceType() === "script" && response.ok()) {
      scripts.push(response.body().then(bytes => gzipSync(bytes).length));
    }
  };
  page.on("response", sizes);
  try {
    const response = await page.goto(path);
    assert.equal(response?.status(), 200, path);
    await page
      .locator('link[rel="canonical"]:not([data-prerendered])')
      .waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);
    return (await Promise.all(scripts)).reduce((sum, n) => sum + n, 0);
  } finally {
    page.off("response", sizes);
  }
}

async function checkPage(page: Page, path: string, route: string) {
  const bytes = await visit(page, path);
  const limit = budgets.get(route);
  if (limit)
    assert(
      bytes > 0 && bytes <= limit,
      `${path} JS ${bytes} bytes, budget ${limit}`
    );
  await page.addScriptTag({ path: axeScript });
  const violations = await page.evaluate(async () => {
    const result = await axe.run({
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"],
      },
    });
    return result.violations.map(rule => [
      rule.id,
      rule.nodes[0].target,
      rule.nodes[0].failureSummary,
    ]);
  });
  assert.deepEqual(
    violations,
    [],
    `${path} accessibility ${JSON.stringify(violations)}`
  );
  if (route === "products/" || route === "insights/") {
    const { listed, linked } = await page.evaluate(() => {
      const data = JSON.parse(
        document.getElementById("ld-items")!.textContent!
      );
      const links = document.querySelectorAll<HTMLAnchorElement>(
        "main a.product-card, main a:has(article)"
      );
      return {
        listed: data.itemListElement.map(
          (entry: { url: string }) => new URL(entry.url).pathname
        ),
        linked: Array.from(links, a => a.pathname),
      };
    });
    assert.deepEqual(
      listed,
      linked,
      `${path} list order differs from visible links`
    );
  }
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - window.innerWidth;
    });
    assert(overflow <= 1, `${path} overflows by ${overflow}px at ${width}px`);
  }
  console.log(`PASS ${path} (${bytes} bytes gzip JS)`);
}

async function checkInquiry(page: Page, submissions: Record<string, string>[]) {
  await visit(page, "en/products/");
  await page.locator(".product-navigation summary").press("Enter");
  await page.keyboard.press("Tab");
  assert(
    await page.locator(".product-nav-dropdown a:first-child:focus").count()
  );
  await page.keyboard.press("Escape");
  assert(await page.locator(".product-navigation summary:focus").count());
  const filters = page.locator(".catalogue-filters button");
  await filters.nth(2).click();
  const count = await page.locator(".product-card").count();
  assert(count > 0 && count < 10, "Product filtering");
  await page.locator(`a.product-card[href*="${product}"]`).click();
  await page.locator("#ld-product").waitFor({ state: "attached" });
  assert.equal(await page.locator("#ld-items").count(), 0);
  await page.setViewportSize({ width: 375, height: 812 });
  const language = page.locator(".language-trigger select");
  await language.focus();
  await language.selectOption("ar");
  await page.waitForSelector('html[lang="ar"][dir="rtl"]');
  assert(await language.evaluate(el => el === document.activeElement));
  const name = await page.locator("h1").innerText();
  await page.locator('.request-choices a[href*="request=coa"]').click();
  const inquiry = page.locator("#inquiryForm");
  await page.waitForFunction(() =>
    document
      .querySelector<HTMLTextAreaElement>("#inquiryForm textarea")
      ?.value.includes("COA")
  );
  assert(
    (await inquiry.locator("[name=inquirySubject]").inputValue()).includes(name)
  );
  await inquiry.locator("[name=name]").fill("Browser test");
  await inquiry.locator("[name=email]").fill("test@example.com");
  await inquiry.locator("textarea").fill("Edited test request");
  assert.equal(submissions.length, 0);
  await inquiry.locator("button").click();
  await inquiry.locator('[role="status"] a').waitFor();
  assert.equal(
    await inquiry.locator("textarea").inputValue(),
    "Edited test request"
  );
  await inquiry.locator("button").click();
  await inquiry.locator(".form-status.text-earth-green").waitFor();
  assert.equal(submissions.length, 2);
  assert.equal(submissions[1].source_product_slug, product);
  assert.equal(submissions[1].message, "Edited test request");
  assert.equal(submissions[1].source_request, "coa");
  const quote = page.locator("#quoteForm");
  assert.equal(await quote.locator("[name=product]").inputValue(), name);
  await quote.locator("button").click();
  assert(await quote.locator("[name=company]:focus").count());
  for (const [field, value] of Object.entries({
    company: "Example",
    name: "Test",
    email: "buyer@example.com",
    country: "France",
    application: "Bakery",
    monthlyQuantity: "10 kg",
  })) {
    await quote.locator(`[name="${field}"]`).fill(value);
  }
  await quote.locator("[name=documents]").first().check();
  await quote.locator("[name=documents]").last().check();
  await quote.locator("[name=sampleRequest]").selectOption("yes");
  await quote.locator("button").click();
  await quote.locator(".form-status.text-earth-green").waitFor();
  assert.equal(submissions.length, 3);
  assert.equal(submissions[2].documents, "COA, SDS / MSDS");
  assert.equal(submissions[2].sampleRequest, "yes");
  console.log(
    "PASS keyboard, filters, language, product inquiry, retry and quote"
  );
}

async function main() {
  const server = await preview({
    preview: { host: "127.0.0.1", port: 0, open: false },
  });
  try {
    const address = server.httpServer.address();
    assert(address && typeof address !== "string");
    const origin = `http://127.0.0.1:${address.port}`;
    const browser = await chromium.launch({
      channel: process.env.USE_BUNDLED_CHROMIUM ? undefined : "chrome",
    });
    try {
      const context = await browser.newContext({
        baseURL: origin + server.config.base,
        reducedMotion: "reduce",
        serviceWorkers: "block",
      });
      const submissions: Record<string, string>[] = [];
      const errors: string[] = [];
      await context.route("**/*", async route => {
        const request = route.request();
        if (
          new URL(request.url()).origin === origin &&
          request.method() === "GET"
        )
          return route.continue();
        if (request.url() !== WEB3FORMS_ENDPOINT) return route.abort();
        // Exercise an error and an explicit retry without a network submission.
        if (request.method() === "POST")
          submissions.push(request.postDataJSON());
        return route.fulfill({
          headers: {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Headers": "Content-Type",
          },
          json: { success: submissions.length > 1 },
        });
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10_000);
      page.on("pageerror", err => errors.push(`${page.url()} ${err.message}`));
      for (const locale of LOCALES) {
        for (const route of routes) {
          await page.setViewportSize({ width: 375, height: 812 });
          await checkPage(page, locale + "/" + route, route);
        }
      }
      await checkInquiry(page, submissions);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
