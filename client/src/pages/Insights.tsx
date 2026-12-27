import PageIntro from "@/components/PageIntro";
import { PRODUCT_IMAGES, SITE_IMAGES } from "@/content/media";
import ResponsiveImage from "@/components/ResponsiveImage";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import {
  INSIGHT_ARTICLES,
  getInsightContent,
  insightPath,
} from "@/content/insights-index";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPath } from "@/i18n";

const HEADER_IMG = SITE_IMAGES.harvest;

export default function Insights() {
  const { locale, t } = useI18nContext();
  const readyArticles = INSIGHT_ARTICLES.filter(
    article => article.localeStatus[locale] === "ready"
  );

  usePageSEO({ path: "/insights" });

  return (
    <div className="insights-page">
      <PageIntro
        page={t("common.insights")}
        title={t("insights_page.hero_title")}
        description={t("insights_page.hero_description")}
        image={HEADER_IMG}
        alt={t("image_alt.soybeanField")}
        jumpTo="guides"
        jumpLabel={t("insights_page.eyebrow")}
      />
      <section className="paper-section" id="guides">
        <div className="container">
          <div className="guides-heading">
            <div>
              <h2 className="display-heading section-title">
                {t("insights_page.intro_title")}
              </h2>
              <p className="section-description">
                {t("insights_page.intro_description")}
              </p>
            </div>
            <aside>
              <h3>{t("insights_page.context_title")}</h3>
              <p>{t("insights_page.context_description")}</p>
            </aside>
          </div>
          <div className="guide-list">
            {readyArticles.map(article => {
              const content = getInsightContent(article, locale);
              if (!content) return null;
              const leadProduct = article.productSlugs[0];
              return (
                <article key={article.slug} lang={locale}>
                  <Link
                    href={buildLocalizedPath(locale, insightPath(article.slug))}
                    className="guide-link"
                  >
                    <ResponsiveImage
                      src={PRODUCT_IMAGES[leadProduct]}
                      alt=""
                      preset="product"
                      sizes="(max-width: 639px) 88px, 164px"
                    />
                    <div>
                      <p className="eyebrow">
                        {article.ctaType === "application"
                          ? t("insights_page.application_label")
                          : t("insights_page.procurement_label")}
                      </p>
                      <h3 className="display-heading">{content.title}</h3>
                      <p className="guide-summary">{content.summary}</p>
                      <p className="guide-topics">
                        {content.keywords.slice(0, 3).join("  ·  ")}
                      </p>
                    </div>
                    <span className="text-link">
                      {t("insights_page.read_guide")}
                      <ArrowRight
                        className="directional-arrow"
                        size={17}
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
