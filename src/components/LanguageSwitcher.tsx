import { Globe } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import "./LanguageSwitcher.css";

export default function LanguageSwitcher({ lightBackground = false }: { lightBackground?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const target = language === "zh" ? "en" : "zh";

  return (
    <button
      type="button"
      className="language-switcher"
      data-light={lightBackground}
      lang={target}
      aria-label={target === "en" ? "Switch to English" : "切换至中文"}
      onClick={() => setLanguage(target)}
    >
      <Globe size={18} aria-hidden="true" />
      {target === "en" ? "EN" : "中文"}
    </button>
  );
}
