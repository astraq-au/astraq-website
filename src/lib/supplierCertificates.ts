import type { SupplierLocale } from "../i18n/supplierCompany.js";
import { surveyCopy } from "../i18n/supplierSurvey.js";
import { choiceValue, countryLabel, otherLimits, validOther } from "./supplierRegions.js";
import type { SurveySlot } from "./supplierSurvey.js";

// Common designations, not a determination of equivalence or procurement eligibility.
// Leave edition years out so suppliers can record the standard printed on their certificate.
const localStandards: Partial<Record<string, { quality: string; environment?: string }>> = {
  AU: { quality: "AS/NZS ISO 9001", environment: "AS/NZS ISO 14001" },
  NZ: { quality: "AS/NZS ISO 9001", environment: "AS/NZS ISO 14001" },
  CN: { quality: "GB/T 19001", environment: "GB/T 24001" },
  DE: { quality: "DIN EN ISO 9001", environment: "DIN EN ISO 14001" },
  GB: { quality: "BS EN ISO 9001", environment: "BS EN ISO 14001" },
  IN: { quality: "IS/ISO 9001", environment: "IS/ISO 14001" },
  JP: { quality: "JIS Q 9001", environment: "JIS Q 14001" },
  US: { quality: "ASQ/ANSI/ISO 9001" },
};

type StandardSlot = Exclude<SurveySlot, "registration">;

export function certificateOptions(slot: StandardSlot, country: string) {
  const local = localStandards[country]?.[slot];
  const common = slot === "quality" ? ["IATF 16949", "ISO 9001"] : ["ISO 14001"];
  return local ? [local, ...common] : common;
}

export function validCertificate(slot: StandardSlot, country: string, name: string) {
  return certificateOptions(slot, country).includes(name) || validOther(name, otherLimits.certificate);
}

export function certificateLabel(slot: SurveySlot, country: string, locale: SupplierLocale, name?: string) {
  const copy = surveyCopy[locale];
  if (slot === "registration" && (country === "AU" || country === "CN")) {
    return copy.registrationProof[country];
  }
  const region = countryLabel(country, locale);
  const standard = name && choiceValue(name);
  return [copy.certificates[slot], standard || region].filter(Boolean).join(" · ");
}
