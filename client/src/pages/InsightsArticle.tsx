import { Link, useParams } from "wouter";
import { ArrowDown, ArrowRight, ChevronRight, Mail } from "lucide-react";
import {
  getInsightBySlug,
  getInsightContent,
  insightPath,
} from "@/content/insights-index";
import { getInsightSections, references } from "@/content/insights";
import { articleLabels } from "@/content/insights/article-labels";
import { applications } from "@/content/insights/applications";
import { getTrialLinks } from "@/content/insights/trial-links";
import { getComparisonRows } from "@/content/insights/comparison";
import ResponsiveImage from "@/components/ResponsiveImage";
import LocalizedLink from "@/components/LocalizedLink";
import { CONTACT } from "@/content/site";
import { buildLocalizedPath, useI18nContext } from "@/i18n";
import { getProductSummaryBySlug } from "@/lib/productDirectory";
import { useQuoteRequestLink } from "@/lib/quoteRequestLink";
import { usePageSEO } from "@/lib/usePageSEO";

const chapter = "reading-section";
const sectionTitle = "display-heading reading-title";
const sourceLink = "text-earth-green underline underline-offset-4";

export default function InsightsArticle() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, isRTL, t } = useI18nContext();
  const contactHref = useQuoteRequestLink();
  const article = getInsightBySlug(slug);
  const content = getInsightContent(article, locale);

  usePageSEO({
    path: article ? insightPath(article.slug) : "/404",
    title: content?.metaTitle,
    description: content?.metaDescription,
    keywords: content?.keywords.join(", "),
  });

  if (!article || !content) {
    return (
      <div className="min-h-screen bg-warm-ivory pt-24">
        <div className="container py-20">
          <h1 className={sectionTitle}>
            {t("common.not_found", "Page Not Found")}
          </h1>
          <Link
            href={buildLocalizedPath(locale, "/insights")}
            className="mt-6 inline-flex items-center gap-2 text-earth-green"
          >
            {t("common.insights", "Insights")}{" "}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  const sections = getInsightSections(article.slug, locale);
  const trials = getTrialLinks(article.slug);
  const labels = articleLabels[locale];
  const mailSubject = `${t("common.get_a_quote", "Get a Quote")} — ${content.title}`;
  const mailFields = [
    "company",
    "product",
    "application",
    "quantity",
    "port",
    "requirements",
  ];
  const mailBody = mailFields
    .map(field => `${t(`contact_page.form.${field}`)}: `)
    .join("\r\n");
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

  return (
    <article
      lang={locale}
      dir={isRTL ? "rtl" : "ltr"}
      data-insight-slug={article.slug}
      className="reading-page"
    >
      <header className="reading-header">
        <div className="container">
          <nav className="breadcrumb">
            <Link
              href={buildLocalizedPath(locale, "/")}
              className="hover:text-earth-green"
            >
              {t("common.home", "Home")}
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="h-3.5 w-3.5 rtl:rotate-180"
            />
            <Link
              href={buildLocalizedPath(locale, "/insights")}
              className="hover:text-earth-green"
            >
              {t("common.insights", "Insights")}
            </Link>
          </nav>
          <p className="eyebrow">
            {t("insights_page.eyebrow", "Ingredient Guides")}
          </p>
          <h1 className="display-heading">{content.title}</h1>
          <p className="section-description">{content.summary}</p>
          <div className="reading-shortcuts">
            <a className="text-link" href="#application-examples">
              {labels.examples}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a className="text-link" href="#related-ingredients">
              {labels.products}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <div className="container reading-layout">
        <div className="reading-body">
          {sections.map(([heading, ...paragraphs]) => (
            <section key={heading} className={chapter}>
              <h2 className={sectionTitle}>{heading}</h2>
              {paragraphs.map(paragraph => (
                <p key={paragraph} className="reading-paragraph">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          <section className={chapter}>
            <table className="data-table">
              <caption className={`${sectionTitle} mb-4 text-start`}>
                {labels.table[0]}
              </caption>
              <thead className="bg-warm-ivory">
                <tr>
                  <th scope="col" className="w-[35%] p-2 text-start sm:p-3">
                    {labels.table[1]}
                  </th>
                  <th scope="col" className="p-2 text-start sm:p-3">
                    {labels.table[2]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {getComparisonRows(article.slug, locale).map(
                  ([factor, criterion]) => (
                    <tr key={factor} className="border-b border-border">
                      <th
                        scope="row"
                        className="p-2 text-start align-top font-medium text-deep-brown sm:p-3"
                      >
                        {factor}
                      </th>
                      <td className="p-2 align-top text-medium-gray sm:p-3">
                        {criterion}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </section>
          <section className={chapter} id="application-examples">
            <h2 className={sectionTitle}>{labels.examples}</h2>
            <ul className="mt-4 list-disc space-y-2 ps-5 leading-7 text-medium-gray">
              {applications[article.slug][locale].map(example => (
                <li key={example}>{example}</li>
              ))}
            </ul>
            {trials.map(({ product: slug, note }) => {
              const ingredient = getProductSummaryBySlug(slug, locale);
              if (!ingredient) return null;
              return (
                <div className="trial-ingredient" key={slug}>
                  <LocalizedLink to={`/products/${slug}`} className="text-link">
                    {ingredient.shortName}
                    <ArrowRight
                      className="directional-arrow"
                      size={16}
                      aria-hidden="true"
                    />
                  </LocalizedLink>
                  <p className="reading-paragraph">{note[locale]}</p>
                </div>
              );
            })}
          </section>
          <section className={chapter}>
            <h2 className={sectionTitle}>{labels.sources}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6">
              {references[article.slug].map(source => (
                <li key={source.url} lang="en" dir="ltr" className="text-start">
                  <a
                    data-insight-reference
                    href={source.url}
                    className={sourceLink}
                  >
                    {source.title}
                  </a>
                  <span className="block text-medium-gray">
                    {source.citation}
                  </span>
                  {source.doi && (
                    <a
                      data-insight-reference
                      href={`https://doi.org/${source.doi}`}
                      className={sourceLink}
                    >
                      DOI {source.doi}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="reading-action">
            <h2 className={sectionTitle}>{labels[article.ctaType]}</h2>
            <p className="mt-3 leading-7 text-medium-gray">{labels.enquiry}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={mailto} className="button-primary">
                <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />{" "}
                {labels.email}
              </a>
              <a href={contactHref} className="button-secondary">
                {t("common.get_a_quote", "Get a Quote")}{" "}
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rtl:rotate-180"
                />
              </a>
            </div>
          </section>
        </div>
        <aside className="reading-links">
          <section id="related-ingredients">
            <h2 className="eyebrow">{labels.products}</h2>
            <ul className="mt-4 space-y-3">
              {article.productSlugs.map(productSlug => {
                const product = getProductSummaryBySlug(productSlug, locale);
                if (!product) return null;
                return (
                  <li key={productSlug}>
                    <Link
                      href={buildLocalizedPath(
                        locale,
                        `/products/${productSlug}`
                      )}
                      className="reading-product"
                    >
                      <ResponsiveImage
                        src={product.image}
                        alt=""
                        preset="product"
                        sizes="62px"
                      />
                      <span className="font-heading font-semibold text-deep-brown">
                        {product.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="eyebrow">{labels.guides}</h2>
            <ul className="mt-4 space-y-3">
              {article.relatedSlugs.map(relatedSlug => {
                const related = getInsightContent(
                  getInsightBySlug(relatedSlug),
                  locale
                );
                if (!related) return null;
                return (
                  <li key={relatedSlug}>
                    <Link
                      href={buildLocalizedPath(
                        locale,
                        insightPath(relatedSlug)
                      )}
                      className="related-guide"
                    >
                      {related.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </article>
  );
}
