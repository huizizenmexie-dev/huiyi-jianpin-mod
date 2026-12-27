import { Link } from "wouter";
import { useLocationProperty } from "wouter/use-browser-location";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import ContactForm from "@/components/ContactForm";
import ResponsiveImage from "@/components/ResponsiveImage";
import { SITE_IMAGES } from "@/content/media";
import { CONTACT } from "@/content/site";
import { getQualityDocumentName } from "@/content/qualityDocuments";
import { useI18nContext, buildLocalizedPath } from "@/i18n";
import { getProductSummaryBySlug } from "@/lib/productDirectory";
import { usePageSEO } from "@/lib/usePageSEO";

function ContactDetail({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof MapPin;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="contact-detail">
      <dt>
        <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
        {title}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Contact() {
  const { t, locale } = useI18nContext();
  usePageSEO({ path: "/contact" });

  // Static routes have no query. Read product and document links after hydration.
  const pageUrl = useLocationProperty(
    () => window.location.href,
    () => ""
  );
  const params = pageUrl
    ? new URL(pageUrl).searchParams
    : new URLSearchParams();
  const product = getProductSummaryBySlug(params.get("product") || "", locale);
  const documentId = params.get("document") || "";
  const documentName = getQualityDocumentName(documentId, t);

  return (
    <div className="container contact-page">
      <div className="contact-toolbar">
        <nav className="breadcrumb" aria-label={t("common.contact")}>
          <Link href={buildLocalizedPath(locale, "/")}>{t("common.home")}</Link>
          <ChevronRight
            className="directional-arrow"
            size={14}
            aria-hidden="true"
          />
          <span aria-current="page">{t("common.contact")}</span>
        </nav>
        <a href="#contactDetails" className="text-link">
          <MessageCircle size={16} aria-hidden="true" />
          {t("common.contact_options")}
          <ArrowDown size={15} aria-hidden="true" />
        </a>
      </div>

      <div className="contact-layout">
        <header className="contact-intro">
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden="true" />
            {t("contact_page.hero_subtitle")}
          </p>
          <h1 className="display-heading">{t("contact_page.hero_title")}</h1>
          <p className="section-description">
            {t("contact_page.hero_description")}
          </p>
          <ResponsiveImage
            src={SITE_IMAGES.company}
            preset="editorial"
            sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) 40vw, (max-width: 1279px) 38vw, 456px"
            loading="eager"
            fetchPriority="high"
            alt={t("image_alt.workbench")}
            pictureClassName="contact-photo"
          />
        </header>

        <div className="contact-forms">
          <ContactForm
            id="quoteForm"
            pageUrl={pageUrl}
            params={params}
            source={product && { id: product.slug, name: product.name }}
          />
          <ContactForm
            id="inquiryForm"
            pageUrl={pageUrl}
            params={params}
            source={
              documentName ? { id: documentId, name: documentName } : undefined
            }
          />
        </div>

        <section
          className="contact-details"
          id="contactDetails"
          aria-label={t("common.contact_options")}
        >
          <dl>
            <ContactDetail icon={Mail} title={t("contact_page.email")}>
              <a href={`mailto:${CONTACT.email}`} dir="ltr">
                {CONTACT.email}
              </a>
            </ContactDetail>
            <ContactDetail
              icon={Phone}
              title={t("contact_page.whatsapp_wechat")}
            >
              <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} dir="ltr">
                {CONTACT.phone}
              </a>
              <a
                href={CONTACT.whatsapp}
                className="text-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("common.whatsapp")}
                <ArrowUpRight
                  size={15}
                  className="directional-arrow"
                  aria-hidden="true"
                />
              </a>
            </ContactDetail>
            <ContactDetail
              icon={Clock}
              title={t("contact_page.business_hours")}
            >
              {t("contact_page.business_hours_value")}
            </ContactDetail>
          </dl>
          <h2 className="display-heading">{t("contact_page.company_name")}</h2>
          <dl>
            <ContactDetail icon={MapPin} title={t("contact_page.headquarters")}>
              {t("contact_page.headquarters_address")}
            </ContactDetail>
            <ContactDetail icon={MapPin} title={t("contact_page.factory")}>
              {t("contact_page.factory_address")}
            </ContactDetail>
          </dl>
        </section>
      </div>
    </div>
  );
}
