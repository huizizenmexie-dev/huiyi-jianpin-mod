import { getProductBySlug } from "../lib/productData";
import { productSlug, resolveRouteSEO as buildSEO } from "./routeSeo";

export { PAGE_SEO, type ManagedJsonLd, type RouteSEO } from "./routeSeo";

// The static generator and product detail route include the full technical
// specification in Product schema. Other browser routes use routeSeo directly.
export function resolveRouteSEO(options: Parameters<typeof buildSEO>[0]) {
  const slug = productSlug(options.routePath);
  return buildSEO({ ...options, product: slug ? getProductBySlug(slug, options.locale) : undefined });
}
