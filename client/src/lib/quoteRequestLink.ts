import { useLocation } from "wouter";
import { useLocationProperty } from "wouter/use-browser-location";
import { PRODUCT_SLUGS } from "@/content/productSlugs";
import { CONTACT } from "@/content/site";
import { getProductSummaryBySlug } from "./productDirectory";
import {
  buildLocalizedPublicPath,
  getPathWithoutLocale,
  useI18nContext,
  type Locale,
} from "@/i18n";

export const productDocuments = {
  coa: "COA",
  tds: "TDS",
  sds: "SDS / MSDS",
} as const;

export function productRequests(sampleLabel: string) {
  return [...Object.entries(productDocuments), ["sample", sampleLabel]];
}

export function productInquiryLink(quoteLink: string, request: string) {
  const [contact, query] = quoteLink.split("#")[0].split("?");
  const params = new URLSearchParams(query);
  params.set("request", request);
  return `${contact}?${params}#inquiryForm`;
}

function linkedProduct(route: string, params: URLSearchParams) {
  return (
    route.match(/^\/products\/([^/]+)\/?$/)?.[1] ??
    (/^\/contact\/?$/.test(route) ? params.get("product") : null)
  );
}

export function useProductWhatsAppLink() {
  const [location] = useLocation();
  const { locale, t } = useI18nContext();
  const search = useLocationProperty(
    () => window.location.search,
    () => ""
  );
  const slug = linkedProduct(
    getPathWithoutLocale(location),
    new URLSearchParams(search)
  );
  const product = slug && getProductSummaryBySlug(slug, locale);
  if (!product) return CONTACT.whatsapp;
  // Only public catalogue copy belongs in this link, never form inputs or tracking.
  const message = `${t("contact_page.form.product", "Product")} — ${product.name}`;
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function buildQuoteRequestLink(
  locale: Locale,
  route: string,
  search: string
) {
  const incoming = new URLSearchParams(search);
  const params = new URLSearchParams();
  const productSlug = linkedProduct(route, incoming);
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
