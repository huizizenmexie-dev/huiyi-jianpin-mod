import PageIntro, { SectionHeading } from "@/components/PageIntro";
import { SITE_IMAGES } from "@/content/media";
import {
  qualityDocuments,
  getQualityDocumentName,
} from "@/content/qualityDocuments";
import {
  Shield,
  Award,
  CheckCircle,
  FileText,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPublicPath } from "@/i18n";

const certifications = [
  {
    name: "ISO 22000:2018",
    desc: "Ask which site and product grades are covered.",
    icon: Shield,
  },
  {
    name: "FSSC 22000",
    desc: "Check the certified activity and expiry date.",
    icon: Award,
  },
  {
    name: "HACCP",
    desc: "Request the plan applicable to the selected process.",
    icon: CheckCircle,
  },
  {
    name: "Halal Certification",
    desc: "Confirm the grade, certifier and destination market.",
    icon: Shield,
  },
  {
    name: "Non-GMO IP",
    desc: "Request the identity preservation record for your grade.",
    icon: CheckCircle,
  },
];

const traceabilitySteps = [
  {
    step: "01",
    title: "Raw material origin",
    desc: "Request the source declaration for the lot.",
  },
  {
    step: "02",
    title: "IP Segregated Handling",
    desc: "Dedicated storage and transport channels",
  },
  {
    step: "03",
    title: "GMP Production",
    desc: "Computer-controlled automated production lines",
  },
  {
    step: "04",
    title: "Batch Testing",
    desc: "Full parameter testing per AOCS/GB standards",
  },
  {
    step: "05",
    title: "COA Issued",
    desc: "Traceable Certificate of Analysis per batch",
  },
];

const qcParams = [
  { param: "Acetone Insoluble", method: "AOCS Ja 4-46" },
  { param: "Acid Value", method: "AOCS Ja 6-55" },
  { param: "Peroxide Value", method: "GB 5009.227" },
  { param: "Moisture", method: "GB 5009.3" },
  { param: "Heavy Metals", method: "ICP-MS" },
];

export default function Quality() {
  const { t, locale } = useI18nContext();

  usePageSEO({ path: "/quality" });

  return (
    <div className="quality-page">
      <PageIntro
        page={t("quality_page.breadcrumb")}
        title={t("quality_page.hero_title")}
        description={t("quality_page.hero_description")}
        image={SITE_IMAGES.laboratory}
        alt={t("image_alt.laboratory")}
        jumpTo="documents"
        jumpLabel={t("quality_page.documents_title")}
      />
      <section className="paper-section">
        <div className="container split-section">
          <SectionHeading
            label={t("quality_page.certifications_eyebrow")}
            title={t("quality_page.certifications_title")}
            description={t("quality_page.certifications_description")}
          />
          <div className="lined-list certification-list">
            {certifications.map(({ name, desc, icon: Icon }, i) => (
              <div key={name} className="lined-item">
                <Icon size={21} aria-hidden="true" />
                <h3>{t(`quality_page.certifications.${i}.name`, name)}</h3>
                <p>{t(`quality_page.certifications.${i}.desc`, desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sage-section">
        <div className="container split-section">
          <SectionHeading
            label={t("quality_page.qc_eyebrow")}
            title={t("quality_page.qc_title")}
            description={t("quality_page.qc_description")}
          />
          <table className="data-table method-table">
            <caption>{t("quality_page.monitored_parameters")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("quality_page.parameter")}</th>
                <th scope="col">{t("quality_page.testing_method")}</th>
              </tr>
            </thead>
            <tbody>
              {qcParams.map((item, i) => (
                <tr key={item.param}>
                  <th scope="row">
                    {t(`quality_page.qc_params.${i}.param`, item.param)}
                  </th>
                  <td>
                    <bdi>
                      {t(`quality_page.qc_params.${i}.method`, item.method)}
                    </bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="paper-section">
        <div className="container">
          <SectionHeading
            label={t("quality_page.traceability_eyebrow")}
            title={t("quality_page.traceability_title")}
          />
          <ol className="process-list" role="list">
            {traceabilitySteps.map((step, i) => (
              <li key={step.step}>
                <span aria-hidden="true">{step.step}</span>
                <h3>{t(`quality_page.traceability.${i}.title`, step.title)}</h3>
                <p>{t(`quality_page.traceability.${i}.desc`, step.desc)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="documents" className="section-space">
        <div className="container split-section">
          <SectionHeading
            label={t("quality_page.documents_eyebrow")}
            title={t("quality_page.documents_title")}
            description={t("quality_page.documents_description")}
          />
          <div className="lined-list">
            {qualityDocuments.map(doc => {
              const requestLabel =
                "byLot" in doc
                  ? t("quality_page.request_lot_report")
                  : t("quality_page.request_document");
              return (
                <div
                  data-quality-document={doc.id}
                  key={doc.id}
                  className="document-entry"
                >
                  <h3>
                    <a
                      href={
                        "url" in doc
                          ? doc.url
                          : buildLocalizedPublicPath(
                              locale,
                              "/contact?document=" + doc.id + "#inquiryForm"
                            )
                      }
                      {...("url" in doc
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      <FileText size={20} aria-hidden="true" />
                      <span>{getQualityDocumentName(doc.id, t)}</span>
                      <span className="document-action">
                        {"url" in doc
                          ? t("quality_page.view_standard")
                          : requestLabel}
                        {"url" in doc ? (
                          <ExternalLink size={16} aria-hidden="true" />
                        ) : (
                          <ArrowUpRight
                            className="directional-arrow"
                            size={16}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </a>
                  </h3>
                  {"reference" in doc && (
                    <a
                      className="register-link"
                      href={doc.reference.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t(doc.reference.key, doc.reference.label)}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
