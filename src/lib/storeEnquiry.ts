export const STORE_ENQUIRY_EMAIL = "contact@astraq.com.au";
export const STORE_ENQUIRY_FORM_ENDPOINT = `https://formsubmit.co/${STORE_ENQUIRY_EMAIL}`;
export const STORE_ENQUIRY_ENDPOINT = `https://formsubmit.co/ajax/${STORE_ENQUIRY_EMAIL}`;
export const STORE_ENQUIRY_PAGE_URL = "https://www.astraq.com.au/store";

const productNames: Record<string, string> = {
  "diesel-truck": "Diesel Truck",
  "electric-truck": "Electric Truck",
  "solar-energy": "Solar-Storage-Charging Station",
  "humanoid-robot": "ET-H Humanoid Robot",
  "intelligent-driving": "Intelligent Driving",
  other: "Other",
};

const languageNames: Record<string, string> = {
  en: "English",
  zh: "Chinese",
  es: "Spanish",
  ar: "Arabic",
  fr: "French",
  pt: "Portuguese",
  vi: "Vietnamese",
};

export class EnquirySubmissionError extends Error {
  constructor(public readonly code: "validation" | "delivery" | "timeout" | "activation" | "verification") {
    super(`Enquiry submission failed: ${code}`);
    this.name = "EnquirySubmissionError";
  }
}

type StoreEnquiryInput = {
  formData: FormData;
  language: string;
  pageUrl: string;
};

// The AJAX request and the browser's alternative form must send the same fields.
export function createStoreEnquiryPayload({
  formData,
  language,
  pageUrl,
}: StoreEnquiryInput): Record<string, string> {
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const name = text("name");
  const email = text("email");
  const company = text("company");
  const productCode = text("product");
  const product = Object.hasOwn(productNames, productCode) ? productNames[productCode] : undefined;
  const message = text("message");

  if (
    !name || name.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    company.length > 160 || !product || !message || message.length > 5000
  ) {
    throw new EnquirySubmissionError("validation");
  }

  return {
    name,
    email,
    company,
    product,
    message,
    language: Object.hasOwn(languageNames, language) ? languageNames[language] : "English",
    _subject: `ASTRAQ | ${email} | ${name} | ${product}`.replace(/[\u0000-\u001f\u007f]+/g, " "),
    _replyto: email,
    _template: "table",
    _url: pageUrl,
    _honey: text("_honey"),
  };
}

export async function sendStoreEnquiry(input: StoreEnquiryInput, sendRequest: typeof fetch = fetch): Promise<void> {
  const payload = createStoreEnquiryPayload(input);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await sendRequest(STORE_ENQUIRY_ENDPOINT, {
      method: "POST",
      credentials: "omit",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new EnquirySubmissionError("delivery");
    const result: unknown = await response.json();
    // FormSubmit can return HTTP 200 when the mailbox still needs activation.
    // Never clear the customer's message for an activation or CAPTCHA response.
    const providerMessage = result !== null && typeof result === "object" &&
      "message" in result && typeof result.message === "string" ? result.message : "";
    if (/activat|confirm.{0,30}(?:email|form)/i.test(providerMessage)) {
      throw new EnquirySubmissionError("activation");
    }
    if (/captcha|verification|verify.{0,30}(?:human|robot)/i.test(providerMessage)) {
      throw new EnquirySubmissionError("verification");
    }
    const accepted = result !== null && typeof result === "object" &&
      "success" in result && (result.success === true || result.success === "true");
    if (!accepted) throw new EnquirySubmissionError("delivery");
  } catch (error) {
    if (controller.signal.aborted) throw new EnquirySubmissionError("timeout");
    if (error instanceof EnquirySubmissionError) throw error;
    throw new EnquirySubmissionError("delivery");
  } finally {
    clearTimeout(timeout);
  }
}
