export const STORE_ENQUIRY_EMAIL = "contact@astraq.com.au";
export const STORE_ENQUIRY_ENDPOINT = "/api/store";
export const STORE_ENQUIRY_PAGE_URL = "https://www.astraq.com.au/store";
export const MAX_STORE_REQUEST_BYTES = 40_000;

export const productNames = {
  "diesel-truck": "Diesel Truck",
  "electric-truck": "Electric Truck",
  "solar-energy": "Solar-Storage-Charging Station",
  "humanoid-robot": "ET-H Humanoid Robot",
  "intelligent-driving": "Intelligent Driving",
  other: "Other",
} as const;

export const storeErrors = ["validation", "invalidCode", "rateLimit", "unavailable", "delivery"] as const;
export type StoreError = (typeof storeErrors)[number];

export type StoreRequest = { email: string; _honey?: string } & (
  | { action: "code" }
  | {
      action: "enquire";
      code: string;
      name: string;
      company: string;
      product: string;
      message: string;
      language: string;
    }
);
export type StorePreview = { code: string } | { to: string; text: string };
