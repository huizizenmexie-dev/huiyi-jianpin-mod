import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse, type DefaultTreeAdapterTypes as Html } from "parse5";
import { srcsetReferences } from "./srcset-references";
import {
  DEFAULT_LOCALE,
  LOCALES,
  PAGE_PATHS,
  INSIGHT_SLUGS,
  PRODUCT_SLUGS,
  allRoutes,
  isIndexableRoute,
  type Locale,
} from "../client/src/content/routes";
import { BRAND_ASSETS, PRODUCT_IMAGES, SITE_IMAGES } from "../client/src/content/media";
import { INSIGHT_ARTICLES, insightPath } from "../client/src/content/insights-index";
import { getTrialLinks } from "../client/src/content/insights/trial-links";
import { CONTACT } from "../client/src/content/site";
import {
  BASE_PATH,
  SITE_ORIGIN,
  buildCanonicalUrl,
  buildPublicPath,
  buildPublicAssetPath,
  buildRoutePath,
  buildSitemapUrl,
  stripBasePath,
} from "../client/src/content/url";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist", "public");
const checks: Array<{ ok: boolean; message: string }> = [];

function check(ok: boolean, message: string) {
  checks.push({ ok, message });
  console.log(`${ok ? "PASS" : "FAIL"} ${message}`);
}

function htmlPath(locale: Locale, routePath: string) {
  const clean = buildRoutePath(locale, routePath).replace(/^\/|\/$/g, "");
  return join(DIST, clean, "index.html");
}

function attr(content: string, pattern: RegExp) {
  return content.match(pattern)?.[1] || "";
}

function elements(node: Html.ParentNode): Html.Element[] {
  const result: Html.Element[] = [];
  for (const child of node.childNodes) {
    if ("tagName" in child) {
      result.push(child, ...elements(child));
    }
  }
  return result;
}

function attribute(el: Html.Element, name: string) {
  return el.attrs.find(attr => attr.name === name)?.value;
}

function hasHeadDescription(nodes: Html.Element[]) {
  const descriptions = nodes.filter(el => el.tagName === "meta" &&
    el.parentNode?.nodeName === "head" && attribute(el, "name") === "description");
  return descriptions.length === 1 && Boolean(attribute(descriptions[0], "content")?.trim());
}

function hasEmailException(link: Html.Element) {
  const siblings = link.parentNode?.childNodes ?? [];
  const at = siblings.indexOf(link);
  const before = siblings[at - 1];
  const after = siblings[at + 1];
  return before && "data" in before && before.data === "email_off" &&
    after && "data" in after && after.data === "/email_off";
}

function visibleWithin(el: Html.Element, ancestor: Html.Element) {
  let node: Html.ParentNode | null = el;
  while (node && "tagName" in node) {
    if (attribute(node, "hidden") !== undefined || attribute(node, "aria-hidden") === "true" ||
      /display:\s*none|visibility:\s*hidden|opacity:\s*0(?:;|$)/.test(attribute(node, "style") ?? "")) return false;
    if (node === ancestor) return true;
    node = node.parentNode;
  }
  return false;
}

function sitemapUrls() {
  const sitemapPath = join(DIST, "sitemap.xml");
  if (!existsSync(sitemapPath)) return [];
  const xml = readFileSync(sitemapPath, "utf-8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

// Count links in the page content only. Global navigation must not hide a
// missing product reference or a missing return path from a product page.
function validateGuideLinks(mainLinks: Map<string, string[]>) {
  for (const locale of LOCALES) {
    const covered = new Set<string>();
    for (const article of INSIGHT_ARTICLES) {
      if (article.localeStatus[locale] !== "ready") continue;
      const guide = buildPublicPath(locale, insightPath(article.slug));
      const products = [
        ...article.productSlugs,
        ...getTrialLinks(article.slug).map(link => link.product),
      ];
      check(new Set(products).size === products.length, `${guide} has distinct ingredient references`);
      for (const slug of products) {
        const product = buildPublicPath(locale, `/products/${slug}`);
        covered.add(slug);
        check(Boolean(mainLinks.get(guide)?.includes(product)), `${guide} visibly links to ${product}`);
        check(Boolean(mainLinks.get(product)?.includes(guide)), `${product} visibly links to ${guide}`);
      }
    }
    for (const slug of PRODUCT_SLUGS) {
      check(covered.has(slug), `${locale} ${slug} has a related guide`);
    }
  }
}

function robotsSitemapUrl() {
  const robotsPath = join(DIST, "robots.txt");
  if (!existsSync(robotsPath)) return "";
  return attr(readFileSync(robotsPath, "utf-8"), /^Sitemap:\s*(\S+)/m);
}

function collectFiles(dir: string, suffix: string): string[] {
  const files: string[] = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...collectFiles(full, suffix));
    } else if (entry.endsWith(suffix)) {
      files.push(full);
    }
  }
  return files;
}

function localFileForPublicPath(publicPath: string) {
  const parsed = new URL(publicPath, SITE_ORIGIN);
  const clean = stripBasePath(parsed.pathname).replace(/^\/+/, "");
  return join(DIST, clean);
}

function validateAssetReferences(content: string, routeLabel: string) {
  const refs = [
    ...content.matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+)"/g),
    ...content.matchAll(/data-src="([^"]+)"/g),
    ...content.matchAll(/url\((?:&quot;|&#x27;|["'])?([^\s)"']+?)(?:&quot;|&#x27;|["'])?\)/g),
  ].map((match) => match[1]);

  // Picture sources, img fallbacks and image preloads can all reference srcsets.
  refs.push(...srcsetReferences(content));

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|#)/.test(ref)) continue;
    if (ref.startsWith("/assets/") || ref.includes("/assets/")) {
      if (BASE_PATH !== "/") {
        check(ref.startsWith(`${BASE_PATH}assets/`), `${routeLabel} built asset ${ref} includes base path`);
      }
      check(existsSync(localFileForPublicPath(ref)), `${routeLabel} built asset ${ref} exists`);
    }
    if (/\/(?:images|products|fonts)\//.test(ref)) {
      check(ref.startsWith(BASE_PATH), `${routeLabel} public media ${ref} preserves base path`);
      check(existsSync(localFileForPublicPath(ref)), `${routeLabel} public media ${ref} exists`);
    }
  }
}

function validateInternalLinks(links: string[], routeLabel: string, idsByPath: Map<string, Set<string>>) {
  const current = new URL(routeLabel, SITE_ORIGIN);
  for (const href of links) {
    const target = new URL(href, current);
    if (target.origin !== current.origin || !/^https?:$/.test(target.protocol)) continue;
    check(target.pathname.startsWith(BASE_PATH), `${routeLabel} link ${href} preserves base path`);
    const currentLocale = stripBasePath(current.pathname).split("/")[1];
    check(stripBasePath(target.pathname).split("/")[1] === currentLocale, `${routeLabel} link ${href} stays in its language`);
    const targetIds = idsByPath.get(target.pathname);
    check(Boolean(targetIds), `${routeLabel} link ${href} resolves to a built route`);
    if (target.hash) {
      check(Boolean(targetIds?.has(decodeURIComponent(target.hash.slice(1)))), `${routeLabel} link ${href} resolves to its anchor`);
    }
  }
}

async function validateHttpPreview(publicPaths: string[]) {
  const baseUrl = process.env.STATIC_BASE_URL;
  if (!baseUrl) return;

  for (const publicPath of publicPaths) {
    const response = await fetch(new URL(publicPath, baseUrl));
    check(response.status === 200, `${publicPath} returns HTTP 200 from preview`);
    await response.body?.cancel();
  }
  for (const suffix of ["404.html", "404", "404/", "missing-page-test/"]) {
    const response = await fetch(new URL(BASE_PATH + suffix, baseUrl), { redirect: "manual" });
    const content = await response.text();
    check(response.status === 404 && /name="robots" content="noindex,follow"/.test(content), `${suffix} serves the error document with HTTP 404`);
    if (suffix === "missing-page-test/") {
      for (const link of elements(parse(content)).filter(el => attribute(el, "rel") === "stylesheet")) {
        const href = attribute(link, "href")!;
        const stylesheet = await fetch(new URL(href, baseUrl), { method: "HEAD" });
        check(stylesheet.status === 200, `404 stylesheet ${href} loads from preview`);
      }
    }
  }
}

async function validate() {
  check(existsSync(DIST), "dist/public exists");
  const fontCssPath = join(DIST, "fonts", "fonts.css");
  check(existsSync(fontCssPath), "local font stylesheet exists");
  if (existsSync(fontCssPath)) {
    const css = readFileSync(fontCssPath, "utf-8");
    for (const match of css.matchAll(/url\(["']?([^\s)"']+)["']?\)/g)) {
      check(existsSync(join(DIST, "fonts", match[1])), `local font ${match[1]} exists`);
    }
  }
  for (const image of [...Object.values(PRODUCT_IMAGES), ...Object.values(SITE_IMAGES), ...Object.values(BRAND_ASSETS)]) {
    const publicPath = buildPublicAssetPath(image);
    check(existsSync(localFileForPublicPath(publicPath)), `owned media ${publicPath} exists in build`);
  }
  const routes = allRoutes();
  check(routes.length === LOCALES.length * (PAGE_PATHS.length + PRODUCT_SLUGS.length + INSIGHT_SLUGS.length), `route manifest derives ${routes.length} localized static pages`);

  const urls = sitemapUrls();
  const expectedSitemapUrls = routes
    .filter(isIndexableRoute)
    .map((route) => buildCanonicalUrl(route.locale, route.routePath));

  check(urls.length === expectedSitemapUrls.length, "sitemap contains only ready locale URLs");
  check(robotsSitemapUrl() === buildSitemapUrl(), "robots.txt contains one generated absolute sitemap URL");
  check(!readFileSync(join(DIST, "robots.txt"), "utf-8").includes("/https://"), "robots.txt has no malformed /https:// URL");

  const idsByPath = new Map<string, Set<string>>();
  const linksByPath = new Map<string, string[]>();
  const mainLinks = new Map<string, string[]>();
  const bannerImages: Record<string, string> = {
    "/about": SITE_IMAGES.company,
    "/insights": SITE_IMAGES.harvest,
    "/industry-solutions": SITE_IMAGES.applications,
    "/quality": SITE_IMAGES.laboratory,
  };
  for (const route of routes) {
    const file = htmlPath(route.locale, route.routePath);
    const routeLabel = buildRoutePath(route.locale, route.routePath);
    check(existsSync(file), `${routeLabel} has static index.html`);
    if (!existsSync(file)) continue;

    const content = readFileSync(file, "utf-8");
    const nodes = elements(parse(content, { scriptingEnabled: false }));
    const main = nodes.filter(el => el.tagName === "main");
    const headings = nodes.filter(el => el.tagName === "h1");
    const publicPath = buildPublicPath(route.locale, route.routePath);
    if (main[0] && (route.type === "product" || route.type === "insight")) {
      mainLinks.set(publicPath, elements(main[0])
        .filter(el => el.tagName === "a" && visibleWithin(el, main[0]))
        .flatMap(el => attribute(el, "href") ?? []));
    }
    idsByPath.set(publicPath, new Set(nodes.flatMap(el => attribute(el, "id") ?? [])));
    linksByPath.set(publicPath, nodes.filter(el => el.tagName === "a").flatMap(el => attribute(el, "href") ?? []));
    check(main.length === 1, `${routeLabel} has one main landmark`);
    check(hasHeadDescription(nodes), `${routeLabel} has one non-empty static meta description`);
    check(headings.length === 1 && main.length === 1 && visibleWithin(headings[0], main[0]), `${routeLabel} has a visible static H1 inside main`);
    check(!nodes.some(el => attribute(el, "id")?.startsWith("S:") && attribute(el, "hidden") !== undefined), `${routeLabel} ships resolved content`);
    check(nodes.filter(el => el.tagName === "img").every(el => attribute(el, "alt") !== undefined), `${routeLabel} supplies alt for every image`);
    const banner = bannerImages[route.routePath];
    if (banner) {
      const image = nodes.find(el => el.tagName === "img" && attribute(el, "src") === buildPublicAssetPath(banner));
      check(Boolean(image && attribute(image, "alt")?.trim()), `${routeLabel} describes its banner image`);
    }
    const salesLinks = nodes.filter(el => el.tagName === "a" &&
      attribute(el, "href")?.split("?")[0] === `mailto:${CONTACT.email}`);
    check(salesLinks.length > 0 && salesLinks.every(hasEmailException), `${routeLabel} keeps public inquiry links usable without the CDN email decoder`);
    if (route.routePath === "/contact") {
      const forms = nodes.filter(el => el.tagName === "form" && main[0] && visibleWithin(el, main[0]));
      check(["quoteForm", "inquiryForm"].every(id => forms.some(el => attribute(el, "id") === id)), `${routeLabel} has both visible static forms`);
      for (const form of forms) {
        const id = attribute(form, "id");
        const fields = elements(form);
        const businessFields = id === "quoteForm"
          ? ["product", "application", "monthlyQuantity", "destinationPort", "sampleRequest", "message"]
          : ["inquirySubject", "message"];
        check(businessFields.every(name => {
          const field = fields.find(el => attribute(el, "name") === name);
          return field && attribute(field, "autocomplete") === "off" && !attribute(field, "value") &&
            !attribute(field, "list") && visibleWithin(field, form);
        }), `${routeLabel} ${id} starts with blank request fields and disables history suggestions`);
        const labels = new Set(fields.filter(el => el.tagName === "label").map(el => attribute(el, "for")));
        const controls = fields.filter(el => ["input", "select", "textarea"].includes(el.tagName) &&
          attribute(el, "type") !== "hidden" && visibleWithin(el, form));
        check(controls.every(el => attribute(el, "id") && labels.has(attribute(el, "id"))),
          `${routeLabel} ${id} labels each visible control`);
      }
    }
    check(!content.includes("/https://"), `${routeLabel} has no malformed /https:// URL`);
    validateAssetReferences(content, routeLabel);
  }
  for (const [route, links] of linksByPath) validateInternalLinks(links, route, idsByPath);
  validateGuideLinks(mainLinks);

  const errorPage = readFileSync(join(DIST, "404.html"), "utf8");
  validateAssetReferences(errorPage, "404.html");
  check(/name="robots" content="noindex,follow"/.test(errorPage), "404 is excluded from indexing");
  check(!/<link[^>]*rel="canonical"|http-equiv="refresh"/i.test(errorPage), "404 has its own document with no redirect or home canonical");
  check(readFileSync(join(DIST, "404", "index.html"), "utf8") === errorPage, "404 directory and 404.html serve the same document");

  for (const url of urls) {
    check(expectedSitemapUrls.includes(url), `${url} is an expected sitemap URL`);
    check(existsSync(join(localFileForPublicPath(url), "index.html")), `${url} maps to a static index.html`);
  }

  const entry = readFileSync(join(DIST, "index.html"), "utf-8");
  const entryNodes = elements(parse(entry, { scriptingEnabled: false }));
  const entryHeadings = entryNodes.filter(el => el.tagName === "h1");
  const entryMain = entryNodes.find(el => el.tagName === "main");
  const defaultHome = buildPublicPath(DEFAULT_LOCALE, "/");
  check(hasHeadDescription(entryNodes), "root entry has one non-empty static meta description");
  check(entryNodes.some(el => el.tagName === "title" && el.childNodes.some(n => "value" in n && n.value.trim())), "root entry has a title");
  check(entryHeadings.length === 1 && Boolean(entryMain && visibleWithin(entryHeadings[0], entryMain)), "root entry has one visible static H1");
  check(!entryNodes.some(el => attribute(el, "http-equiv")?.toLowerCase() === "refresh"), "root entry has no meta refresh, including inside noscript");
  check(entryNodes.some(el => attribute(el, "rel") === "canonical" && attribute(el, "href") === buildCanonicalUrl(DEFAULT_LOCALE, "/")), "root entry points to the canonical default homepage");
  check(entryNodes.some(el => el.tagName === "a" && attribute(el, "href") === defaultHome), "root entry links to the default homepage without JavaScript");
  check(entry.includes(`location.replace(${JSON.stringify(defaultHome)} + location.search + location.hash)`), "root redirect uses configured base path and retains query and fragment");
  validateAssetReferences(entry, "root entry");

  const htmlFiles = collectFiles(DIST, ".html");
  check(htmlFiles.length >= routes.length, "static HTML files include all route pages");

  await validateHttpPreview([...linksByPath.keys()]);
}

await validate();

const failed = checks.filter((item) => !item.ok);
console.log(`\nStatic validation: ${checks.length - failed.length} passed, ${failed.length} failed`);

if (failed.length > 0) {
  console.error(JSON.stringify(failed.slice(0, 40), null, 2));
  process.exit(1);
}
