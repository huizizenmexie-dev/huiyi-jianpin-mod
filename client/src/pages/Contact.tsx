import { SITE_IMAGES } from "@/content/media";
import ResponsiveImage from "@/components/ResponsiveImage";
/*
 * DESIGN: Agricultural Documentary - Cinematic Storytelling
 * Contact page: Contact details plus Web3Forms quote and inquiry forms
 */
import { type FormEvent, useState } from "react";
import { Link } from "wouter";
import { useLocationProperty } from "wouter/use-browser-location";
import { ArrowRight, ChevronRight, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import {
  formDataToWeb3FormsPayload,
  isValidEmail,
  QUOTE_REQUIRED_FIELDS,
  submitWeb3FormsPayload,
  validateQuoteRequest,
  validateRequiredFields,
  WEB3FORMS_ACCESS_KEY,
  WEBSITE_FROM_NAME,
  type Web3FormsStatus,
} from "@/lib/web3Forms";
import { usePageSEO } from "@/lib/usePageSEO";
import { useI18nContext, buildLocalizedPath } from "@/i18n";
import { CONTACT, SITE_BRAND_STATEMENT } from "@/content/site";
import { getQualityDocumentName } from "@/content/qualityDocuments";
import { getProductDirectory, getProductSummaryBySlug } from "@/lib/productDirectory";
import { productDocuments, productRequests, useProductWhatsAppLink } from "@/lib/quoteRequestLink";

const SPLIT_IMG = SITE_IMAGES.company;
const WEB3FORMS_ACTION = "https://api.web3forms.com/submit";

const inputClass =
  "w-full min-h-12 rounded-md border border-[#788677] bg-white px-4 py-3 text-base text-deep-brown shadow-sm transition-colors placeholder:text-medium-gray focus:border-earth-green focus:ring-2 focus:ring-earth-green/20 user-invalid:border-destructive disabled:opacity-60";
const labelClass = "text-sm font-heading font-semibold text-deep-brown";
const statusBaseClass = "form-status min-h-5 text-sm font-medium transition-colors";

type ContactFormId = "quoteForm" | "inquiryForm";

function useEditableSuggestion(id: string, suggestion: string) {
  const [edit, setEdit] = useState<{ id: string; value: string } | null>(null);
  return {
    value: edit?.id === id ? edit.value : suggestion,
    change: (value: string) => setEdit({ id, value }),
    reset: () => setEdit(null),
  };
}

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
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-earth-green" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium text-deep-brown">{title}</p>
        <p className="text-sm text-medium-gray">{children}</p>
      </div>
    </div>
  );
}

interface HiddenWeb3FieldsProps {
  formType: string;
  subject: string;
  locale: string;
  pageUrl: string;
  params: URLSearchParams;
}

function HiddenWeb3Fields({ formType, subject, locale, pageUrl, params }: HiddenWeb3FieldsProps) {
  return (
    <>
      <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
      <input type="hidden" name="from_name" value={WEBSITE_FROM_NAME} />
      <input type="hidden" name="formType" value={formType} />
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="page_url" value={pageUrl} />
      <input type="hidden" name="referrer" value={pageUrl ? document.referrer : ""} />
      {["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].map(field => (
        <input key={field} type="hidden" name={field} value={params.get(field) || ""} />
      ))}
      <input type="checkbox" name="botcheck" className="hidden" style={{ display: "none" }} tabIndex={-1} />
    </>
  );
}

export default function Contact() {
  const whatsappLink = useProductWhatsAppLink();
  const { t, locale } = useI18nContext();
  const [submittingForm, setSubmittingForm] = useState<ContactFormId | null>(null);
  const [statuses, setStatuses] = useState<Record<ContactFormId, Web3FormsStatus>>({
    quoteForm: { type: "idle", message: "" },
    inquiryForm: { type: "idle", message: "" },
  });
  const [inquiryName, setInquiryName] = useState("");
  // Static routes have no request query. Wouter updates this snapshot on
  // history navigation, language changes and in-page fragment changes alike.
  const pageUrl = useLocationProperty(() => window.location.href, () => "");
  const params = pageUrl ? new URL(pageUrl).searchParams : new URLSearchParams();
  const tracking = { locale, pageUrl, params };
  const sourceProduct = getProductSummaryBySlug(params.get("product") || "", locale);
  const product = useEditableSuggestion(sourceProduct?.slug || "", sourceProduct?.name || "");
  const documentId = params.get("document") || "";
  const documentName = getQualityDocumentName(documentId, t);
  const request = sourceProduct && productRequests(t("contact_page.sample_item"))
    .find(([id]) => id === params.get("request"));
  const requestId = request ? `${sourceProduct?.slug}/${request[0]}` : documentId;
  const requestSubject = request && sourceProduct
    ? `${request[1]} — ${sourceProduct.name}`
    : documentName || "";
  const requestMessage = request && sourceProduct
    ? t("contact_page.request_template")
        .replace("{product}", sourceProduct.name)
        .replace("{request}", request[1])
    : "";
  const subject = useEditableSuggestion(requestId, requestSubject);
  const message = useEditableSuggestion(requestId, requestMessage);

  usePageSEO({ path: "/contact" });

  const clearStatus = (formId: ContactFormId) => {
    if (statuses[formId].type !== "idle") {
      setStatuses(current => ({ ...current, [formId]: { type: "idle", message: "" } }));
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
    formId: ContactFormId,
    requiredFields: string[]
  ) => {
    event.preventDefault();
    if (submittingForm) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = formDataToWeb3FormsPayload(formData);
    const validation =
      formId === "quoteForm"
        ? validateQuoteRequest(payload)
        : { valid: !formData.has("botcheck") && validateRequiredFields(payload, requiredFields) };

    if (!validation.valid) {
      setStatuses((current) => ({
        ...current,
        [formId]: { type: "error", message: "contact_page.form.error_required" },
      }));
      // Native validation already checked required fields and the email type.
      // Point out whitespace-only values and addresses missing a domain suffix.
      for (const name of requiredFields) {
        const field = form.elements.namedItem(name);
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) continue;
        if (!field.value.trim() || (name === "email" && !isValidEmail(field.value))) {
          field.setCustomValidity(t("contact_page.form.error_required"));
          field.reportValidity();
          field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
          break;
        }
      }
      return;
    }

    setSubmittingForm(formId);
    setStatuses((current) => ({ ...current, [formId]: { type: "idle", message: "" } }));

    try {
      await submitWeb3FormsPayload(payload);
      form.reset();
      if (formId === "quoteForm") {
        product.reset();
      } else {
        setInquiryName("");
        subject.reset();
        message.reset();
      }
      setStatuses((current) => ({
        ...current,
        [formId]: { type: "success", message: "contact_page.form.success" },
      }));
    } catch {
      setStatuses((current) => ({
        ...current,
        [formId]: { type: "error", message: "contact_page.form.error" },
      }));
    } finally {
      setSubmittingForm(null);
    }
  };

  const statusClass = (status: Web3FormsStatus) =>
    `${statusBaseClass} ${status.type === "success" ? "text-earth-green" : ""} ${
      status.type === "error" ? "text-destructive" : ""
    }`;

  const feedback = (status: Web3FormsStatus) => (
    <p className={statusClass(status)} role="status" aria-atomic="true">
      {status.message && t(status.message)}
      {status.message === "contact_page.form.error" && (
        <span className="block">
          {t("contact_page.retained")}{" "}
          <a className="underline" dir="ltr" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </span>
      )}
    </p>
  );

  const emailInquirySubject = `New Email Inquiry from ${inquiryName.trim() || "Website Visitor"}`;

  return (
    <div>
      <section className="bg-warm-ivory pb-6 pt-24">
        <div className="container">
          <nav className="mb-2 flex items-center gap-2 text-sm text-medium-gray">
            <Link href={buildLocalizedPath(locale, "/")} className="transition-colors hover:text-earth-green">
              {t("common.home", "Home")}
            </Link>
            <ChevronRight className="directional-arrow h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-deep-brown">{t("common.contact", "Contact")}</span>
          </nav>
        </div>
      </section>

      <section className="bg-warm-ivory pb-20 lg:pb-28">
        <div className="container">
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl shadow-lg lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative min-w-0 bg-deep-brown">
              <ResponsiveImage
                src={SPLIT_IMG}
                preset="editorial"
                sizes="(max-width: 1023px) 92vw, 560px"
                pictureClassName="absolute inset-0"
                loading="eager"
                fetchPriority="high"
                alt={t("image_alt.workbench", "Illustrative arrangement of liquid, powder and granular ingredient samples")}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/25" />
              <div className="relative p-6 lg:p-10">
                <p className="mb-2 text-sm font-heading font-medium text-white/80">
                  {t("contact_page.hero_subtitle", "From Heilongjiang Black Soil")}
                </p>
                <h1 className="mb-4 font-heading text-3xl font-bold text-white lg:text-4xl">
                  {t("contact_page.hero_title", "Get in Touch")}
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-white/85">
                  {t("contact_page.hero_description", "Tell us your application problem, target specification, documentation needs, sample request, quantity range and destination details. Our team will route the discussion to the right product system.")}
                </p>
                <div className="contact-shortcuts">
                  <a href="#quoteForm">{t("common.get_a_quote", "Get a Quote")}</a>
                  <a href="#inquiryForm">{t("contact_page.email_inquiry", "Email Inquiry")}</a>
                </div>
                <div className="mt-6 space-y-4 rounded-xl border border-white/15 bg-white/90 p-5 backdrop-blur-sm">
                  <h2 className="font-heading text-lg font-semibold text-deep-brown">
                    {t("contact_page.company_name", "Harbin Huiyi Jianpin Import & Export Trade Co., Ltd.")}
                  </h2>
                  <p className="text-sm leading-relaxed text-medium-gray">
                    {t("homepage.brand_statement", SITE_BRAND_STATEMENT)}
                  </p>
                  <div className="space-y-3">
                    <ContactDetail icon={MapPin} title={t("contact_page.headquarters", "Headquarters")}>
                      {t("contact_page.headquarters_address", "Harbin, Heilongjiang Province, China")}
                    </ContactDetail>
                    <ContactDetail icon={MapPin} title={t("contact_page.factory", "Factory")}>
                      {t("contact_page.factory_address", "Liaocheng, Shandong Province, China")}
                    </ContactDetail>
                    <ContactDetail icon={Phone} title={t("contact_page.whatsapp_wechat", "WhatsApp / WeChat")}>
                      <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} dir="ltr">{CONTACT.phone}</a>
                    </ContactDetail>
                    <ContactDetail icon={Mail} title={t("contact_page.email", "Email")}>
                      <a href={`mailto:${CONTACT.email}`} dir="ltr">{CONTACT.email}</a>
                    </ContactDetail>
                    <ContactDetail icon={Clock} title={t("contact_page.business_hours", "Business Hours")}>
                      {t("contact_page.business_hours_value", "Monday - Friday, 9:00 AM - 6:00 PM (GMT+8)")}
                    </ContactDetail>
                  </div>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-earth-green px-4 py-2.5 text-sm font-medium text-earth-green transition-colors hover:bg-earth-green hover:text-white"
                  >
                    <Phone className="h-4 w-4" />
                    {t("common.whatsapp", "WhatsApp")}
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-6 bg-white p-5 sm:p-8 lg:p-10">
              <form
                id="quoteForm"
                aria-labelledby="quote-heading"
                aria-busy={submittingForm === "quoteForm"}
                onInput={() => clearStatus("quoteForm")}
                action={WEB3FORMS_ACTION}
                method="POST"
                onSubmit={(event) => handleSubmit(event, "quoteForm", [...QUOTE_REQUIRED_FIELDS])}
                className="rounded-xl border border-border bg-warm-ivory p-5 shadow-sm sm:p-6"
              >
                <HiddenWeb3Fields formType="Get a Quote" subject="New Quote Request from Lecprima Website" {...tracking} />
                {sourceProduct && <input type="hidden" name="source_product_slug" value={sourceProduct.slug} />}

                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm font-heading font-semibold uppercase tracking-widest text-harvest-gold">
                      {t("contact_page.quote_request_label", "Quote Request")}
                    </p>
                    <h2 id="quote-heading" className="font-heading text-2xl font-bold text-deep-brown">{t("contact_page.get_a_quote", "Get a Quote")}</h2>
                  </div>
                  <ArrowRight className="directional-arrow mt-2 h-5 w-5 text-earth-green" aria-hidden="true" />
                </div>

                <fieldset disabled={submittingForm === "quoteForm"} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.company", "Company Name")} *</span>
                    <input className={inputClass} name="company" required autoComplete="organization" />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.name", "Contact Name")} *</span>
                    <input className={inputClass} name="name" required autoComplete="name" />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.email", "Business Email")} *</span>
                    <input className={inputClass} name="email" type="email" required autoComplete="email" />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.phone", "Phone / WhatsApp")}</span>
                    <input className={inputClass} name="phoneOrWhatsapp" type="tel" autoComplete="tel" />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.country", "Country / Region")} *</span>
                    <input className={inputClass} name="country" required autoComplete="country-name" />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.product", "Interested Product")} *</span>
                    <input className={inputClass} name="product" list="product-options" required value={product.value} onChange={event => product.change(event.target.value)} placeholder={t("contact_page.form.product_placeholder", "Soy lecithin, PC, PS...")} />
                    <datalist id="product-options">
                      {getProductDirectory(locale).map(item => <option key={item.slug} value={item.name} />)}
                    </datalist>
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.application", "Application / Industry")} *</span>
                    <input className={inputClass} name="application" required placeholder={t("contact_page.form.application_placeholder", "Food, Pharma, Cosmetics...")} />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.monthly_quantity", "Estimated Monthly Quantity")} *</span>
                    <input className={inputClass} name="monthlyQuantity" required placeholder={t("contact_page.form.monthly_quantity_placeholder", "100 kg, 1 ton, 10 tons...")} />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.port", "Destination Port / Incoterm")}</span>
                    <input className={inputClass} name="destinationPort" placeholder={t("contact_page.form.port_placeholder", "FOB, CIF, Shanghai Port...")} />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.sample", "Sample Request")}</span>
                    <select className={inputClass} name="sampleRequest">
                      <option value="">{t("contact_page.form.sample_select", "Select...")}</option>
                      <option value="yes">{t("contact_page.form.sample_yes", "Yes, I need samples")}</option>
                      <option value="no">{t("contact_page.form.sample_no", "No, not now")}</option>
                    </select>
                  </label>
                  <fieldset className="min-w-0 sm:col-span-2">
                    <legend className={labelClass}>{t("contact_page.documents")}</legend>
                    <div className="request-choices mt-2">
                      {Object.values(productDocuments).map(item => (
                        <label key={item}>
                          <input type="checkbox" name="documents" value={item} />
                          <bdi>{item}</bdi>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="space-y-2 sm:col-span-2">
                    <span className={labelClass}>{t("contact_page.form.requirements", "Message")}</span>
                    <textarea
                      className={`${inputClass} min-h-32 resize-y`}
                      name="message"
                      placeholder={t("contact_page.form.requirements_placeholder", "Tell us more about your requirements...")}
                    />
                  </label>
                </fieldset>

                <div className="form-footer">
                  {feedback(statuses.quoteForm)}
                  <button
                    type="submit"
                    disabled={!!submittingForm}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-earth-green px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-earth-green-dark disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submittingForm === "quoteForm"
                      ? t("contact_page.form.sending", "Sending...")
                      : statuses.quoteForm.message === "contact_page.form.error"
                        ? t("contact_page.retry")
                        : t("contact_page.form.submit_quote", "Submit Quote Request")}
                  </button>
                </div>
              </form>

              <form
                id="inquiryForm"
                aria-labelledby="inquiry-heading"
                aria-busy={submittingForm === "inquiryForm"}
                onInput={() => clearStatus("inquiryForm")}
                action={WEB3FORMS_ACTION}
                method="POST"
                onSubmit={(event) => handleSubmit(event, "inquiryForm", ["name", "email", "message"])}
                className="rounded-xl border border-earth-green/20 bg-soft-green p-5 shadow-sm sm:p-6"
              >
                <HiddenWeb3Fields formType="Email Inquiry" subject={emailInquirySubject} {...tracking} />
                {documentName && !request && <input type="hidden" name="source_document_id" value={documentId} />}
                {request && sourceProduct && (
                  <>
                    <input type="hidden" name="source_product_slug" value={sourceProduct.slug} />
                    <input type="hidden" name="source_request" value={request[0]} />
                  </>
                )}
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm font-heading font-semibold uppercase tracking-widest text-earth-green">
                      {t("contact_page.direct_message_label", "Direct Message")}
                    </p>
                    <h2 id="inquiry-heading" className="font-heading text-2xl font-bold text-deep-brown">{t("contact_page.email_inquiry", "Email Inquiry")}</h2>
                  </div>
                  <Send className="mt-2 h-5 w-5 text-earth-green" />
                </div>

                <fieldset disabled={submittingForm === "inquiryForm"} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.name", "Name")} *</span>
                    <input
                      className={inputClass}
                      name="name"
                      required
                      autoComplete="name"
                      onChange={(event) => setInquiryName(event.target.value)}
                    />
                  </label>
                  <label className="space-y-2">
                    <span className={labelClass}>{t("contact_page.form.email", "Email")} *</span>
                    <input className={inputClass} name="email" type="email" required autoComplete="email" />
                  </label>
                  <label className="space-y-2 sm:col-span-2">
                    <span className={labelClass}>{t("contact_page.form.subject", "Subject")}</span>
                    <input className={inputClass} name="inquirySubject" value={subject.value} onChange={event => subject.change(event.target.value)} placeholder={t("contact_page.form.subject_placeholder", "Product question, sample request, documentation...")} />
                  </label>
                  <label className="space-y-2 sm:col-span-2">
                    <span className={labelClass}>{t("contact_page.form.message", "Message")} *</span>
                    <textarea
                      className={`${inputClass} min-h-28 resize-y`}
                      name="message"
                      value={message.value}
                      onChange={event => message.change(event.target.value)}
                      required
                      placeholder={t("contact_page.form.message_placeholder", "How can we help?")}
                    />
                  </label>
                </fieldset>

                <div className="form-footer">
                  {feedback(statuses.inquiryForm)}
                  <button
                    type="submit"
                    disabled={!!submittingForm}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-earth-green bg-white px-5 py-3 text-sm font-semibold text-earth-green transition-colors hover:bg-earth-green hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submittingForm === "inquiryForm"
                      ? t("contact_page.form.sending", "Sending...")
                      : statuses.inquiryForm.message === "contact_page.form.error"
                        ? t("contact_page.retry")
                        : t("contact_page.form.send_inquiry", "Send Inquiry")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
