import { useState } from "react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { SITE_IMAGES } from "@/content/media";
import PageIntro, { SectionHeading } from "@/components/PageIntro";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPublicPath } from "@/i18n";

interface SolutionRow {
  industry: string;
  category: string;
  painPoints: string;
  products: string;
  dosage: string;
  effect: string;
}

const solutions: SolutionRow[] = [
  {
    industry: "Chocolate & Bakery",
    category: "Food",
    painPoints:
      "High viscosity, molding difficulty, poor dough extensibility, milk powder clumping",
    products: "Soy Lecithin Liquid HXY-1SP / HXY-3SP, Lecithin Powder HXY-PLP",
    dosage:
      "Chocolate: 0.3–0.5% of total fat; Bakery: 0.3–1% of flour; Milk powder: 0.5–2% spray",
    effect:
      "Supports flow, dough handling, and powder dispersion targets after buyer-side validation",
  },
  {
    industry: "Dairy & Instant Beverages",
    category: "Food",
    painPoints:
      "Powder clumping, slow dissolution, fat floating, uneven emulsification",
    products:
      "Modified Lecithin HXY-PLW, Soy Lecithin Liquid HXY-1SPN, Soy Oligosaccharides",
    dosage: "0.2–2% dry/wet addition, spray or dry blend",
    effect:
      "Supports dispersion, emulsion stability, and mouthfeel targets after buyer-side validation",
  },
  {
    industry: "Nutraceuticals / Supplements",
    category: "Pharma/Supplements",
    painPoints: "Ingredient dispersion and formulation stability screening",
    products:
      "PC 50–90% (Liposome/Softgel), PS 20–70%, Modified Lecithin HXY-PLW",
    dosage:
      "PC high-purity solution/softgel, PS oil-based softgel, Modified powder dry blend",
    effect:
      "Supports buyer-led dispersibility, stability, and sensory evaluation",
  },
  {
    industry: "Cosmetics / Skincare",
    category: "Cosmetics",
    painPoints: "Emulsion separation, poor active dispersion, allergen risk",
    products: "Sunflower Lecithin HXY-SFL / HXY-SFP, PC 30–50%",
    dosage: "0.5–2% in creams/lotions",
    effect: "Stable emulsion, enhanced moisturization, reduced allergen risk",
  },
  {
    industry: "Paints / Coatings / Leather",
    category: "Industrial",
    painPoints:
      "Uneven pigment dispersion, emulsion separation, poor film leveling",
    products: "Modified Lecithin HXY-2SP, Soy Lecithin Liquid HXY-1SP",
    dosage: "0.3–1% of solids content",
    effect:
      "Improves emulsion stability, enhances pigment distribution, improves film smoothness and adhesion",
  },
  {
    industry: "Protein Beverages / Meat Products",
    category: "Food",
    painPoints: "Protein precipitation, fat separation, low yield",
    products:
      "Gel-Type Soy Protein J7501, Soy Dietary Fiber J8000/J18000, Lecithin Powder HXY-PLP",
    dosage:
      "Meat: 2–4% direct protein addition; Beverage: 0.5–2% fiber or lecithin",
    effect:
      "Stabilizes protein network, prevents fat separation, increases yield, smooth beverage texture",
  },
  {
    industry: "Feed / Animal Nutrition",
    category: "Feed",
    painPoints:
      "Low lipophilic nutrient absorption, powder caking, poor stability",
    products: "Soy Protein, Soy Dietary Fiber, Soy Oligosaccharides",
    dosage: "Mix into feed formula",
    effect: "Uniform nutrition, improves gut health, powder free-flowing",
  },
  {
    industry: "High-Fiber Foods",
    category: "Food",
    painPoints: "High-fiber formulation and texture needs",
    products: "Soy Dietary Fiber J18000, Soy Oligosaccharides",
    dosage: "1–5% addition",
    effect:
      "Supports fiber-content and texture formulation targets after buyer validation",
  },
];

const filterTags = [
  "All",
  "Food",
  "Pharma/Supplements",
  "Cosmetics",
  "Industrial",
  "Feed",
];

const filterLabelKeys: Record<string, string> = {
  All: "industry_page.filters.all",
  Food: "industry_page.filters.food",
  "Pharma/Supplements": "industry_page.filters.pharma_supplements",
  Cosmetics: "industry_page.filters.cosmetics",
  Industrial: "industry_page.filters.industrial",
  Feed: "industry_page.filters.feed",
};

const problemAnswers = [
  {
    question:
      "Which lecithin helps evaluate chocolate viscosity and molding flow?",
    answer:
      "Liquid soy lecithin grades such as HXY-1SP and HXY-3SP are typical starting points for buyer-led chocolate flow, molding and fat-system trials. Final dosage and process fit should be validated in the buyer's formula.",
  },
  {
    question:
      "What should instant beverage teams compare when powders clump or wet slowly?",
    answer:
      "Modified lecithin, hydrolyzed liquid lecithin and powder systems can be compared by wetting behavior, fat dispersion, sedimentation and documentation needs before scale-up.",
  },
  {
    question:
      "How should bakery teams approach dough handling and texture questions?",
    answer:
      "Powder and liquid lecithin systems can be evaluated for dough handling, fat distribution and finished-product texture while QA reviews specifications, COA and process suitability.",
  },
  {
    question: "When is sunflower lecithin worth evaluating?",
    answer:
      "Sunflower lecithin is the practical comparison point when the product brief needs a soy-free source, clean-label positioning or buyer-reviewed allergen documentation.",
  },
  {
    question: "How do supplement and nutrition teams select PC or PS grades?",
    answer:
      "Start with target purity, storage condition, intended format and documentation requirements. High-purity PC and PS grades should remain buyer-reviewed formulation inputs, not medical claims.",
  },
  {
    question:
      "Which documents should procurement request before qualification?",
    answer:
      "Ask for COA, TDS, SDS/MSDS, certificate copies where applicable, packaging details, storage conditions and batch-specific records needed by the buyer's QA workflow.",
  },
];

export default function IndustrySolutions() {
  const [activeFilter, setActiveFilter] = useState("All");
  const { t, locale } = useI18nContext();
  const inquiryFormLink = buildLocalizedPublicPath(
    locale,
    "/contact#inquiryForm"
  );

  usePageSEO({ path: "/industry-solutions" });

  const filtered =
    activeFilter === "All"
      ? solutions
      : solutions.filter(s => s.category === activeFilter);

  const columns = [
    { key: "industry", label: t("industry_page.table.industry") },
    { key: "painPoints", label: t("industry_page.table.pain_points") },
    { key: "products", label: t("industry_page.table.products") },
    { key: "dosage", label: t("industry_page.table.dosage") },
    { key: "effect", label: t("industry_page.table.effect") },
  ] as const;
  const tableTitle = t("homepage.match_by_application");
  return (
    <div className="industry-page">
      <PageIntro
        page={t("common.industry_solutions")}
        title={t(
          "industry_page.hero_title",
          "Problem-to-Product Application Guide"
        )}
        description={t("industry_page.hero_description")}
        image={SITE_IMAGES.applications}
        alt={t("image_alt.foodApplications")}
        jumpTo="selection"
        jumpLabel={tableTitle}
      />

      <section id="application-fit-lecithin" className="paper-section">
        <div className="container">
          <SectionHeading
            label={t("industry_page.answers_eyebrow")}
            title={t("industry_page.answers_title")}
            description={t("industry_page.answers_description")}
          />
          <div className="application-answers">
            {problemAnswers.map((item, i) => (
              <article key={item.question}>
                <h3>
                  {t(
                    `industry_page.problem_answers.${i}.question`,
                    item.question
                  )}
                </h3>
                <p>
                  {t(`industry_page.problem_answers.${i}.answer`, item.answer)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="selection" className="section-space">
        <div className="container">
          <h2 className="display-heading section-title">{tableTitle}</h2>
          <div className="catalogue-filter-bar">
            <SlidersHorizontal
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />
            <div
              className="catalogue-filters"
              role="group"
              aria-label={tableTitle}
            >
              {filterTags.map(tag => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => setActiveFilter(tag)}
                  aria-pressed={activeFilter === tag}
                  aria-controls="application-table"
                  className="filter-button"
                >
                  {t(filterLabelKeys[tag], tag)}
                </button>
              ))}
            </div>
          </div>
          <table
            id="application-table"
            className="data-table application-table"
            aria-label={tableTitle}
            role="table"
          >
            <thead role="rowgroup">
              <tr role="row">
                {columns.map(({ key, label }) => (
                  <th key={key} scope="col" role="columnheader">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {filtered.map(row => {
                const rowIndex = solutions.indexOf(row);
                return (
                  <tr key={row.industry} role="row">
                    {columns.map(({ key, label }) => {
                      const keyName =
                        key === "painPoints" ? "pain_points" : key;
                      const value = t(
                        `industry_page.solutions.${rowIndex}.${keyName}`,
                        row[key]
                      );
                      return key === "industry" ? (
                        <th scope="row" key={key} role="rowheader">
                          {value}
                        </th>
                      ) : (
                        <td key={key} role="cell">
                          <span className="cell-label" aria-hidden="true">
                            {label}
                          </span>
                          <span>{value}</span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="selection-note">
            <div>
              <p>{t("industry_page.notes.dosage")}</p>
              <p>{t("industry_page.notes.custom")}</p>
            </div>
            <a href={inquiryFormLink} className="button-primary">
              {t("industry_page.cta")}
              <ArrowUpRight
                className="directional-arrow"
                size={17}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
