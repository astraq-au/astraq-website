import type { Language } from "../i18n/LanguageContext";
import { intelligentDrivingLabels, INTELLIGENT_DRIVING_PATH } from "../i18n/intelligentDriving";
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
  {
    key: "intelligentDriving",
    labels: intelligentDrivingLabels,
    href: INTELLIGENT_DRIVING_PATH,
    image: "/electric1.png",
  },
  ...(SHOW_AI_PAGES
    ? [{
        key: "humanoidRobot",
        labels: {
          en: "Humanoid Robot",
          zh: "人形机器人",
          es: "Robot humanoide",
          ar: "روبوت بشري",
          fr: "Robot humanoïde",
          pt: "Robô humanoide",
          vi: "Robot hình người",
        },
        href: "/products/humanoid-robot",
        image: "/robot1.png",
      }]
    : []),
];
