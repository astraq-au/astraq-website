import {
  STORE_ENQUIRY_ENDPOINT, storeErrors, type StoreError, type StorePreview, type StoreRequest,
} from "./storeEnquiry";

export const storeTrial = import.meta.env.DEV && import.meta.env.MODE === "alliance-trial";

export async function postStore(
  data: StoreRequest,
  preview?: (value: StorePreview) => void,
): Promise<StoreError | null> {
  try {
    const response = await fetch(STORE_ENQUIRY_ENDPOINT, {
      method: "POST",
      mode: "same-origin",
      redirect: "error",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(data.action === "code" ? 55_000 : 100_000),
    });
    const result = await response.json();
    if (response.ok && result?.success === true) {
      if (storeTrial && result.trial) preview?.(result.trial);
      return null;
    }
    return storeErrors.includes(result?.error) ? result.error : "delivery";
  } catch {
    return "delivery";
  }
}
