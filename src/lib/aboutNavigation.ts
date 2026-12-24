import type { Language } from "../i18n/LanguageContext";
import type { PortalSession } from "./supplierWorkspace.js";

export const ASTRAQ_HOME_URL = "https://www.astraq.com.au/";
export const SUPPLIER_PATH = "/supplier-registration";
export const SUPPLIER_APPLICATION_PATH = SUPPLIER_PATH + "/new";
export const supplierGuides = [
  { language: "zh", label: "简体中文", href: "/manuals/ASTRAQ-supplier-registration-zh.pdf" },
  { language: "en", label: "English", href: "/manuals/ASTRAQ-supplier-registration-en.pdf" },
] as const;
export type PortalRole = NonNullable<PortalSession["user"]>["role"];
export type SupplierAccess = { mode: "login" | "reset"; role: PortalRole };

export function supplierAccessPath(role: PortalRole, mode: SupplierAccess["mode"] = "login") {
  return SUPPLIER_PATH + "?" + mode + "=" + role;
}

export function readSupplierAccess(query: URLSearchParams): SupplierAccess | null {
  for (const mode of ["reset", "login"] as const) {
    const value = query.get(mode);
    if (value === "admin" || value === "supplier") return { mode, role: value };
    // Existing bookmarks and notification emails used ?login=1 and ?reset=1.
    if (value === "1") return { mode, role: "supplier" };
  }
  return null;
}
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
