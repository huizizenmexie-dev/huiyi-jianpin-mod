import { BRAND_ASSETS, SITE_IMAGES } from "./media";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STATUS,
  PAGE_PATHS,
  isRouteIndexable,
  type Locale,
} from "./routes";
import {
  CONTACT,
  DEFAULT_OG_IMAGE,
  LIAOCHENG_FACILITY,
  SITE_BRAND_NAME,
  SITE_BRAND_STATEMENT,
  SITE_COMPANY_SHORT_NAME,
  SITE_LEGAL_NAME,
  SITE_LEGAL_NAME_ZH,
  SITE_NAME,
} from "./site";
import type { Product } from "../lib/productData";
import { getProductDirectory, getProductSummaryBySlug, getProductMetaDescription } from "../lib/productDirectory";
import { getInsightBySlug, getInsightContent, INSIGHT_ARTICLES, insightPath } from "./insights-index";
import { URLS, buildRoutePath, createUrlSystem, stripLocale } from "./url";

type UrlSystem = ReturnType<typeof createUrlSystem>;
type SeoTranslator = (key: string, fallback: string) => string;

export type ManagedJsonLd = {
  id: string;
  data: object;
};

export type RouteSEO = {
  locale: Locale;
  routePath: string;
  title: string;
  description: string;
  keywords?: string;
  canonical: string;
  robots: "index,follow" | "noindex,follow";
  og: {
    title: string;
    description: string;
    url: string;
    type: "website" | "product" | "article";
    siteName: string;
    locale: string;
    image?: string;
  };
  alternates: Array<{ hreflang: string; href: string }>;
  jsonLd: ManagedJsonLd[];
};

export const PAGE_SEO: Record<
  (typeof PAGE_PATHS)[number],
  { title: string; description: string; image: string; section: string }
> = {
  "/": {
    section: "homepage",
    image: SITE_IMAGES.hero,
    title: "Make Every Batch Perform | Lecprima Lecithin & Phospholipids",
    description:
      "Application-fit lecithin and phospholipid ingredients for formulation confidence, with clear specifications, batch documentation and technical support from sample evaluation to scale-up.",
  },
  "/products": {
    section: "products_page",
    image: SITE_IMAGES.hero,
    title: "Lecithin & Phospholipid Products by Application | Lecprima",
    description:
      "Select soy lecithin, sunflower lecithin, phosphatidylcholine, phosphatidylserine, protein and fiber systems by form, specification and application problem.",
  },
  "/about": {
    section: "about_page",
    image: SITE_IMAGES.company,
    title: "About Lecprima | Formulation-Focused Ingredient Support",
    description:
      "Learn how Lecprima connects export service, manufacturing, documentation and application support for B2B lecithin and phospholipid buyers.",
  },
  "/quality": {
    section: "quality_page",
    image: SITE_IMAGES.laboratory,
    title: "Quality Documents & Batch Verification | Lecprima",
    description:
      "Review Lecprima quality systems, certificates, COA documentation, TDS support and traceability inputs for supplier qualification.",
  },
  "/industry-solutions": {
    section: "industry_page",
    image: SITE_IMAGES.applications,
    title: "Lecithin Application Guide | Problem-to-Product Matching",
    description:
      "Use a problem-to-product guide to match chocolate viscosity, instant beverage dispersion, bakery texture, clean-label substitution and PC/PS selection needs to Lecprima ingredient systems.",
  },
  "/insights": {
    section: "insights_page",
    image: SITE_IMAGES.harvest,
    title:
      "Phospholipid & Lecithin Insights | PC, PS and Food Formulation Guides",
    description:
      "Read crawlable B2B guides on phosphatidylcholine, phosphatidylserine, lecithin, clean-label ingredients, functional beverages and food formulation.",
  },
  "/contact": {
    section: "contact_page",
    image: SITE_IMAGES.company,
    title: "Request Technical Data, Samples or Quote | Lecprima",
    description:
      "Contact Lecprima with your application, target specification, documentation needs, sample request, quantity range and destination details.",
  },
};

function pageSeo(
  routePath: string,
  locale: Locale,
  translate?: SeoTranslator
) {
  const normalized = stripLocale(routePath).replace(/\/$/, "") || "/";
  if (!PAGE_PATHS.includes(normalized as (typeof PAGE_PATHS)[number])) {
    throw new Error(`Unknown page route: ${routePath}`);
  }
  const pagePath = normalized as (typeof PAGE_PATHS)[number];
  const baseSeo = PAGE_SEO[pagePath];
  return {
    title: translate?.(baseSeo.section + ".seo_title", baseSeo.title) ?? baseSeo.title,
    description: translate?.(baseSeo.section + ".seo_description", baseSeo.description) ?? baseSeo.description,
    keywords: translate?.(baseSeo.section + ".seo_keywords", "") || undefined,
    image: baseSeo.image,
  };
}

function productSeo(slug: string, locale: Locale) {
  const product = getProductSummaryBySlug(slug, locale);
  if (!product) throw new Error(`Unknown product slug: ${slug}`);
  return {
    title: `${product.name} | ${SITE_NAME}`,
    description: getProductMetaDescription(product, locale),
    image: product.image,
  };
}

function insightSeo(slug: string, locale: Locale) {
  const article = getInsightBySlug(slug);
  const content = getInsightContent(article, locale);
  if (!article || !content) throw new Error(`Unknown insight slug: ${slug}`);
  return {
    title: content.metaTitle,
    description: content.metaDescription,
    keywords: content.keywords.join(", "),
  };
}

function routeTitleDescription(
  routePath: string,
  locale: Locale,
  translate?: SeoTranslator
): { title: string; description: string; image?: string; keywords?: string } {
  const slug = productSlug(routePath);
  const insight = insightSlug(routePath);
  if (slug) return productSeo(slug, locale);
  if (insight) return insightSeo(insight, locale);
  return pageSeo(routePath, locale, translate);
}

export function productSlug(routePath: string) {
  const segments = stripLocale(routePath).split("/").filter(Boolean);
  return segments[0] === "products" && segments[1] ? segments[1] : "";
}

function insightSlug(routePath: string) {
  const segments = stripLocale(routePath).split("/").filter(Boolean);
  return segments[0] === "insights" && segments[1] ? segments[1] : "";
}

function organizationId(urls: UrlSystem) {
  return `${urls.siteOrigin}/#organization`;
}

function brandId(urls: UrlSystem) {
  return `${urls.siteOrigin}/#brand`;
}

function websiteId(urls: UrlSystem) {
  return `${urls.siteOrigin}/#website`;
}

function liaochengFacilityId(urls: UrlSystem) {
  return `${urls.siteOrigin}/#liaocheng-facility`;
}

function webpageId(canonical: string) {
  return `${canonical}#webpage`;
}

function organizationSchema(urls: UrlSystem) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(urls),
    name: SITE_LEGAL_NAME,
    legalName: SITE_LEGAL_NAME,
    logo: urls.absoluteAssetUrl(BRAND_ASSETS.icon),
    alternateName: [SITE_LEGAL_NAME_ZH, SITE_COMPANY_SHORT_NAME],
    url: urls.siteOrigin,
    description: SITE_BRAND_STATEMENT,
    email: CONTACT.email,
    telephone: CONTACT.phone.replace(/\s+/g, ""),
    brand: { "@id": brandId(urls) },
    location: { "@id": liaochengFacilityId(urls) },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Harbin",
      addressRegion: "Heilongjiang Province",
      addressCountry: "CN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: CONTACT.phone.replace(/\s+/g, ""),
      contactType: "sales",
      availableLanguage: [
        "English",
        "Chinese",
        "Portuguese",
        "French",
        "Arabic",
        "Spanish",
        "Russian",
      ],
    },
  };
}

function brandSchema(urls: UrlSystem) {
  return {
    "@context": "https://schema.org",
    "@type": "Brand",
    "@id": brandId(urls),
    name: SITE_BRAND_NAME,
    logo: urls.absoluteAssetUrl(BRAND_ASSETS.icon),
    url: urls.siteOrigin,
    description: SITE_BRAND_STATEMENT,
    parentOrganization: { "@id": organizationId(urls) },
  };
}

function websiteSchema(locale: Locale, urls: UrlSystem) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(urls),
    name: SITE_BRAND_NAME,
    url: urls.canonicalUrl(locale, "/"),
    publisher: { "@id": organizationId(urls) },
    about: { "@id": brandId(urls) },
    inLanguage: locale,
  };
}

function liaochengFacilitySchema(urls: UrlSystem) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": liaochengFacilityId(urls),
    name: LIAOCHENG_FACILITY.name,
    description: LIAOCHENG_FACILITY.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: LIAOCHENG_FACILITY.locality,
      addressRegion: LIAOCHENG_FACILITY.region,
      addressCountry: LIAOCHENG_FACILITY.country,
    },
    operator: { "@id": organizationId(urls) },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Manufacturing and export relationship",
        value: SITE_BRAND_STATEMENT,
      },
    ],
  };
}

function collectionSchema(locale: Locale, path: string, urls: UrlSystem, title: string) {
  if (path !== "/products/" && path !== "/insights/") return null;
  const products = path === "/products/";
  const entries = products
    ? getProductDirectory(locale).map(({ slug, name }) => ({ name, path: `/products/${slug}` }))
    : INSIGHT_ARTICLES.flatMap(article => {
        const content = getInsightContent(article, locale);
        return content && article.localeStatus[locale] === "ready"
          ? [{ name: content.title, path: insightPath(article.slug) }]
          : [];
      });
  const canonical = urls.canonicalUrl(locale, path);
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${canonical}#items`,
    name: title,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => {
      const url = urls.canonicalUrl(locale, entry.path);
      return {
        "@type": "ListItem",
        position: index + 1,
        name: entry.name,
        url,
        item: { "@id": `${url}#${products ? "product" : "article"}` },
      };
    }),
  };
}

function webPageSchema(
  locale: Locale,
  routePath: string,
  urls: UrlSystem,
  title: string,
  description: string,
  mainEntityId?: string
) {
  const canonical = urls.canonicalUrl(locale, routePath);
  const collection = routePath === "/products/" || routePath === "/insights/";

  return {
    "@context": "https://schema.org",
    "@type": collection ? "CollectionPage" : productSlug(routePath) ? "ItemPage" : "WebPage",
    "@id": webpageId(canonical),
    url: canonical,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { "@id": websiteId(urls) },
    about: { "@id": brandId(urls) },
    ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : {}),
  };
}

function breadcrumbSchema(
  locale: Locale,
  routePath: string,
  urls: UrlSystem,
  translate?: SeoTranslator
) {
  const slug = productSlug(routePath);
  const articleSlug = insightSlug(routePath);
  const normalized = stripLocale(routePath).replace(/\/$/, "") || "/";
  const items = [
    { name: translate?.("common.home", "Home") || "Home", path: "/" },
    slug
      ? { name: translate?.("common.products", "Products") || "Products", path: "/products" }
      : articleSlug
        ? { name: translate?.("common.insights", "Insights") || "Insights", path: "/insights" }
        : normalized === "/"
          ? null
          : {
              name: pageSeo(normalized, locale, translate).title.split("|")[0].trim(),
              path: normalized,
            },
  ].filter(Boolean) as Array<{ name: string; path: string }>;

  if (slug) {
    items.push({
      name: getProductSummaryBySlug(slug, locale)?.name || slug,
      path: `/products/${slug}`,
    });
  }

  if (articleSlug) {
    items.push({
      name:
        getInsightContent(getInsightBySlug(articleSlug), locale)?.title ||
        articleSlug,
      path: `/insights/${articleSlug}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: urls.canonicalUrl(locale, item.path),
    })),
  };
}

function articleSchema(locale: Locale, routePath: string, urls: UrlSystem) {
  const slug = insightSlug(routePath);
  if (!slug) return null;

  const article = getInsightBySlug(slug);
  const content = getInsightContent(article, locale);
  if (
    !article ||
    !content ||
    LOCALE_STATUS[locale].status !== "ready" ||
    article.localeStatus[locale] !== "ready"
  ) {
    return null;
  }

  const canonical = urls.canonicalUrl(locale, routePath);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${canonical}#article`,
    headline: content.title,
    description: content.metaDescription,
    mainEntityOfPage: { "@id": webpageId(canonical) },
    inLanguage: locale,
    author: { "@id": organizationId(urls) },
    publisher: { "@id": organizationId(urls) },
    about: article.productSlugs.map(productSlug => ({
      "@id": `${urls.canonicalUrl(locale, `/products/${productSlug}`)}#product`,
    })),
  };
}

function productSchema(product: Product, locale: Locale, routePath: string, urls: UrlSystem) {
  const canonical = urls.canonicalUrl(locale, routePath);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonical}#product`,
    url: canonical,
    name: product.name,
    description: getProductMetaDescription(product, locale),
    image: urls.absoluteAssetUrl(product.image),
    brand: { "@id": brandId(urls) },
    manufacturer: { "@id": organizationId(urls) },
    category: product.form,
    additionalProperty: product.specifications.map(spec => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.value,
    })),
  };
}

export function resolveRouteSEO({
  locale,
  routePath,
  urls = URLS,
  title,
  description,
  keywords,
  image,
  translate,
  product,
}: {
  product?: Product;
  locale: Locale;
  routePath: string;
  urls?: UrlSystem;
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  translate?: SeoTranslator;
}): RouteSEO {
  const normalizedRoute = stripLocale(routePath);
  const baseSeo =
    title && description
      ? { title, description, image, keywords }
      : routeTitleDescription(normalizedRoute, locale, translate);
  const resolvedTitle = title || baseSeo.title;
  const resolvedDescription = description || baseSeo.description;
  const resolvedImage = image || baseSeo.image || DEFAULT_OG_IMAGE;
  const ready = isRouteIndexable(locale, normalizedRoute);
  const canonical = urls.canonicalUrl(locale, normalizedRoute);
  const slug = productSlug(normalizedRoute);
  const articleSlug = insightSlug(normalizedRoute);
  const indexableLocales = LOCALES.filter(candidate => isRouteIndexable(candidate, normalizedRoute));
  const alternates = ready
    ? [
        ...indexableLocales.map(alternateLocale => ({
          hreflang: alternateLocale,
          href: urls.canonicalUrl(alternateLocale, normalizedRoute),
        })),
        ...(isRouteIndexable(DEFAULT_LOCALE, normalizedRoute)
          ? [
              {
                hreflang: "x-default",
                href: urls.canonicalUrl(DEFAULT_LOCALE, normalizedRoute),
              },
            ]
          : []),
      ]
    : [];

  const collection = collectionSchema(locale, normalizedRoute, urls, resolvedTitle);
  const article = articleSchema(locale, normalizedRoute, urls);
  const detail = product && productSchema(product, locale, normalizedRoute, urls);
  const jsonLd: ManagedJsonLd[] = [
    { id: "ld-organization", data: organizationSchema(urls) },
    { id: "ld-brand", data: brandSchema(urls) },
    { id: "ld-website", data: websiteSchema(locale, urls) },
    { id: "ld-liaocheng-facility", data: liaochengFacilitySchema(urls) },
    {
      id: "ld-webpage",
      data: webPageSchema(
        locale,
        normalizedRoute,
        urls,
        resolvedTitle,
        resolvedDescription,
        (collection || article || detail)?.["@id"]
      ),
    },
    {
      id: "ld-breadcrumb",
      data: breadcrumbSchema(locale, normalizedRoute, urls, translate),
    },
  ];

  if (collection) jsonLd.push({ id: "ld-items", data: collection });
  if (detail) jsonLd.push({ id: "ld-product", data: detail });
  if (article) jsonLd.push({ id: "ld-article", data: article });

  return {
    locale,
    routePath: buildRoutePath(locale, normalizedRoute),
    title: resolvedTitle,
    description: resolvedDescription,
    keywords: keywords || baseSeo.keywords,
    canonical,
    robots: ready ? "index,follow" : "noindex,follow",
    og: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonical,
      type: slug ? "product" : articleSlug ? "article" : "website",
      siteName: SITE_NAME,
      locale: locale.replace("-", "_"),
      image: urls.absoluteAssetUrl(resolvedImage),
    },
    alternates,
    jsonLd,
  };
}
