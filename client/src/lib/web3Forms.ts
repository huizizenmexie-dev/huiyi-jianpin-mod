export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
export const WEB3FORMS_ACCESS_KEY = "6e721c0e-322e-43c8-8dc7-723514cb3f2b";
export const WEBSITE_FROM_NAME = "Lecprima Website Inquiry";

export const QUOTE_REQUIRED_FIELDS = [
  "company",
  "name",
  "email",
  "country",
  "product",
  "application",
  "monthlyQuantity",
] as const;

export const INQUIRY_REQUIRED_FIELDS = ["name", "email", "message"] as const;

export const QUOTE_TRACKING_FIELDS = [
  "locale",
  "page_url",
  "referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "product",
  "application",
  "destinationPort",
  "sampleRequest",
  "monthlyQuantity",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Web3FormsSubmitResult = {
  success?: boolean;
  message?: string;
};

type ContactValidationResult = {
  valid: boolean;
  errors: string[];
  payload: Record<string, FormDataEntryValue>;
};

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(email.trim());
}

function isPresent(value: FormDataEntryValue | undefined) {
  return typeof value === "string" && value.trim().length > 0;
}

function invalidFields(
  values: Record<string, FormDataEntryValue>,
  requiredFields: readonly string[]
) {
  const errors = new Set(requiredFields.filter(field => !isPresent(values[field])));
  if (typeof values.email !== "string" || !isValidEmail(values.email)) {
    errors.add("email");
  }
  return Array.from(errors);
}

export function validateRequiredFields(
  values: Record<string, FormDataEntryValue>,
  requiredFields: readonly string[]
) {
  return invalidFields(values, requiredFields).length === 0;
}

function validateRequest(
  values: Record<string, FormDataEntryValue>,
  requiredFields: readonly string[]
): ContactValidationResult {
  const errors = invalidFields(values, requiredFields);
  if (isPresent(values.botcheck)) {
    errors.push("botcheck");
  }

  return {
    valid: errors.length === 0,
    errors,
    payload: values,
  };
}

export function validateQuoteRequest(values: Record<string, FormDataEntryValue>) {
  return validateRequest(values, QUOTE_REQUIRED_FIELDS);
}

export function validateInquiryRequest(values: Record<string, FormDataEntryValue>) {
  return validateRequest(values, INQUIRY_REQUIRED_FIELDS);
}

export function getEmailInquirySubject(name: FormDataEntryValue | undefined) {
  const normalizedName = typeof name === "string" && name.trim() ? name.trim() : "Website Visitor";
  return `New Email Inquiry from ${normalizedName}`;
}

export function formDataToWeb3FormsPayload(formData: FormData) {
  const payload = Object.fromEntries(formData.entries()) as Record<string, FormDataEntryValue>;

  if (payload.formType === "Email Inquiry") {
    payload.subject = getEmailInquirySubject(payload.name);
  }

  return payload;
}

export async function submitWeb3FormsPayload(payload: Record<string, FormDataEntryValue>) {
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = (await response.json()) as Web3FormsSubmitResult;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Submit failed");
  }

  return result;
}
