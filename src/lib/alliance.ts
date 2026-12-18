export const ALLIANCE_EMAIL = "info@astraq.com.au";
export const ALLIANCE_API = "/api/alliance";
export const RESEND_SECONDS = 60;

// One field accepts an 11-digit ABN or a 9-digit ACN, with optional spaces.
export const BUSINESS_NUMBER_PATTERN = " *(?:(?:[0-9] *){11}|(?:[0-9] *){9})";
export const BUSINESS_NUMBER_MAX_LENGTH = 24;

export const states = {
  NSW: ["New South Wales", "新南威尔士州（新州）"],
  VIC: ["Victoria", "维多利亚州（维州）"],
  QLD: ["Queensland", "昆士兰州"],
  SA: ["South Australia", "南澳大利亚州"],
  WA: ["Western Australia", "西澳大利亚州"],
  TAS: ["Tasmania", "塔斯马尼亚州"],
  ACT: ["Australian Capital Territory", "澳大利亚首都领地"],
  NT: ["Northern Territory", "北领地"],
} as const;

export const documentSlots = ["registration", "qualification", "repairLicence", "insurance", "licence"] as const;
export const photoSlots = ["frontage", "site", "workshop"] as const;
// Browser and server use this same order when packing and reading upload parts.
export const fileSlots = [...documentSlots, ...photoSlots] as const;
export type FileSlot = (typeof fileSlots)[number];
export const MAX_FILE_BYTES = 10_000_000;
export const MAX_TOTAL_BYTES = 20_000_000;
// Each upload request stays below Vercel's default request limit, including headers.
export const UPLOAD_PART_BYTES = 4_000_000;
export const MAX_REQUEST_BYTES = MAX_TOTAL_BYTES + 100_000;
export const errorCodes = [
  "validation", "file", "fileSize", "totalSize", "upload", "invalidCode", "rateLimit", "unavailable", "delivery",
] as const;
export type AllianceError = (typeof errorCodes)[number];
