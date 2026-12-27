import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { assert, describe, expect, it } from "vitest";
import { Route, Router } from "wouter";
import { I18nProvider } from "../i18n/I18nProvider";
import { setCachedMessages } from "../i18n/messages";
import { getMessagesSync } from "../i18n/messages.sync";
import Insights from "../pages/Insights";
import InsightsArticle from "../pages/InsightsArticle";
import { getInsightSections } from "./insights";
import { INSIGHT_ARTICLES, getInsightContent, type InsightSlug } from "./insights-index";
import { getComparisonRows } from "./insights/comparison";
import { getProductGuides, getTrialLinks } from "./insights/trial-links";
import { LOCALES, type Locale } from "./routes";
import { buildPublicPath } from "./url";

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

  it.each(LOCALES)("connects soy oligosaccharides to localized formulation examples in %s", locale => {
    const product = "soy-oligosaccharide-small-pack";
    const guides = getProductGuides(product, locale);
    const examples: InsightSlug[] = [
      "water-soluble-phospholipid-powder-beverages",
      "soy-lecithin-plant-based-diet-guide",
      "functional-phospholipids-food-formulation-guide",
    ];

    for (const slug of examples) {
      const preview = guides.find(guide => guide.slug === slug)?.preview;
      const example = getTrialLinks(slug).find(link => link.product === product);
      assert(example, `Missing soy oligosaccharide example in ${slug}`);
      expect(preview).toBe(example.preview[locale]);
      expect(preview?.trim()).toBeTruthy();
      const html = renderRoute(locale, slug);
      const section = html.split('id="application-examples"')[1]?.split("</section>")[0];
      const productPath = buildPublicPath(locale, `/products/${product}`);
      expect(section).toContain(`href="${productPath}"`);
      expect(section).toContain(example.note[locale]);
      if (locale !== "en") {
        expect(preview).not.toBe(example.preview.en);
        expect(example.note[locale]).not.toBe(example.note.en);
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
