import { useEffect } from "react";
import { useI18nContext } from "@/i18n";
import { buildCanonicalUrl } from "@/content/url";
import type { Product } from "./productData";

interface SEOData {
  product?: Product;
  title?: string;
  description?: string;
  keywords?: string;
  path: string;
  image?: string;
}

const MANAGED_ATTR = "data-managed-seo";
const MANAGED_VALUE = "route";

function markManaged(el: Element) {
  el.setAttribute(MANAGED_ATTR, MANAGED_VALUE);
}

function setMetaTag(name: string, content: string, attribute: string = "name"): void {
  let el = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attribute, name);
    document.head.appendChild(el);
  }
  markManaged(el);
  el.setAttribute("content", content);
}

function setLinkTag(rel: string, href: string, attributes: Record<string, string> = {}): void {
  const selector = attributes.hreflang
    ? `link[rel="${rel}"][hreflang="${attributes.hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    for (const [key, value] of Object.entries(attributes)) {
      el.setAttribute(key, value);
    }
    document.head.appendChild(el);
  }
  markManaged(el);
  el.href = href;
}

function removeStaleAlternates(nextHreflangs: Set<string>) {
  const alternates = document.querySelectorAll(`link[rel="alternate"][${MANAGED_ATTR}="${MANAGED_VALUE}"]`);
  alternates.forEach((alternate) => {
    const hreflang = alternate.getAttribute("hreflang") || "";
    if (!nextHreflangs.has(hreflang)) {
      alternate.remove();
    }
  });
}

function setJsonLd(id: string, data: object): void {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  markManaged(script);
  script.textContent = JSON.stringify(data);
}

function removeStaleJsonLd(nextIds: Set<string>) {
  const scripts = document.querySelectorAll(`script[type="application/ld+json"][${MANAGED_ATTR}="${MANAGED_VALUE}"]`);
  scripts.forEach((script) => {
    if (!nextIds.has(script.id)) {
      script.remove();
    }
  });
}

export function usePageSEO(seoData: SEOData) {
  const { locale, t, loading } = useI18nContext();

  useEffect(() => {
    if (loading) return;
    // The static generator already wrote the complete head. Consume this marker
    // once so later navigations (including Back) still update the metadata.
    const initial = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"][data-prerendered]'
    );
    if (initial) {
      initial.removeAttribute("data-prerendered");
      if (initial.href === buildCanonicalUrl(locale, seoData.path)) return;
    }
    if (seoData.path === "/404") {
      document.querySelectorAll('[data-managed-seo="route"]').forEach(node => node.remove());
      document.title = seoData.title || "404 | Lecprima";
      setMetaTag("robots", "noindex,follow");
      return;
    }
    let active = true;

    void import("@/content/routeSeo").then(({ resolveRouteSEO }) => {
      if (!active) return;

      const seo = resolveRouteSEO({
        locale,
        routePath: seoData.path,
        product: seoData.product,
        translate: t,
        title: seoData.title,
        description: seoData.description,
        keywords: seoData.keywords,
        image: seoData.image,
      });

      document.title = seo.title;
      setMetaTag("description", seo.description);
      if (seo.keywords) setMetaTag("keywords", seo.keywords);
      else document.querySelector('meta[name="keywords"][data-managed-seo="route"]')?.remove();

      setMetaTag("robots", seo.robots);
      setLinkTag("canonical", seo.canonical);

      const nextHreflangs = new Set(seo.alternates.map((alternate) => alternate.hreflang));
      removeStaleAlternates(nextHreflangs);
      for (const alternate of seo.alternates) {
        setLinkTag("alternate", alternate.href, { hreflang: alternate.hreflang });
      }

      setMetaTag("og:title", seo.og.title, "property");
      setMetaTag("og:description", seo.og.description, "property");
      setMetaTag("og:url", seo.og.url, "property");
      setMetaTag("og:locale", seo.og.locale, "property");
      setMetaTag("og:type", seo.og.type, "property");
      setMetaTag("og:site_name", seo.og.siteName, "property");
      if (seo.og.image) {
        setMetaTag("og:image", seo.og.image, "property");
      }

      const nextJsonLdIds = new Set(seo.jsonLd.map((entry) => entry.id));
      removeStaleJsonLd(nextJsonLdIds);
      for (const entry of seo.jsonLd) {
        setJsonLd(entry.id, entry.data);
      }
    });

    return () => {
      active = false;
    };
  }, [seoData.description, seoData.image, seoData.keywords, seoData.path, seoData.product, seoData.title, locale, t, loading]);
}
