import type { ProductSlug } from "../routes";
import type { Locale } from "../../i18n/config";

export type ProductDescriptions = Record<ProductSlug, Record<Locale, string>>;
export type ProductTranslations = Record<
  string,
  Record<Exclude<Locale, "en">, string>
>;
