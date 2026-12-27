import { use } from "react";
import { Link, useParams } from "wouter";
import { ArrowRight, ChevronRight, Mail } from "lucide-react";
import { getInsightBySlug, getInsightContent, insightPath } from "@/content/insights-index";
import { getInsightSections, references } from "@/content/insights";
import { loadBook } from "@/content/insights/loadBook";
import { articleLabels } from "@/content/insights/article-labels";
import { applications } from "@/content/insights/applications";
import { getComparisonRows } from "@/content/insights/comparison";
import { CONTACT } from "@/content/site";
import { buildLocalizedPath, useI18nContext } from "@/i18n";
import { getProductSummaryBySlug } from "@/lib/productDirectory";
import { useQuoteRequestLink } from "@/lib/quoteRequestLink";
import { usePageSEO } from "@/lib/usePageSEO";

const card = "rounded-lg border border-border bg-white p-5 shadow-sm sm:p-6 lg:p-8";
const sectionTitle = "font-heading text-2xl font-bold text-deep-brown";
const sourceLink = "text-earth-green underline underline-offset-4";

export default function InsightsArticle() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, isRTL, t } = useI18nContext();
  const contactHref = useQuoteRequestLink();
  const article = getInsightBySlug(slug);
  const content = getInsightContent(article, locale);

  usePageSEO({ path: article ? insightPath(article.slug) : "/404", title: content?.metaTitle,
    description: content?.metaDescription, keywords: content?.keywords.join(", ") });

  if (!article || !content) {
    return (
      <div className="min-h-screen bg-warm-ivory pt-24">
        <div className="container py-20">
          <h1 className={sectionTitle}>{t("common.not_found", "Page Not Found")}</h1>
          <Link href={buildLocalizedPath(locale, "/insights")} className="mt-6 inline-flex items-center gap-2 text-earth-green">
            {t("common.insights", "Insights")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  // The Node prerenderer has no Vite environment and needs synchronous content.
  // Only the browser suspends, within the route's existing Suspense boundary.
  const sections = import.meta.env?.SSR === false
    ? use(loadBook(locale))[article.slug]
    : getInsightSections(article.slug, locale);
  const labels = articleLabels[locale];
  const mailSubject = `${t("common.get_a_quote", "Get a Quote")} — ${content.title}`;
  const mailFields = ["company", "product", "application", "quantity", "port", "requirements"];
  const mailBody = mailFields.map(field => `${t(`contact_page.form.${field}`)}: `).join("\r\n");
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

  return (
    <article
      lang={locale}
      dir={isRTL ? "rtl" : "ltr"}
      data-insight-slug={article.slug}
      className="min-w-0 bg-warm-ivory pt-24 [overflow-wrap:anywhere]"
    >
      <header className="border-b border-border bg-white">
        <div className="container max-w-5xl py-10 lg:py-14">
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-medium-gray">
            <Link href={buildLocalizedPath(locale, "/")} className="hover:text-earth-green">
              {t("common.home", "Home")}
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 rtl:rotate-180" />
            <Link href={buildLocalizedPath(locale, "/insights")} className="hover:text-earth-green">
              {t("common.insights", "Insights")}
            </Link>
          </nav>
          <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-widest text-harvest-gold">
            {t("insights_page.eyebrow", "Ingredient Guides")}
          </p>
          <h1 className="max-w-4xl font-heading text-3xl font-bold leading-tight text-deep-brown sm:text-4xl lg:text-5xl">
            {content.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-medium-gray">{content.summary}</p>
        </div>
      </header>

      <div className="container grid max-w-6xl grid-cols-1 gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-14">
        <div className="min-w-0 space-y-8">
          {sections.map(([heading, ...paragraphs]) => (
            <section key={heading} className={card}>
              <h2 className={sectionTitle}>{heading}</h2>
              {paragraphs.map(paragraph => (
                <p key={paragraph} className="mt-4 leading-7 text-medium-gray">{paragraph}</p>
              ))}
            </section>
          ))}
          <section className={card}>
            <table className="w-full table-fixed text-start text-sm leading-6">
              <caption className={`${sectionTitle} mb-4 text-start`}>{labels.table[0]}</caption>
              <thead className="bg-warm-ivory">
                <tr>
                  <th scope="col" className="w-[35%] p-2 text-start sm:p-3">{labels.table[1]}</th>
                  <th scope="col" className="p-2 text-start sm:p-3">{labels.table[2]}</th>
                </tr>
              </thead>
              <tbody>
                {getComparisonRows(article.slug, locale).map(([factor, criterion]) => (
                  <tr key={factor} className="border-b border-border">
                    <th scope="row" className="p-2 text-start align-top font-medium text-deep-brown sm:p-3">{factor}</th>
                    <td className="p-2 align-top text-medium-gray sm:p-3">{criterion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className={card}>
            <h2 className={sectionTitle}>{labels.examples}</h2>
            <ul className="mt-4 list-disc space-y-2 ps-5 leading-7 text-medium-gray">
              {applications[article.slug][locale].map(example => <li key={example}>{example}</li>)}
            </ul>
          </section>
          <section className={card}>
            <h2 className={sectionTitle}>{labels.sources}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6">
              {references[article.slug].map(source => (
                <li key={source.url} lang="en" dir="ltr" className="text-start">
                  <a data-insight-reference href={source.url} className={sourceLink}>{source.title}</a>
                  <span className="block text-medium-gray">{source.citation}</span>
                  {source.doi && (
                    <a data-insight-reference href={`https://doi.org/${source.doi}`} className={sourceLink}>
                      DOI {source.doi}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-earth-green/25 bg-soft-green p-5 sm:p-6 lg:p-8">
            <h2 className={sectionTitle}>{labels[article.ctaType]}</h2>
            <p className="mt-3 leading-7 text-medium-gray">{labels.enquiry}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={mailto} className="inline-flex items-center gap-2 rounded-md bg-earth-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-earth-green-dark">
                <Mail aria-hidden="true" className="h-4 w-4 shrink-0" /> {labels.email}
              </a>
              <a href={contactHref} className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-sm font-semibold text-deep-brown hover:border-earth-green hover:text-earth-green">
                {t("common.get_a_quote", "Get a Quote")} <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 rtl:rotate-180" />
              </a>
            </div>
          </section>
        </div>
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-harvest-gold">{labels.products}</h2>
            <ul className="mt-4 space-y-3">
              {article.productSlugs.map(productSlug => {
                const product = getProductSummaryBySlug(productSlug, locale);
                if (!product) return null;
                return (
                  <li key={productSlug}>
                    <Link href={buildLocalizedPath(locale, `/products/${productSlug}`)} className="block rounded-md border border-border p-3 text-sm hover:border-earth-green hover:bg-soft-green">
                      <span className="font-heading font-semibold text-deep-brown">{product.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-lg border border-border bg-white p-5 shadow-sm">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-harvest-gold">{labels.guides}</h2>
            <ul className="mt-4 space-y-3">
              {article.relatedSlugs.map(relatedSlug => {
                const related = getInsightContent(getInsightBySlug(relatedSlug), locale);
                if (!related) return null;
                return (
                  <li key={relatedSlug}>
                    <Link href={buildLocalizedPath(locale, insightPath(relatedSlug))} className="block text-sm font-medium text-earth-green hover:underline">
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
