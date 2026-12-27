import { use } from "react";
import type { Locale } from "../i18n/config";
import { getProducts, type Product } from "./productData";

const loaders = {
  en: () => import("virtual:catalogue/en"),
  "zh-CN": () => import("virtual:catalogue/zh-CN"),
  "pt-BR": () => import("virtual:catalogue/pt-BR"),
  fr: () => import("virtual:catalogue/fr"),
  ar: () => import("virtual:catalogue/ar"),
  es: () => import("virtual:catalogue/es"),
  ru: () => import("virtual:catalogue/ru"),
} satisfies Record<Locale, () => Promise<{ default: Product[] }>>;
const cache = new Map<Locale, Promise<Product[]>>();

export function loadCatalogue(locale: Locale) {
  let request = cache.get(locale);
  if (!request) {
    request = loaders[locale]()
      .then(module => module.default)
      .catch(error => {
        cache.delete(locale);
        throw error;
      });
    cache.set(locale, request);
  }
  return request;
}

export function useCatalogue(locale: Locale) {
  // Static rendering and local editing use the source tables synchronously.
  return import.meta.env?.PROD && !import.meta.env.SSR
    ? use(loadCatalogue(locale))
    : getProducts(locale);
}
