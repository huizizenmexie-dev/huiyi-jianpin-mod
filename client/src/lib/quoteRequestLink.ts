import { useLocation } from "wouter";
import { useLocationProperty } from "wouter/use-browser-location";
import { PRODUCT_SLUGS } from "@/content/routes";
import {
  buildLocalizedPublicPath,
  getPathWithoutLocale,
  useI18nContext,
  type Locale,
} from "@/i18n";

export function buildQuoteRequestLink(
  locale: Locale,
  route: string,
  search: string
) {
  const incoming = new URLSearchParams(search);
  const params = new URLSearchParams();
  const productSlug =
    route.match(/^\/products\/([^/]+)\/?$/)?.[1] ??
    (/^\/contact\/?$/.test(route) ? incoming.get("product") : null);
  if (productSlug && PRODUCT_SLUGS.some(slug => slug === productSlug)) {
    params.set("product", productSlug);
  }
  incoming.forEach((value, key) => {
    if (key.startsWith("utm_")) params.append(key, value);
  });
  const query = params.toString();
  return buildLocalizedPublicPath(
    locale,
    `/contact${query ? `?${query}` : ""}#quoteForm`
  );
}

export function useQuoteRequestLink() {
  const [location] = useLocation();
  const { locale } = useI18nContext();
  const search = useLocationProperty(
    () => window.location.search,
    () => ""
  );
  return buildQuoteRequestLink(locale, getPathWithoutLocale(location), search);
}
