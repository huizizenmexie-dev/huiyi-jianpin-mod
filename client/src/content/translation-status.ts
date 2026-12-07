import type { Locale } from "../i18n/config";

export type TranslationStatus = "draft" | "reviewed" | "ready";

// This release covers these translations. New languages need an explicit status.
export const approvedTranslations = {
  en: "ready",
  "zh-CN": "ready",
  "pt-BR": "ready",
  fr: "ready",
  ar: "ready",
  es: "ready",
  ru: "ready",
} as const satisfies Record<Locale, TranslationStatus>;
