import type { Locale } from "./routes";
import type { InsightSlug } from "./insights-index";
import { ar } from "./insights/ar";
import { en } from "./insights/en";
import { es } from "./insights/es";
import { fr } from "./insights/fr";
import { ptBR } from "./insights/pt-BR";
import { ru } from "./insights/ru";
import { zhCN } from "./insights/zh-CN";
import type { GuideBook } from "./insights/types";

// Only the article detail route imports these texts. The catalog lives in
// insights-index.ts so static routing and client SEO can read it independently.
const books: Record<Locale, GuideBook> = { ar, en, es, fr, "pt-BR": ptBR, ru, "zh-CN": zhCN };
export const getInsightSections = (slug: InsightSlug, locale: Locale) => books[locale][slug];
export { references } from "./insights/references";
