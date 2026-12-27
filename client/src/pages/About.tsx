import { MapPin, Eye, ShieldCheck } from "lucide-react";
import { SITE_IMAGES } from "@/content/media";
import PageIntro, { SectionHeading } from "@/components/PageIntro";
import ResponsiveImage from "@/components/ResponsiveImage";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext } from "@/i18n";

export default function About() {
  const { t, locale } = useI18nContext();
  usePageSEO({ path: "/about" });
  const facts = [
    { value: 7000, unit: "m²", key: "gmp_workshop" },
    { value: 3, unit: "", key: "automated_lines" },
    { value: 10000, unit: "t", key: "annual_capacity" },
    { value: 100, unit: "%", key: "batch_traceability" },
  ];

  return (
    <div className="about-page">
      <PageIntro
        page={t("about_page.breadcrumb")}
        title={t("about_page.hero_title")}
        description={t("about_page.hero_description")}
        image={SITE_IMAGES.company}
        alt={t("image_alt.workbench")}
        jumpTo="locations"
        jumpLabel={t("about_page.locations_title")}
      />
      <section className="paper-section">
        <div className="container">
          <div className="about-story">
            <div>
              <SectionHeading
                label={t("about_page.story_eyebrow")}
                title={t("about_page.story_title")}
              />
              <ResponsiveImage
                src={SITE_IMAGES.laboratory}
                preset="editorial"
                sizes="(max-width: 899px) 90vw, (max-width: 1279px) 37vw, 468px"
                pictureClassName="page-photo"
                alt={t("image_alt.laboratory")}
              />
            </div>
            <div className="body-copy">
              <p>
                {t(
                  "about_page.story_paragraphs.0",
                  "Lecprima is a global B2B brand operated by Harbin Huiyi Jianpin Import & Export Trade Co., Ltd. We operate our own manufacturing facility in Liaocheng, Shandong, China, providing global customers with reliable production, quality management and export services."
                )}
              </p>
              <p>
                {t(
                  "about_page.story_paragraphs.1",
                  "From Harbin and Liaocheng, Lecprima connects export service, production planning, quality management and documentation for global B2B buyers of soy lecithin, phospholipids and soy ingredient systems."
                )}
              </p>
              <p>
                {t(
                  "about_page.story_paragraphs.2",
                  "The Liaocheng manufacturing facility includes a 7,000 m² production workshop in Shandong Province, operating three independent computer-controlled automated production lines with an annual processing capacity of 10,000 tons for soy lecithin series products."
                )}
              </p>
              <p>
                {t(
                  "about_page.story_paragraphs.3",
                  "For supplier qualification, request the current ISO 22000 or FSSC 22000 certificate and check the facility, product scope and expiry date. Ask for the lot COA to review acetone insolubles, acid value, peroxide value and heavy metals."
                )}
              </p>
            </div>
          </div>
          <dl className="company-facts">
            {facts.map(({ value, unit, key }) => (
              <div key={key}>
                <dt>{t("about_page.stats." + key)}</dt>
                <dd>
                  <bdi>
                    {value.toLocaleString(locale)}
                    {unit && <span>{unit}</span>}
                  </bdi>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-space">
        <div className="container split-section">
          <SectionHeading
            label={t("about_page.philosophy_eyebrow")}
            title={t("about_page.philosophy_title")}
          />
          <div className="lined-list">
            {[
              { key: "vision", Icon: Eye },
              { key: "quality_policy", Icon: ShieldCheck },
            ].map(({ key, Icon }) => (
              <div className="lined-item" key={key}>
                <Icon size={23} aria-hidden="true" />
                <div>
                  <h3>{t("about_page." + key + "_title")}</h3>
                  <p>{t("about_page." + key + "_description")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="sage-section" id="locations">
        <div className="container split-section">
          <SectionHeading
            label={t("about_page.presence_eyebrow")}
            title={t("about_page.locations_title")}
          />
          <div className="lined-list">
            {["headquarters", "factory"].map(key => (
              <div className="lined-item" key={key}>
                <MapPin size={23} aria-hidden="true" />
                <div>
                  <h3>{t("about_page." + key + "_title")}</h3>
                  <p>{t("about_page." + key + "_location")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
