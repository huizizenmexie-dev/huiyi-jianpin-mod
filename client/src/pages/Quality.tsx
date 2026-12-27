import FadeIn from "@/components/FadeIn";
import { SITE_IMAGES } from "@/content/media";
import ResponsiveImage from "@/components/ResponsiveImage";
/*
 * DESIGN: Agricultural Documentary — Cinematic Storytelling
 * Quality & Compliance: Certifications, QC system, traceability flow, documentation
 */
import { Link } from "wouter";
import { qualityDocuments, getQualityDocumentName } from "@/content/qualityDocuments";
import {
  ChevronRight,
  Shield,
  Award,
  CheckCircle,
  ArrowRight,
  FileText,
  ExternalLink,
} from "lucide-react";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPath, buildLocalizedPublicPath } from "@/i18n";

const QUALITY_IMG = SITE_IMAGES.laboratory;

const certifications = [
  { name: "ISO 22000:2018", desc: "Ask which site and product grades are covered.", icon: Shield },
  { name: "FSSC 22000", desc: "Check the certified activity and expiry date.", icon: Award },
  { name: "HACCP", desc: "Request the plan applicable to the selected process.", icon: CheckCircle },
  { name: "Halal Certification", desc: "Confirm the grade, certifier and destination market.", icon: Shield },
  { name: "Non-GMO IP", desc: "Request the identity preservation record for your grade.", icon: CheckCircle },
];

const traceabilitySteps = [
  { step: "01", title: "Raw material origin", desc: "Request the source declaration for the lot." },
  { step: "02", title: "IP Segregated Handling", desc: "Dedicated storage and transport channels" },
  { step: "03", title: "GMP Production", desc: "Computer-controlled automated production lines" },
  { step: "04", title: "Batch Testing", desc: "Full parameter testing per AOCS/GB standards" },
  { step: "05", title: "COA Issued", desc: "Traceable Certificate of Analysis per batch" },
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
    <div>
      {/* Header */}
      <section className="relative min-h-[max(390px,45vh)] flex items-end overflow-hidden pt-32">
        <ResponsiveImage
          src={QUALITY_IMG}
          preset="editorial"
          sizes="100vw"
          alt={t("image_alt.laboratory", "Illustrative laboratory scene with liquid and powder ingredient samples")}
          pictureClassName="absolute inset-0"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/65 to-black/60" />
        <div className="relative container pb-12">
          <nav className="flex items-center gap-2 text-sm text-white/90 mb-4">
            <Link href={buildLocalizedPath(locale, "/")} className="hover:text-white transition-colors">{t("common.home", "Home")}</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">{t("quality_page.breadcrumb", "Quality & Compliance")}</span>
          </nav>
          <h1 className="font-heading font-bold text-4xl md:text-5xl text-white">
            {t("quality_page.hero_title", "Quality Documents for Formulation Confidence")}
          </h1>
          <p className="text-amber-100 font-heading font-medium text-lg mt-2">
            {t("quality_page.hero_description", "COA, TDS, certificate and batch inputs for supplier qualification.")}
          </p>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 lg:py-28 bg-warm-ivory">
        <div className="container">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("quality_page.certifications_eyebrow", "Supplier qualification")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("quality_page.certifications_title", "Certificate scope")}
              </h2>
              <p className="text-medium-gray mt-3 max-w-2xl mx-auto">
                {t("quality_page.certifications_description", "Certificates, COA, TDS and related records help QA and procurement teams verify supplier fit before formulation trials and production discussions.")}
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-5 max-w-5xl mx-auto sm:grid-cols-2 lg:grid-cols-6">
            {certifications.map((cert, i) => (
              <FadeIn
                key={cert.name}
                delay={i * 80}
                className={`h-full lg:col-span-2 ${
                  i === 3 ? "lg:col-start-2" : i === 4 ? "lg:col-start-4" : ""
                }`}
              >
                <div className="h-full bg-white rounded-xl p-6 border border-harvest-gold/20 shadow-sm text-center hover:shadow-md hover:border-harvest-gold/40 transition-all">
                  <div className="w-14 h-14 mx-auto rounded-full bg-harvest-gold/15 flex items-center justify-center mb-4">
                    <cert.icon className="w-7 h-7 text-harvest-gold" />
                  </div>
                  <h3 className="font-heading font-semibold text-deep-brown text-base mb-1">
                    {t(`quality_page.certifications.${i}.name`, cert.name)}
                  </h3>
                  <p className="text-medium-gray text-sm">{t(`quality_page.certifications.${i}.desc`, cert.desc)}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Control System */}
      <section className="py-16 lg:py-24 bg-soft-green">
        <div className="container">
          <FadeIn>
            <div className="text-center mb-12">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("quality_page.qc_eyebrow", "Rigorous Testing")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("quality_page.qc_title", "Quality Control System")}
              </h2>
              <p className="text-medium-gray mt-3 max-w-2xl mx-auto">
                {t("quality_page.qc_description", "Batch testing and technical documents support repeatable formulation decisions, procurement review and buyer-side qualification workflows.")}
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <div className="max-w-3xl mx-auto bg-white rounded-xl overflow-hidden shadow-sm border border-border">
              <div className="bg-earth-green px-6 py-3">
                <h3 id="quality-parameters" className="text-white font-heading font-semibold text-sm">
                  {t("quality_page.monitored_parameters", "Monitored Parameters")}
                </h3>
              </div>
              <table className="w-full" aria-labelledby="quality-parameters">
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="px-3 sm:px-6 py-3 text-start text-sm font-heading font-semibold text-deep-brown">
                      {t("quality_page.parameter", "Parameter")}
                    </th>
                    <th scope="col" className="px-3 sm:px-6 py-3 text-start text-sm font-heading font-semibold text-deep-brown">
                      {t("quality_page.testing_method", "Testing Method")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {qcParams.map((item, i) => (
                    <tr
                      key={item.param}
                      className={`${i % 2 === 0 ? "bg-light-green/30" : "bg-white"}`}
                    >
                      <th scope="row" className="px-3 sm:px-6 py-3 text-start text-sm text-deep-brown font-medium">
                        {t(`quality_page.qc_params.${i}.param`, item.param)}
                      </th>
                      <td className="px-3 sm:px-6 py-3 text-sm font-mono text-medium-gray">
                        {t(`quality_page.qc_params.${i}.method`, item.method)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Traceability */}
      <section className="py-20 lg:py-28 bg-warm-ivory">
        <div className="container">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("quality_page.traceability_eyebrow", "Seed to Shipment")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("quality_page.traceability_title", "Traceability Chain")}
              </h2>
            </div>
          </FadeIn>

          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col lg:flex-row items-stretch gap-0">
              {traceabilitySteps.map((step, i) => (
                <FadeIn key={step.step} delay={i * 100} className="flex-1">
                  <div className="relative flex flex-col items-center text-center p-4 lg:p-5">
                    {/* Connector line */}
                    {i < traceabilitySteps.length - 1 && (
                      <div className="hidden lg:block absolute top-8 right-0 translate-x-1/2 z-10">
                        <ArrowRight className="w-5 h-5 text-harvest-gold" />
                      </div>
                    )}
                    <div className="w-14 h-14 rounded-full bg-harvest-gold/15 border-2 border-harvest-gold flex items-center justify-center mb-3">
                      <span className="font-heading font-bold text-harvest-gold-dark text-lg">
                        {step.step}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-deep-brown text-sm mb-1">
                      {t(`quality_page.traceability.${i}.title`, step.title)}
                    </h3>
                    <p className="text-medium-gray text-xs leading-relaxed">
                      {t(`quality_page.traceability.${i}.desc`, step.desc)}
                    </p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Documentation */}
      <section id="documents" className="py-16 lg:py-24 bg-soft-green scroll-mt-24">
        <div className="container">
          <FadeIn>
            <div className="text-center mb-12">
              <p className="text-harvest-gold font-heading font-semibold text-sm uppercase tracking-widest mb-3">
                {t("quality_page.documents_eyebrow", "Technical Resources")}
              </p>
              <h2 className="font-heading font-bold text-3xl md:text-4xl text-deep-brown">
                {t("quality_page.documents_title", "Technical documents")}
              </h2>
              <p className="text-medium-gray mt-3 max-w-2xl mx-auto">
                {t("quality_page.documents_description", "Request a current certificate or a report for the lot you are evaluating. Use the official registers to check the production site and scope. The food additive standard links to the national standards catalogue.")}
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto items-stretch">
            {qualityDocuments.map(doc => {
              const requestLabel = "byLot" in doc
                ? t("quality_page.request_lot_report", "Ask about a specific lot")
                : t("quality_page.request_document", "Request this document");
              return (
                <FadeIn key={doc.id} className="h-full">
                  <div data-quality-document={doc.id} className="flex h-full min-h-[126px] flex-col rounded-lg bg-white border border-border shadow-sm hover:border-earth-green hover:shadow-md">
                    <a
                      href={"url" in doc ? doc.url : buildLocalizedPublicPath(locale, "/contact?document=" + doc.id + "#inquiryForm")}
                      {...("url" in doc ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex flex-1 items-start gap-3 rounded-lg p-5 text-start"
                    >
                      <FileText className="w-5 h-5 text-earth-green shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-heading font-semibold text-deep-brown text-sm group-hover:text-earth-green">
                          {getQualityDocumentName(doc.id, t)}
                        </h3>
                        <p className="text-medium-gray text-xs mt-1">
                          {"url" in doc ? t("quality_page.view_standard", "View the standard record") : requestLabel}
                        </p>
                      </div>
                      {"url" in doc && <ExternalLink className="w-4 h-4 text-medium-gray shrink-0 mt-0.5" />}
                    </a>
                    {"reference" in doc && (
                      <a
                        href={doc.reference.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mx-5 mb-2 inline-flex min-h-11 w-fit items-center rounded-sm text-sm text-earth-green underline underline-offset-2 hover:text-deep-brown"
                      >
                        {t(doc.reference.key, doc.reference.label)}
                      </a>
                    )}
                  </div>
                </FadeIn>
              );
            })}
          </div>


        </div>
      </section>
    </div>
  );
}
