import type { Language } from "../i18n/LanguageContext";

export const PRIVACY_PATH = "/privacy";
export const MANUAL_PDF = "/manuals/ASTRAQ-after-sales.pdf";

export const documentLabels: Record<Language, { privacy: string; manual: string }> = {
  en: { privacy: "Privacy Policy", manual: "After-sales Manual" },
  zh: { privacy: "隐私政策", manual: "售后手册" },
  es: { privacy: "Política de privacidad", manual: "Manual de posventa" },
  ar: { privacy: "سياسة الخصوصية", manual: "دليل خدمة ما بعد البيع" },
  fr: { privacy: "Politique de confidentialité", manual: "Manuel après-vente" },
  pt: { privacy: "Política de privacidade", manual: "Manual de pós-venda" },
  vi: { privacy: "Chính sách quyền riêng tư", manual: "Sổ tay dịch vụ hậu mãi" },
};
