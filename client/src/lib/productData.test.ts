import { describe, expect, it } from "vitest";
import {
  getProductBySlug,
  getProducts,
  getProductListingNames,
  getProductMetaDescription,
} from "./productData";
import { resolveRouteSEO } from "../content/seo";
import {
  getProductDirectory,
  getProductSummaryBySlug,
} from "./productDirectory";
import { createUrlSystem } from "../content/url";
import { LOCALES, type Locale } from "../i18n/config";

function measurements(text: string): number[] {
  // Technical cells use either decimal separator. Only the bacterial count
  // uses a thousands separator (30,000 CFU/g and its localized forms).
  const normalized = text
    .replace(/30[ .,\u00a0\u202f]000/g, "30000")
    .replace(/(\d),(?=\d)/g, "$1.");
  return (normalized.match(/\d+(?:\.\d+)?/g) ?? [])
    .map(Number)
    .sort((a, b) => a - b);
}

function technicalReferences(text: string): string[] {
  return (
    text.match(
      /HXY-[A-Z0-9]+|J\d{4,5}|AOCS Ja \d+-\d+|(?:GB(?:\/T)?|SN\/T|AOAC|ISO) \d+(?:\.\d+)?/g
    ) ?? []
  );
}

describe("localized product master data", () => {
  it("returns translated buyer-facing product fields while preserving stable product metadata", () => {
    const product = getProductBySlug("soy-lecithin-liquid", "zh-CN");

    expect(product?.slug).toBe("soy-lecithin-liquid");
    expect(product?.category).toEqual(["Liquid"]);
    expect(product?.image).toBe("/images/products/soy-lecithin-liquid.webp");
    expect(product?.name).toBe("液体大豆卵磷脂系列");
    expect(product?.subtitle).toContain("磷脂");
    expect(product?.specifications[0]).toEqual({
      label: "产品形态",
      value: "黄色至棕色黏稠液体；脱色型颜色更浅",
    });
    expect(product?.applications[0].painPoint).toContain("精炼黏度");
  });

  it("localizes product listings from the same source used by product detail pages", () => {
    const products = getProducts("ru");
    const listingNames = getProductListingNames("ru");

    expect(products).toHaveLength(10);
    expect(products[0].name).toBe("Система жидкого соевого лецитина");
    expect(listingNames[0]).toEqual({
      slug: "soy-lecithin-liquid",
      name: "Жидкий соевый лецитин",
    });
  });

  it.each(LOCALES)(
    "keeps the lightweight directory and full catalogue in agreement in %s",
    locale => {
      const summaries = getProductDirectory(locale);
      const fullProducts = getProducts(locale);
      expect(summaries.map(entry => entry.slug)).toEqual(
        fullProducts.map(product => product.slug)
      );
      expect(
        summaries.map(entry => ({ slug: entry.slug, name: entry.shortName }))
      ).toEqual(getProductListingNames(locale));
      for (const [i, entry] of summaries.entries()) {
        const { shortName, ...identity } = entry;
        expect(shortName).toBeTruthy();
        expect(fullProducts[i]).toMatchObject(identity);
        expect(getProductSummaryBySlug(entry.slug, locale)).toEqual(entry);
      }
      expect(getProductSummaryBySlug("constructor", locale)).toBeUndefined();
    }
  );

  it.each<[Locale, string]>([
    ["en", "Soy Oligosaccharides"],
    ["zh-CN", "大豆低聚糖"],
    ["pt-BR", "Oligossacarídeos de soja"],
    ["fr", "Oligosaccharides de soja"],
    ["ar", "السكريات قليلة التعدد من الصويا"],
    ["es", "Oligosacáridos de soja"],
    ["ru", "Соевые олигосахариды"],
  ])(
    "keeps the independent product name consistent in %s listings and metadata",
    (locale, name) => {
      const slug = "soy-oligosaccharide-small-pack";
      expect(getProductBySlug(slug, locale)?.name).toBe(name);
      expect(
        getProductListingNames(locale).find(product => product.slug === slug)
          ?.name
      ).toBe(name);
      const seo = resolveRouteSEO({
        locale,
        routePath: `/products/${slug}`,
        urls: createUrlSystem({
          siteOrigin: "https://example.com",
          basePath: "/site-preview/",
        }),
      });
      expect(seo.title).toBe(`${name} | Lecprima`);
      expect(seo.og.title).toBe(`${name} | Lecprima`);
      expect(
        (
          seo.jsonLd.find(entry => entry.id === "ld-product")?.data as {
            name: string;
          }
        ).name
      ).toBe(name);
    }
  );

  it("keeps packaging separate and excludes protein specifications from oligosaccharides", () => {
    const product = getProductBySlug("soy-oligosaccharide-small-pack")!;
    expect(
      product.specifications.find(spec => spec.label === "Packaging")?.value
    ).toContain("Small packs");
    expect(
      product.specifications.some(spec =>
        /protein|production scope|certifications/i.test(spec.label)
      )
    ).toBe(false);
    expect(
      product.applications.some(application =>
        /protein|capsules|full certification/i.test(JSON.stringify(application))
      )
    ).toBe(false);
    expect(
      getProductBySlug("soy-protein-isolate")?.specifications.some(
        spec => spec.label === "Protein Content"
      )
    ).toBe(true);
    expect(getProductBySlug("soy-dietary-fiber")?.name).toBe(
      "Soy Dietary Fiber"
    );
    expect(getProducts()).toHaveLength(10);
  });

  it.each(LOCALES.filter(locale => locale !== "en"))(
    "translates all buyer-facing technical rows and keeps the grade and measurement in %s",
    locale => {
      for (const english of getProducts("en")) {
        const local = getProductBySlug(english.slug, locale)!;
        expect(local.specifications).toHaveLength(
          english.specifications.length
        );
        expect(local.applications).toHaveLength(english.applications.length);
        for (const key of [
          "name",
          "subtitle",
          "quickSpecs",
          "form",
          "listingSpecs",
          "ctaText",
        ] as const) {
          expect(local[key], english.slug + " " + key).not.toEqual(
            english[key]
          );
          expect(measurements(local[key])).toEqual(measurements(english[key]));
          expect(technicalReferences(local[key])).toEqual(
            technicalReferences(english[key])
          );
        }
        for (const [index, source] of english.specifications.entries()) {
          const cell = local.specifications[index];
          expect(cell.label).not.toBe(source.label);
          // A numeric result with unit or method may be identical across
          // languages. A descriptive sentence or an instruction needs translation.
          const withoutCodes = source.value.replace(
            /AOCS Ja [\d-]+|HXY-(?:PC|PS)|mmol\/kg|mg KOH\/g/g,
            ""
          );
          if (/[a-z]/i.test(withoutCodes))
            expect(cell.value).not.toBe(source.value);
          expect(
            measurements(cell.value),
            english.slug + " " + cell.label
          ).toEqual(measurements(source.value));
          expect(technicalReferences(cell.value)).toEqual(
            technicalReferences(source.value)
          );
          expect(cell.value.match(/[≤≥]/g) ?? []).toEqual(
            source.value.match(/[≤≥]/g) ?? []
          );
        }
        for (const [index, source] of english.applications.entries()) {
          const row = local.applications[index];
          for (const key of [
            "industry",
            "painPoint",
            "effect",
            "dosage",
          ] as const) {
            expect(row[key]).not.toBe(source[key]);
          }
          expect(row.product).toBe(
            source.product === english.name ? local.name : source.product
          );
          expect(measurements(row.dosage)).toEqual(measurements(source.dosage));
        }
      }
    }
  );

  it.each(LOCALES)(
    "publishes a distinct product description in %s metadata and structured data",
    locale => {
      const seen = new Set<string>();
      const urls = createUrlSystem({
        siteOrigin: "https://example.com",
        basePath: "/site-preview/",
      });
      for (const product of getProducts(locale)) {
        const description = getProductMetaDescription(product, locale);
        expect(description).not.toContain("|");
        expect(description).not.toBe(
          getProductMetaDescription(product, locale === "en" ? "zh-CN" : "en")
        );
        expect(seen.has(description)).toBe(false);
        seen.add(description);
        const seo = resolveRouteSEO({
          locale,
          routePath: `/products/${product.slug}`,
          urls,
        });
        expect(seo.description).toBe(description);
        expect(seo.og.description).toBe(description);
        expect(
          seo.jsonLd.find(entry => entry.id === "ld-product")?.data
        ).toMatchObject({ description });
      }
    }
  );
});
