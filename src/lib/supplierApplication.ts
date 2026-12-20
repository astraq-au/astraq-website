import { BUSINESS_NUMBER_PATTERN } from "./alliance.js";
import { categoriesFor, categoryLeaves, validSelections, type SupplierType, type VehicleModel } from "./supplierCategories.js";
import { countryLabel, currencyLabel, validRegionChoice } from "./supplierRegions.js";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany.js";

export type CompanyDetails = {
  country: string;
  currency: string;
  company: string;
  registration: string;
  type: SupplierType;
  models: VehicleModel[];
  categories: string[];
  products: string;
  name: string;
  phone: string;
  email: string;
};

export const emptyCompany: CompanyDetails = {
  country: "AU", currency: "AUD", company: "", registration: "",
  type: "parts", models: [], categories: [], products: "",
  name: "", phone: "", email: "",
};

export function changeSupplyScope(details: CompanyDetails, type: SupplierType, models: VehicleModel[]) {
  const categories = validSelections(details.categories, categoriesFor(type, models));
  return { ...details, type, models, categories };
}

export function companyDisplayValues(details: CompanyDetails, locale: SupplierLocale) {
  const copy = companyCopy[locale];
  const selected = new Set(details.categories);
  return {
    ...details,
    type: copy.types[details.type],
    country: countryLabel(details.country, locale),
    currency: currencyLabel(details.currency, locale),
    models: details.models.map(id => copy.models[id]).join(" / "),
    categories: categoryLeaves(categoriesFor(details.type, details.models))
      .filter(item => selected.has(item.id)).map(item => item.path[locale]).join("\n"),
  };
}

const australianNumber = new RegExp("^" + BUSINESS_NUMBER_PATTERN + "$");

export function companyErrors(details: CompanyDetails, locale: SupplierLocale) {
  const copy = companyCopy[locale];
  const errors: Partial<Record<keyof CompanyDetails, string>> = {};
  for (const key of ["country", "currency"] as const) {
    if (!validRegionChoice(key, details[key])) errors[key] = copy.missing;
  }
  for (const key of ["company", "registration", "name", "phone", "email"] as const) {
    if (!details[key].trim()) errors[key] = copy.missing;
  }
  const number = details.registration.trim();
  if (number && details.country === "AU" && !australianNumber.test(number)) {
    errors.registration = copy.registration.AU[1];
  }
  if (number && details.country === "CN" && !/^[a-z0-9]{18}$/i.test(number)) {
    errors.registration = copy.registration.CN[1];
  }
  if (details.type === "parts" && details.models.length === 0) errors.models = copy.missingModels;
  if (!details.categories.length) errors.categories = copy.missingCategories;
  const phone = details.phone.trim();
  if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))) {
    errors.phone = copy.invalidPhone;
  }
  const email = details.email.trim();
  if (email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) errors.email = copy.invalidEmail;
  return errors;
}
