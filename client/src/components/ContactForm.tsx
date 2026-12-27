import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown } from "lucide-react";
import { useI18nContext } from "@/i18n";
import {
  formDataToWeb3FormsPayload,
  getEmailInquirySubject,
  INQUIRY_REQUIRED_FIELDS,
  isValidEmail,
  QUOTE_REQUIRED_FIELDS,
  submitWeb3FormsPayload,
  validateInquiryRequest,
  validateQuoteRequest,
  WEB3FORMS_ACCESS_KEY,
  WEB3FORMS_ENDPOINT,
  WEBSITE_FROM_NAME,
} from "@/lib/web3Forms";

type Field = {
  name: string;
  label: string;
  autoComplete?: string;
  type?: "email" | "tel" | "textarea" | "select";
  placeholder?: string;
  fullWidth?: boolean;
};

const nameField: Field = { name: "name", label: "name", autoComplete: "name" };
const emailField: Field = {
  name: "email",
  label: "email",
  type: "email",
  autoComplete: "email",
};
const quoteFields: Field[] = [
  { name: "company", label: "company", autoComplete: "organization" },
  nameField,
  emailField,
  { name: "phoneOrWhatsapp", label: "phone", type: "tel", autoComplete: "tel" },
  { name: "country", label: "country", autoComplete: "country-name" },
  { name: "product", label: "product", placeholder: "product_placeholder" },
  {
    name: "application",
    label: "application",
    placeholder: "application_placeholder",
  },
  {
    name: "monthlyQuantity",
    label: "monthly_quantity",
    placeholder: "monthly_quantity_placeholder",
  },
  { name: "destinationPort", label: "port", placeholder: "port_placeholder" },
  { name: "sampleRequest", label: "sample", type: "select" },
  {
    name: "message",
    label: "requirements",
    type: "textarea",
    placeholder: "requirements_placeholder",
    fullWidth: true,
  },
];
const inquiryFields: Field[] = [
  nameField,
  emailField,
  {
    name: "inquirySubject",
    label: "subject",
    placeholder: "subject_placeholder",
    fullWidth: true,
  },
  {
    name: "message",
    label: "message",
    type: "textarea",
    placeholder: "message_placeholder",
    fullWidth: true,
  },
];

type ContactFormProps = {
  id: "quoteForm" | "inquiryForm";
  pageUrl: string;
  params: URLSearchParams;
  source?: { id: string; name: string };
};

export default function ContactForm({
  id,
  pageUrl,
  params,
  source,
}: ContactFormProps) {
  const { t, locale } = useI18nContext();
  const isQuote = id === "quoteForm";
  const fields = isQuote ? quoteFields : inquiryFields;
  const required: readonly string[] = isQuote
    ? QUOTE_REQUIRED_FIELDS
    : INQUIRY_REQUIRED_FIELDS;
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errors, setErrors] = useState<string[]>([]);
  const [inquiryName, setInquiryName] = useState("");
  const [edit, setEdit] = useState<{ sourceId?: string; value: string }>();
  const suggestedField = isQuote ? "product" : "inquirySubject";
  const suggestion =
    edit && edit.sourceId === source?.id ? edit.value : (source?.name ?? "");
  const sending = status === "sending";
  const quoteTitle = t("contact_page.get_a_quote", "Get a Quote");
  const inquiryTitle = t("contact_page.email_inquiry", "Email Inquiry");
  const JumpIcon = isQuote ? ArrowDown : ArrowUp;
  const text = (key: string) => t("contact_page.form." + key);

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.currentTarget;
    if (name === suggestedField) setEdit({ sourceId: source?.id, value });
    if (!isQuote && name === "name") setInquiryName(value);
    if (!sending) setStatus("idle");
    if (
      errors.includes(name) &&
      value.trim() &&
      (name !== "email" || isValidEmail(value))
    ) {
      setErrors(current => current.filter(key => key !== name));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const payload = formDataToWeb3FormsPayload(new FormData(form));
    const result = isQuote
      ? validateQuoteRequest(payload)
      : validateInquiryRequest(payload);
    setErrors(result.errors);
    if (!result.valid) {
      setStatus(result.errors.includes("botcheck") ? "error" : "idle");
      // Wait until the error descriptions are attached before moving focus.
      requestAnimationFrame(() => {
        const invalid = form.querySelector<HTMLElement>(
          '[aria-invalid="true"]'
        );
        invalid?.focus({ preventScroll: true });
        invalid?.scrollIntoView({ block: "center", behavior: "instant" });
      });
      return;
    }

    setStatus("sending");
    try {
      await submitWeb3FormsPayload(payload);
      form.reset();
      setInquiryName("");
      setEdit(undefined);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      id={id}
      aria-labelledby={id + "-title"}
      className="contact-form"
      action={WEB3FORMS_ENDPOINT}
      method="POST"
      autoComplete="off"
      noValidate={Boolean(pageUrl)}
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
      <input type="hidden" name="from_name" value={WEBSITE_FROM_NAME} />
      <input
        type="hidden"
        name="formType"
        value={isQuote ? "Get a Quote" : "Email Inquiry"}
      />
      <input
        type="hidden"
        name="subject"
        value={
          isQuote
            ? "New Quote Request from Lecprima Website"
            : getEmailInquirySubject(inquiryName)
        }
      />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="page_url" value={pageUrl} />
      <input
        type="hidden"
        name="referrer"
        value={pageUrl ? document.referrer : ""}
      />
      {[
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_content",
        "utm_term",
      ].map(field => (
        <input
          key={field}
          type="hidden"
          name={field}
          value={params.get(field) || ""}
        />
      ))}
      {source && (
        <input
          type="hidden"
          name={isQuote ? "source_product_slug" : "source_document_id"}
          value={source.id}
        />
      )}
      <input
        type="checkbox"
        name="botcheck"
        hidden
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="contact-form-heading">
        <h2 className="display-heading" id={id + "-title"}>
          {isQuote ? quoteTitle : inquiryTitle}
        </h2>
        <a className="text-link" href={isQuote ? "#inquiryForm" : "#quoteForm"}>
          {isQuote ? inquiryTitle : quoteTitle}
          <JumpIcon size={16} aria-hidden="true" />
        </a>
      </div>
      <fieldset className="contact-fields" disabled={sending}>
        {fields.map(
          ({ name, type, autoComplete, label, placeholder, fullWidth }) => {
            const fieldId = id + "-" + name;
            const invalid = errors.includes(name);
            // Only identity fields should reuse browser data from past requests.
            const control = {
              id: fieldId,
              name,
              required: required.includes(name),
              onChange: handleChange,
              autoComplete: autoComplete ?? "off",
              "aria-invalid": invalid || undefined,
              "aria-describedby": invalid ? fieldId + "-error" : undefined,
            };
            const hint = placeholder ? text(placeholder) : undefined;
            return (
              <div
                key={name}
                className={
                  fullWidth
                    ? "contact-field contact-field-wide"
                    : "contact-field"
                }
              >
                <label htmlFor={fieldId}>
                  {text(label)}
                  {control.required && <span aria-hidden="true">&nbsp;*</span>}
                </label>
                {type === "textarea" ? (
                  <textarea {...control} rows={4} placeholder={hint} />
                ) : type === "select" ? (
                  <div className="contact-select">
                    <select {...control}>
                      <option value="">{text("sample_select")}</option>
                      <option value="yes">{text("sample_yes")}</option>
                      <option value="no">{text("sample_no")}</option>
                    </select>
                    <ChevronDown size={17} aria-hidden="true" />
                  </div>
                ) : (
                  <input
                    {...control}
                    type={type ?? "text"}
                    dir={type === "email" || type === "tel" ? "ltr" : undefined}
                    placeholder={hint}
                    value={name === suggestedField ? suggestion : undefined}
                  />
                )}
                {invalid && (
                  <p className="contact-field-error" id={fieldId + "-error"}>
                    {text(
                      name === "email" ? "invalid_email" : "field_required"
                    )}
                  </p>
                )}
              </div>
            );
          }
        )}
      </fieldset>
      <div className="contact-form-footer">
        <p className="form-status" role="status" data-status={status}>
          {(status === "success" || status === "error") && text(status)}
        </p>
        <button
          type="submit"
          disabled={sending}
          className={isQuote ? "button-primary" : "button-secondary"}
        >
          {text(
            sending ? "sending" : isQuote ? "submit_quote" : "send_inquiry"
          )}
          <ArrowRight
            className="directional-arrow"
            size={17}
            aria-hidden="true"
          />
        </button>
      </div>
    </form>
  );
}
