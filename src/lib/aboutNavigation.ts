import type { Language } from "../i18n/LanguageContext";

export const ASTRAQ_HOME_URL = "https://www.astraq.com.au/";
export const SUPPLIER_PATH = "/supplier-registration";
export const SUPPLIER_APPLICATION_PATH = SUPPLIER_PATH + "/new";
export const newSupplierLink = {
  href: SUPPLIER_APPLICATION_PATH,
  target: "_blank",
  rel: "noopener noreferrer",
};

export const supplierLabels: Record<Language, string> = {
  en: "Supplier Registration",
  zh: "供应商注册",
  es: "Registro de proveedores",
  ar: "تسجيل الموردين",
  fr: "Inscription des fournisseurs",
  pt: "Cadastro de fornecedores",
  vi: "Đăng ký nhà cung cấp",
};

export function aboutLinkProps(href: string) {
  return href === SUPPLIER_PATH
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href };
}
