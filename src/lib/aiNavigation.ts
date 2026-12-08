import type { Language } from "../i18n/LanguageContext";
import {
  intelligentDrivingLabels,
  INTELLIGENT_DRIVING_PATH,
} from "../i18n/intelligentDriving";
import { SHOW_AI_PAGES } from "../siteConfig";

export const aiLabels: Record<Language, string> = {
  en: "AI",
  zh: "AI",
  es: "AI",
  ar: "AI",
  fr: "AI",
  pt: "AI",
  vi: "AI",
};

export const aiNavigationLinks = [
  ...(SHOW_AI_PAGES
    ? [
        {
          key: "humanoidRobot",
          labels: {
            en: "Robotics",
            zh: "机器人",
            es: "Robótica",
            ar: "الروبوتات",
            fr: "Robotique",
            pt: "Robótica",
            vi: "Robot",
          },
          href: "/products/humanoid-robot",
          image: "/robot1.png",
        },
      ]
    : []),
  {
    key: "intelligentDriving",
    labels: intelligentDrivingLabels,
    href: INTELLIGENT_DRIVING_PATH,
    image: "/electric1.png",
  },
];

export const AI_SYSTEM_LABELS: Record<Language, string> = {
  en: "ROBOTICS · INTELLIGENT DRIVING",
  zh: "机器人 · 智能驾驶",
  es: "ROBÓTICA · CONDUCCIÓN INTELIGENTE",
  ar: "الروبوتات · القيادة الذكية",
  fr: "ROBOTIQUE · CONDUITE INTELLIGENTE",
  pt: "ROBÓTICA · CONDUÇÃO INTELIGENTE",
  vi: "ROBOT · LÁI XE THÔNG MINH",
};
