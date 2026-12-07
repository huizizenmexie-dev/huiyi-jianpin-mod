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
import { buildCanonicalUrl, buildPublicPath, buildRoutePath, buildSitemapUrl } from "../client/src/content/url";
import { getTranslationValue } from "../client/src/i18n/loadTranslations";
import { setCachedMessages } from "../client/src/i18n/messages";
import { getMessagesSync } from "../client/src/i18n/messages.sync";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist", "public");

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
    `<link data-managed-seo="route" rel="canonical" href="${seo.canonical}" />`,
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
    .replace("</head>", () => `    ${headFor(route)}\n    ${i18nScript(route.locale)}\n  </head>`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, () => `<div id="root">${body}</div>`);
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
  const robots = `User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: *
Allow: /

Sitemap: ${buildSitemapUrl()}
`;
  writeFileSync(join(DIST, "robots.txt"), robots, "utf-8");
}

async function main() {
  const builtIndex = join(DIST, "index.html");
  if (!existsSync(builtIndex)) {
    throw new Error("dist/public/index.html not found. Run vite build first.");
  }

  const template = readFileSync(builtIndex, "utf-8");
  const routes = allRoutes();
  const pageRoutes = await loadStaticRoutes();

  for (const route of routes) {
    const outputPath = relativeOutputPath(route.locale, route.routePath);
    mkdirSync(dirname(outputPath), { recursive: true });
    setCachedMessages(route.locale, getMessagesSync(route.locale));
    const body = renderToString(React.createElement(App, {
      ssrPath: buildPublicPath(route.locale, route.routePath),
      routes: pageRoutes,
    }));
    writeFileSync(outputPath, injectHtml(template, route, body), "utf-8");
    console.log(`  rendered ${buildRoutePath(route.locale, route.routePath)}`);
  }

  const rootTarget = buildPublicPath(DEFAULT_LOCALE, "/");
  const rootRedirect = `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><link rel="canonical" href="${buildCanonicalUrl(DEFAULT_LOCALE, "/")}" /><noscript><meta http-equiv="refresh" content="0;url=${rootTarget}" /></noscript></head><body><a id="default-language" href="${rootTarget}">Continue to English homepage</a><script>location.replace(document.getElementById("default-language").getAttribute("href") + location.search + location.hash)</script></body></html>`;
  writeFileSync(join(DIST, "index.html"), rootRedirect, "utf-8");

  // The host serves this file at arbitrary missing URLs. It must work without
  // hydrating against a different pathname, including under a project base.
  const errorBody = renderToStaticMarkup(React.createElement(NotFoundContent, { locale: DEFAULT_LOCALE }));
  const styles = (template.match(/<link\b[^>]*>/g) || []).filter(tag => /rel="(?:stylesheet|icon)"/.test(tag)).join("\n");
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
