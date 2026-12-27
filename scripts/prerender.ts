import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { renderToString, renderToStaticMarkup } from "react-dom/server";
import React from "react";
import App, { loadStaticRoutes } from "../client/src/App";
import { NotFoundContent } from "../client/src/pages/NotFound";
import {
  DEFAULT_LOCALE, RTL_LOCALES, allRoutes, isIndexableRoute, type Locale, type SiteRoute as RouteConfig,
} from "../client/src/content/routes";
import { resolveRouteSEO } from "../client/src/content/seo";
import { CONTACT } from "../client/src/content/site";
import { buildCanonicalUrl, buildPublicAssetPath, buildPublicPath, buildRoutePath, buildSitemapUrl } from "../client/src/content/url";
import { getTranslationValue } from "../client/src/i18n/loadTranslations";
import { setCachedMessages } from "../client/src/i18n/messages";
import { getMessagesSync } from "../client/src/i18n/messages.sync";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist", "public");
const manifest: import("vite").Manifest = JSON.parse(
  readFileSync(join(DIST, ".vite", "manifest.json"), "utf-8")
);

// Start the current route's chunks in parallel with hydration, without
// requesting other routes, other languages, or the legacy bundle.
function routePreloads({ routePath, type, locale }: RouteConfig) {
  const pages: Record<string, string> = {
    "/": "Home", "/products": "Products", "/contact": "Contact",
    "/industry-solutions": "IndustrySolutions", "/quality": "Quality",
    "/insights": "Insights", "/about": "About",
  };
  const page = type === "product" ? "ProductDetail" : type === "insight" ? "InsightsArticle" : pages[routePath];
  const modules = new Set<string>();
  function collect(key: string) {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || modules.has(chunk.file)) return;
    modules.add(chunk.file);
    chunk.imports?.forEach(collect);
  }
  collect(`src/pages/${page}.tsx`);
  if (type === "product" || routePath === "/products") {
    const key = Object.keys(manifest).find(id => id.endsWith(`virtual:catalogue/${locale}`));
    if (key) collect(key);
  }
  if (type === "insight") collect(`src/content/insights/${locale}.ts`);
  return Array.from(modules, file =>
    `<link rel="modulepreload" crossorigin fetchpriority="low" href="${buildPublicAssetPath(file)}" />`
  ).join("\n    ");
}

function relativeOutputPath(locale: Locale, routePath: string) {
  const route = buildRoutePath(locale, routePath).replace(/^\/|\/$/g, "");
  return join(DIST, route, "index.html");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function keepSalesEmailLinks(body: string) {
  // Cloudflare's per-address exception keeps the public sales link usable
  // without its email decoder, including any prefilled inquiry details.
  return body.replace(
    /<a\b[^>]*?\shref="mailto:([^"?]+)(?:\?[^"]*)?"[^>]*>[\s\S]*?<\/a>/gi,
    (link, recipient: string) =>
      recipient === CONTACT.email ? `<!--email_off-->${link}<!--/email_off-->` : link
  );
}

function scriptTag(id: string, data: object) {
  return `<script id="${id}" data-managed-seo="route" type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function i18nScript(locale: Locale) {
  const payload = {
    locale,
    messages: getMessagesSync(locale),
  };

  return `<script id="lecprima-i18n" type="application/json">${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`;
}

function translateFor(locale: Locale) {
  const messages = getMessagesSync(locale);
  return (key: string, fallback: string) =>
    getTranslationValue(messages, key, fallback);
}

function headFor(route: RouteConfig) {
  const seo = resolveRouteSEO({
    locale: route.locale,
    routePath: route.routePath,
    translate: translateFor(route.locale),
  });

  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta data-managed-seo="route" name="description" content="${escapeHtml(seo.description)}" />`,
    seo.keywords ? `<meta data-managed-seo="route" name="keywords" content="${escapeHtml(seo.keywords)}" />` : "",
    `<meta data-managed-seo="route" name="robots" content="${seo.robots}" />`,
    `<link data-managed-seo="route" rel="canonical" href="${seo.canonical}" data-prerendered />`,
    ...seo.alternates.map(
      (alternate) =>
        `<link data-managed-seo="route" rel="alternate" hreflang="${alternate.hreflang}" href="${alternate.href}" />`
    ),
    `<meta data-managed-seo="route" property="og:title" content="${escapeHtml(seo.og.title)}" />`,
    `<meta data-managed-seo="route" property="og:description" content="${escapeHtml(seo.og.description)}" />`,
    `<meta data-managed-seo="route" property="og:url" content="${seo.og.url}" />`,
    `<meta data-managed-seo="route" property="og:type" content="${seo.og.type}" />`,
    `<meta data-managed-seo="route" property="og:site_name" content="${escapeHtml(seo.og.siteName)}" />`,
    `<meta data-managed-seo="route" property="og:locale" content="${seo.og.locale}" />`,
    seo.og.image ? `<meta data-managed-seo="route" property="og:image" content="${seo.og.image}" />` : "",
    ...seo.jsonLd.map((entry) => scriptTag(entry.id, entry.data)),
  ]
    .filter(Boolean)
    .join("\n    ");
}

function injectHtml(template: string, route: RouteConfig, body: string) {
  const isRtl = RTL_LOCALES.includes(route.locale);
  return template
    .replace(/<html[^>]*>/, `<html lang="${route.locale}" dir="${isRtl ? "rtl" : "ltr"}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta[^>]+name=["'](?:description|keywords)["'][^>]*>/gi, "")
    .replace("</head>", () => `    ${headFor(route)}\n    ${routePreloads(route)}\n  </head>`)
    // Discover the page images before the translation dictionary, but keep
    // that dictionary available before either application entry point runs.
    .replace(
      /<div id="root">[\s\S]*?<\/div>/,
      () => `<div id="root">${body}</div>\n    ${i18nScript(route.locale)}`
    );
}

function writeSitemap(routes: RouteConfig[]) {
  const urls = routes
    .filter(isIndexableRoute)
    .map((route) => `  <url><loc>${buildCanonicalUrl(route.locale, route.routePath)}</loc></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFileSync(join(DIST, "sitemap.xml"), xml, "utf-8");
}

function writeRobots() {
  const groups = ["OAI-SearchBot", "GPTBot", "*"].map(
    agent => `User-agent: ${agent}\nDisallow: /cdn-cgi/\nAllow: /`
  );
  const robots = `${groups.join("\n\n")}\n\nSitemap: ${buildSitemapUrl()}\n`;
  writeFileSync(join(DIST, "robots.txt"), robots, "utf-8");
}

async function main() {
  const builtIndex = join(DIST, "index.html");
  if (!existsSync(builtIndex)) {
    throw new Error("dist/public/index.html not found. Run vite build first.");
  }

  const template = readFileSync(builtIndex, "utf-8");
  const styles = (template.match(/<link\b[^>]*>/g) || [])
    .filter(tag => /rel="(?:stylesheet|icon)"/.test(tag)).join("\n");
  const routes = allRoutes();
  const pageRoutes = await loadStaticRoutes();

  for (const route of routes) {
    const outputPath = relativeOutputPath(route.locale, route.routePath);
    mkdirSync(dirname(outputPath), { recursive: true });
    setCachedMessages(route.locale, getMessagesSync(route.locale));
    const body = keepSalesEmailLinks(renderToString(React.createElement(App, {
      ssrPath: buildPublicPath(route.locale, route.routePath),
      routes: pageRoutes,
    })));
    writeFileSync(outputPath, injectHtml(template, route, body), "utf-8");
    if (route.locale === DEFAULT_LOCALE && route.routePath === "/") {
      // Static hosts can serve the complete English homepage even without JS.
      // Redirect before starting the localized app so it hydrates at its canonical path.
      const target = JSON.stringify(buildPublicPath(route.locale, "/")).replace(/</g, "\\u003c");
      const entry = `<!doctype html>
<html lang="${route.locale}"><head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script>location.replace(${target} + location.search + location.hash)</script>
  ${headFor(route)}
  ${styles}
</head><body><div id="root">${body}</div></body></html>`;
      writeFileSync(builtIndex, entry, "utf-8");
    }
    console.log(`  rendered ${buildRoutePath(route.locale, route.routePath)}`);
  }

  // The host serves this file at arbitrary missing URLs. It must work without
  // hydrating against a different pathname, including under a project base.
  const errorBody = renderToStaticMarkup(React.createElement(NotFoundContent, { locale: DEFAULT_LOCALE }));
  const errorPage = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Lecprima</title><meta name="robots" content="noindex,follow">${styles}</head><body><main>${errorBody}</main></body></html>`;
  writeFileSync(join(DIST, "404.html"), errorPage, "utf-8");
  mkdirSync(join(DIST, "404"), { recursive: true });
  writeFileSync(join(DIST, "404", "index.html"), errorPage, "utf-8");

  writeSitemap(routes);
  writeRobots();
  console.log(`Pre-rendered ${routes.length} localized static pages.`);
  console.log(
    `Sitemap contains ${
      routes.filter(isIndexableRoute).length
    } indexable URLs.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
