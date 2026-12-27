import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Route, Router } from "wouter";
import { I18nProvider } from "../i18n/I18nProvider";
import { setCachedMessages } from "../i18n/messages";
import { getMessagesSync } from "../i18n/messages.sync";
import Insights from "../pages/Insights";
import InsightsArticle from "../pages/InsightsArticle";
import { getInsightSections } from "./insights";
import { loadBook } from "./insights/loadBook";
import { INSIGHT_ARTICLES, getInsightContent, type InsightSlug } from "./insights-index";
import { getComparisonRows } from "./insights/comparison";
import { LOCALES, type Locale } from "./routes";

function renderRoute(locale: Locale, slug?: InsightSlug) {
  setCachedMessages(locale, getMessagesSync(locale));
  const page = slug
    ? createElement(Route, { path: "/:lang/insights/:slug", component: InsightsArticle })
    : createElement(Route, { path: "/:lang/insights", component: Insights });
  return renderToStaticMarkup(createElement(Router, {
    ssrPath: `/${locale}/insights/${slug ? `${slug}/` : ""}`,
    children: createElement(I18nProvider, { children: createElement("main", null, page) }),
  }));
}

describe("localized guide directory and articles", () => {
  it.each(LOCALES)("loads the same %s article text in the browser and static HTML", async locale => {
    const pending = loadBook(locale);
    expect(loadBook(locale)).toBe(pending);
    const book = await pending;
    for (const { slug } of INSIGHT_ARTICLES) {
      expect(book[slug]).toEqual(getInsightSections(slug, locale));
    }
  });

  it.each(LOCALES)("renders the %s directory and all article bodies without an English fallback", locale => {
    const directory = renderRoute(locale);
    expect(directory.match(/<main(?:\s|>)/g)).toHaveLength(1);
    for (const article of INSIGHT_ARTICLES) {
      const content = getInsightContent(article, locale)!;
      const sections = getInsightSections(article.slug, locale);
      const html = renderRoute(locale, article.slug);
      expect(directory).toContain(content.title);
      expect(html).toContain(`lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-insight-slug="${article.slug}"`);
      expect(html).toContain(content.title);
      expect(html).toContain(sections[0][0]);
      expect(html).toContain("<table");
      expect(html.match(/scope="row"/g)).toHaveLength(getComparisonRows(article.slug, locale).length);
      expect(html).toContain("data-insight-reference");
      if (locale !== "en") {
        expect(content.title).not.toEqual(getInsightContent(article, "en")?.title);
        expect(sections[0][1]).not.toEqual(getInsightSections(article.slug, "en")[0][1]);
        expect(getComparisonRows(article.slug, locale)).not.toEqual(getComparisonRows(article.slug, "en"));
      }
    }
  });

  it("preserves the full parenthesized DOI in the rendered citation link", () => {
    const html = renderRoute("es", "high-purity-lecithin-granules-guide");
    expect(html).toContain('href="https://doi.org/10.1016/S0044-8486(97)00125-7"');
    expect(html).toContain('lang="en" dir="ltr"');
    expect(html).toContain('href="https://biblio.ugent.be/publication/185845"');
  });
});
