import type { Locale } from "../../i18n/config";
import type { GuideBook } from "./types";

const loaders: Record<Locale, () => Promise<GuideBook>> = {
  en: () => import("./en").then(module => module.en),
  "zh-CN": () => import("./zh-CN").then(module => module.zhCN),
  "pt-BR": () => import("./pt-BR").then(module => module.ptBR),
  fr: () => import("./fr").then(module => module.fr),
  ar: () => import("./ar").then(module => module.ar),
  es: () => import("./es").then(module => module.es),
  ru: () => import("./ru").then(module => module.ru),
};

// React retries a suspended render with the same promise. Reuse it for other
// articles in this language as well.
const books: Partial<Record<Locale, Promise<GuideBook>>> = {};

export function loadBook(locale: Locale) {
  return (books[locale] ??= loaders[locale]());
}
