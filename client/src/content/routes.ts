/**
 * Unified route & content manifest
 * Single source of truth for: pages, products, translation status, sitemap, SEO
 */

import { DEFAULT_LOCALE, LOCALES, RTL_LOCALES, LOCALE_NAMES, type Locale } from "../i18n/config";
import { INSIGHT_ARTICLES, getInsightBySlug } from "./insights-index";
import { approvedTranslations, type TranslationStatus } from "./translation-status";
export { DEFAULT_LOCALE, LOCALES, RTL_LOCALES, type Locale };
export type { TranslationStatus } from "./translation-status";

// A language and its individual page or guide must both be ready for indexing.
export const LOCALE_STATUS: Record<
  Locale,
  { label: string; status: TranslationStatus }
> = {
  en: { label: LOCALE_NAMES["en"], status: "ready" },
  "zh-CN": { label: LOCALE_NAMES["zh-CN"], status: "ready" },
  "pt-BR": { label: LOCALE_NAMES["pt-BR"], status: "ready" },
  fr: { label: LOCALE_NAMES["fr"], status: "ready" },
  ar: { label: LOCALE_NAMES["ar"], status: "ready" },
  es: { label: LOCALE_NAMES["es"], status: "ready" },
  ru: { label: LOCALE_NAMES["ru"], status: "ready" },
};

/** Locales that are fully translated and should be indexed */
export const INDEXABLE_LOCALES: Locale[] = LOCALES.filter(
  l => LOCALE_STATUS[l].status === "ready"
);
export const NOINDEX_LOCALES: Locale[] = LOCALES.filter(
  l => LOCALE_STATUS[l].status !== "ready"
);

/** All product slugs — must match productData.ts */
export const PRODUCT_SLUGS = [
  "soy-lecithin-granules",
  "soy-lecithin-liquid",
  "soy-lecithin-powder",
  "modified-soy-lecithin",
  "phosphatidylcholine",
  "phosphatidylserine",
  "sunflower-lecithin",
  "soy-dietary-fiber",
  "soy-protein-isolate",
  "soy-oligosaccharide-small-pack",
] as const;

export type ProductSlug = (typeof PRODUCT_SLUGS)[number];

export const INSIGHT_SLUGS = INSIGHT_ARTICLES.map(article => article.slug);
export type { InsightSlug } from "./insights-index";

/** Static page paths (without locale prefix) */
export const PAGE_PATHS = [
  "/",
  "/products",
  "/about",
  "/quality",
  "/industry-solutions",
  "/insights",
  "/contact",
] as const;

type PagePath = (typeof PAGE_PATHS)[number];

const PAGE_ROUTE_STATUS: Record<PagePath, Partial<Record<Locale, TranslationStatus>>> = {
  "/": approvedTranslations,
  "/products": approvedTranslations,
  "/about": approvedTranslations,
  "/quality": approvedTranslations,
  "/industry-solutions": approvedTranslations,
  "/insights": approvedTranslations,
  "/contact": approvedTranslations,
};

export function isLocaleReady(locale: Locale): boolean {
  return LOCALE_STATUS[locale].status === "ready";
}

export function isPageRouteReady(
  locale: Locale,
  routePath: string
): boolean {
  const normalized = (routePath.replace(/\/$/, "") || "/") as PagePath;
  return (
    isLocaleReady(locale) &&
    PAGE_PATHS.includes(normalized) &&
    PAGE_ROUTE_STATUS[normalized]?.[locale] === "ready"
  );
}

export function isProductRouteReady(locale: Locale): boolean {
  return isLocaleReady(locale);
}

export function pageRouteIndexableLocales(routePath: string): Locale[] {
  return LOCALES.filter(locale => isPageRouteReady(locale, routePath));
}

export function productRouteIndexableLocales(): Locale[] {
  return LOCALES.filter(isProductRouteReady);
}

export type SiteRoute = { locale: Locale; routePath: string; type: "page" | "product" | "insight" };

export function allRoutes(): SiteRoute[] {
  return LOCALES.flatMap(locale => [
    ...PAGE_PATHS.map(routePath => ({ locale, routePath, type: "page" as const })),
    ...PRODUCT_SLUGS.map(slug => ({ locale, routePath: `/products/${slug}`, type: "product" as const })),
    ...INSIGHT_SLUGS.map(slug => ({ locale, routePath: `/insights/${slug}`, type: "insight" as const })),
  ]);
}

export function isRouteIndexable(locale: Locale, routePath: string): boolean {
  const path = routePath.replace(/\/$/, "") || "/";
  if (path.startsWith("/products/")) {
    return isProductRouteReady(locale) && PRODUCT_SLUGS.some(slug => path === `/products/${slug}`);
  }
  if (path.startsWith("/insights/")) {
    return isLocaleReady(locale) && getInsightBySlug(path.slice("/insights/".length))?.localeStatus[locale] === "ready";
  }
  return isPageRouteReady(locale, path);
}

export function isIndexableRoute({ locale, routePath }: SiteRoute): boolean {
  return isRouteIndexable(locale, routePath);
}
