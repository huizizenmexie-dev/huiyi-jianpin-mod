import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Route, Router } from "wouter";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("ProductDetail contact CTAs", () => {
  it.each(["/", "/site-preview/"])(
    "renders a product-specific localized quote link under %s",
    async base => {
      vi.stubEnv("BASE_PATH", base);
      const { default: ProductDetail } = await import("./ProductDetail");
      const { I18nProvider } = await import("@/i18n");
      const { loadMessages } = await import("@/i18n/messages");
      await loadMessages("es");
      const slug = "soy-lecithin-powder";
      const markup = renderToStaticMarkup(
        createElement(
          Router,
          { ssrPath: `${base}es/products/${slug}/`, base: base.slice(0, -1) },
          createElement(
            I18nProvider,
            null,
            createElement(Route, {
              path: "/:lang/products/:slug",
              component: ProductDetail,
            })
          )
        )
      );
      expect(markup).toContain(
        `href="${base}es/contact/?product=${slug}#quoteForm"`
      );
      expect(markup).toContain("Solicitar COA / TDS / Muestra");
      for (const id of ["coa", "tds", "sds", "sample"]) {
        expect(markup).toContain(`href="${base}es/contact/?product=${slug}&amp;request=${id}#inquiryForm"`);
      }
    }
  );

  it("forwards attribution and filters unrelated or unknown product parameters", async () => {
    const { buildQuoteRequestLink } = await import("@/lib/quoteRequestLink");
    const query = "?utm_source=a%26b&utm_campaign=summer&document=haccp";
    const link = buildQuoteRequestLink(
      "pt-BR",
      "/products/sunflower-lecithin/",
      query
    );
    const url = new URL(link, "https://example.test");
    expect(url.searchParams.get("product")).toBe("sunflower-lecithin");
    expect(url.searchParams.get("utm_source")).toBe("a&b");
    expect(url.searchParams.get("utm_campaign")).toBe("summer");
    expect(url.searchParams.has("document")).toBe(false);
    expect(url.hash).toBe("#quoteForm");
    expect(buildQuoteRequestLink("pt-BR", "/contact", url.search)).toBe(link);
    expect(buildQuoteRequestLink("pt-BR", "/contact", "?product=unknown")).toBe(
      "/pt-BR/contact/#quoteForm"
    );
  });
});
