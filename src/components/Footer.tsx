/**
 * ASTRAQ Footer — Light Premium Design
 * Heavy Truck links directly to Products section
 * English / Chinese / Spanish / Arabic / French / Portuguese supported
 */

import { useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "../i18n/LanguageContext";
import { aiLabels, aiNavigationLinks } from "../lib/aiNavigation";
import { INTELLIGENT_DRIVING_PATH } from "../i18n/intelligentDriving";

import { FONT_FAMILY } from "../lib/typography";

const FOOTER_BG = "var(--footer-bg, #cac5ba)";
const FOOTER_TEXT = "var(--footer-text, rgba(35,35,35,0.68))";
const FOOTER_TEXT_STRONG = "var(--footer-text-strong, rgba(35,35,35,0.88))";
const FOOTER_TEXT_MUTED = "var(--footer-text-muted, rgba(35,35,35,0.42))";
const FOOTER_LINE = "var(--footer-line, rgba(35,35,35,0.14))";
const FOOTER_DROPDOWN_BG = "rgba(238,233,224,0.96)";
const ACCENT_COLOR = "var(--footer-accent, #9B7A45)";

type LangCode = "en" | "zh" | "es" | "ar" | "fr" | "pt" | "vi";

type FooterLink = {
  label: Partial<Record<LangCode, string>> & { en: string };
  href: string;
  active?: boolean;
};

const footerLinks: FooterLink[] = [
  {
    label: {
      en: "Home",
      zh: "首页",
      es: "Inicio",
      ar: "الرئيسية",
      fr: "Accueil",
      pt: "Início",
      vi: "Trang chủ",
    },
    href: "/",
    active: true,
  },
  {
    label: {
      en: "Heavy Truck",
      zh: "重型卡车",
      es: "Camiones Pesados",
      ar: "الشاحنات الثقيلة",
      fr: "Poids Lourds",
      pt: "Caminhões Pesados",
      vi: "Xe tải hạng nặng",
    },
    href: "/#products",
    active: true,
  },
  {
    label: {
      en: "Energy System",
      zh: "能源系统",
      es: "Sistema Energético",
      ar: "نظام الطاقة",
      fr: "Système Énergétique",
      pt: "Sistema de Energia",
      vi: "Hệ thống năng lượng",
    },
    href: "/products/solar-charging-station",
    active: true,
  },
  {
    label: aiLabels,
    href: INTELLIGENT_DRIVING_PATH,
    active: true,
  },
  {
    label: {
      en: "Store",
      zh: "商店",
      es: "Tienda",
      ar: "المتجر",
      fr: "Boutique",
      pt: "Loja",
      vi: "Cửa hàng",
    },
    href: "/store",
    active: true,
  },
  {
    label: {
      en: "About",
      zh: "关于我们",
      es: "Sobre Nosotros",
      ar: "من نحن",
      fr: "À Propos",
      pt: "Sobre",
      vi: "Giới thiệu",
    },
    href: "/about",
    active: true,
  },
];

const aiTechnologyLinks: FooterLink[] = aiNavigationLinks.map((link) => ({
  label: link.labels,
  href: link.href,
  active: true,
}));

const aboutLinks: FooterLink[] = [
  {
    label: {
      en: "About Us",
      zh: "关于我们",
      es: "Sobre Nosotros",
      ar: "من نحن",
      fr: "À Propos",
      pt: "Sobre Nós",
    },
    href: "/about",
    active: true,
  },
  {
    label: {
      en: "News",
      zh: "新闻",
      es: "Noticias",
      ar: "الأخبار",
      fr: "Actualités",
      pt: "Notícias",
    },
    href: "/news",
    active: true,
  },
  {
    label: {
      en: "Investor Relations",
      zh: "投资者关系",
      es: "Relación con Inversores",
      ar: "علاقات المستثمرين",
      fr: "Relations Investisseurs",
      pt: "Relações com Investidores",
    },
    href: "#",
    active: false,
  },
  {
    label: {
      en: "Join Us",
      zh: "加入我们",
      es: "Únete a Nosotros",
      ar: "انضم إلينا",
      fr: "Nous Rejoindre",
      pt: "Junte-se a Nós",
    },
    href: "#",
    active: false,
  },
];

const footerText = {
  en: {
    comingSoon: "Coming soon",
    underDevelopment: "page is under development.",
    rights: "All rights reserved.",
    slogan: "Future Mobility",
  },
  zh: {
    comingSoon: "即将上线",
    underDevelopment: "页面正在开发中。",
    rights: "版权所有。",
    slogan: "未来出行",
  },
  es: {
    comingSoon: "Próximamente",
    underDevelopment: "página en desarrollo.",
    rights: "Todos los derechos reservados.",
    slogan: "Movilidad del Futuro",
  },
  ar: {
    comingSoon: "قريبًا",
    underDevelopment: "الصفحة قيد التطوير.",
    rights: "جميع الحقوق محفوظة.",
    slogan: "تنقل المستقبل",
  },
  fr: {
    comingSoon: "Bientôt disponible",
    underDevelopment: "page en cours de développement.",
    rights: "Tous droits réservés.",
    slogan: "Mobilité du Futur",
  },
  pt: {
    comingSoon: "Em breve",
    underDevelopment: "página em desenvolvimento.",
    rights: "Todos os direitos reservados.",
    slogan: "Mobilidade do Futuro",
  },
  vi: {
    comingSoon: "Sắp ra mắt",
    underDevelopment: "trang đang được phát triển.",
    rights: "Đã đăng ký bản quyền.",
    slogan: "Di chuyển Tương lai",
  },
};

function normalizeLanguage(language: string): LangCode {
  if (
    language === "zh" ||
    language === "es" ||
    language === "ar" ||
    language === "fr" ||
    language === "pt" ||
    language === "vi"
  ) {
    return language;
  }

  return "en";
}

export default function Footer() {
  const { language } = useLanguage();
  const currentLanguage = normalizeLanguage(language);

  const [aiOpen, setAiOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const isZh = currentLanguage === "zh";
  const isAr = currentLanguage === "ar";

  const getLabel = (
    label: Partial<Record<LangCode, string>> & { en: string }
  ) => {
    return label[currentLanguage] || label.en;
  };

  const handleClick = (link: FooterLink, e: React.MouseEvent) => {
    if (link.active === false || link.href === "#") {
      e.preventDefault();

      toast(footerText[currentLanguage].comingSoon, {
        description: `${getLabel(link.label)} ${
          footerText[currentLanguage].underDevelopment
        }`,
      });

      return;
    }

    const isHomePage = window.location.pathname === "/";
    const hasHash = link.href.includes("#");

    if (isHomePage && hasHash) {
      const hash = link.href.split("#")[1];
      const target = document.querySelector(`#${hash}`);

      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }

      return;
    }

    window.location.href = link.href;
  };

  const footerLinkStyle = {
    fontFamily: FONT_FAMILY,
    fontWeight: 600,
    fontSize: "var(--text-control)",
    letterSpacing: 0,
    textTransform: "none" as const,
    color: FOOTER_TEXT,
    textDecoration: "none",
    transition: "color 0.3s ease",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
  };

  const dropdownLinkStyle = {
  display: "block",
  padding: "0.55rem 0",
  fontFamily: FONT_FAMILY,
  fontWeight: 600,
  fontSize: "var(--text-control)",
  letterSpacing: 0,
  textTransform: "none" as const,
  color: FOOTER_TEXT,
  textDecoration: "none",
  transition: "all 0.25s ease",
  whiteSpace: "nowrap" as const,
  textAlign: "center" as const,
};

  const dropdownWrapperStyle = {
    position: "relative" as const,
    paddingTop: "0.75rem",
    paddingBottom: "0.75rem",
    marginTop: "-0.75rem",
    marginBottom: "-0.75rem",
  };

    const renderDropdown = (links: FooterLink[], id?: string) => (
  <div
    id={id}
    style={{
      position: "absolute",
      left: "50%",
      top: id === "footer-ai-menu" ? undefined : "100%",
      bottom: id === "footer-ai-menu" ? "100%" : undefined,
      transform: "translateX(-50%)",
      minWidth: "clamp(220px, 13vw, 300px)",
      background: id === "footer-ai-menu" ? FOOTER_DROPDOWN_BG : "transparent",
      padding: id === "footer-ai-menu" ? "0.7rem 1.2rem" : "0.7rem 0 0",
      marginTop: id === "footer-ai-menu" ? undefined : "0.2rem",
      marginBottom: id === "footer-ai-menu" ? "0.2rem" : undefined,
      border: id === "footer-ai-menu" ? `1px solid ${FOOTER_LINE}` : undefined,
      borderRadius: id === "footer-ai-menu" ? "10px" : undefined,
      zIndex: 999,
      backdropFilter: "none",
      boxShadow: id === "footer-ai-menu" ? "0 12px 32px rgba(0,0,0,0.12)" : "none",
      fontFamily: FONT_FAMILY,
    }}
  >
      {links.map((item) => (
        <a
          key={item.label.en}
          href={item.href}
          onClick={(e) => handleClick(item, e)}
          style={{
            ...dropdownLinkStyle,
            color:
              item.active === false || item.href === "#"
                ? "rgba(35,35,35,0.32)"
                : FOOTER_TEXT,
            cursor:
              item.active === false || item.href === "#" ? "default" : "pointer",
          }}
          onMouseEnter={(e) => {
            if (item.active === false || item.href === "#") return;
            e.currentTarget.style.color = FOOTER_TEXT_STRONG;
            e.currentTarget.style.background = "transparent";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color =
              item.active === false || item.href === "#"
                ? "rgba(35,35,35,0.32)"
                : FOOTER_TEXT;
            e.currentTarget.style.background = "transparent";
          }}
        >
          {getLabel(item.label)}
        </a>
      ))}
    </div>
  );

  return (
    <footer
      style={{
        background: FOOTER_BG,
        borderTop: `1px solid ${FOOTER_LINE}`,
        paddingTop: "clamp(4rem, 6vw, 7rem)",
        paddingBottom: "clamp(2.5rem, 4vw, 4.5rem)",
        overflow: "visible",
        fontFamily: FONT_FAMILY,
        direction: "ltr",
      }}
    >
      <div className="w-full max-w-[92vw] 2xl:max-w-[1760px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
        {/* Top row */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 lg:gap-16 mb-[clamp(3rem,5vw,5rem)]">
          {/* Logo + tagline */}
          <div>
            <img
              src="/astraq-logo.png"
              alt="ASTRAQ"
              className="w-[clamp(130px,9vw,230px)] h-auto object-contain mb-4"
              style={{
                filter: "brightness(0)",
                opacity: 0.82,
              }}
            />

            <p
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 400,
                fontSize: "var(--text-body)",
                color: FOOTER_TEXT,
                maxWidth: "clamp(280px, 22vw, 420px)",
                lineHeight: "var(--leading-body)",
                letterSpacing: 0,
              }}
            ></p>
          </div>

          {/* Nav links */}
          <div className="flex flex-wrap items-center gap-x-[clamp(1.2rem,2vw,3rem)] gap-y-4 whitespace-nowrap">
            {footerLinks.map((link) => {
              if (link.label.en === "AI") {
                return (
                  <div
                    key={link.label.en}
                    style={dropdownWrapperStyle}
                    onMouseEnter={() => setAiOpen(true)}
                    onMouseLeave={() => setAiOpen(false)}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setAiOpen(false);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setAiOpen(false);
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setAiOpen(true)}
                      aria-expanded={aiOpen}
                      aria-controls="footer-ai-menu"
                      style={{ ...footerLinkStyle, padding: 0, background: "transparent", border: "none" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = FOOTER_TEXT_STRONG;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = FOOTER_TEXT;
                      }}
                    >
                      {getLabel(link.label)}
                    </button>

                    {aiOpen && renderDropdown(aiTechnologyLinks, "footer-ai-menu")}
                  </div>
                );
              }

              if (link.label.en === "About") {
                return (
                  <div
                    key={link.label.en}
                    style={dropdownWrapperStyle}
                    onMouseEnter={() => setAboutOpen(true)}
                    onMouseLeave={() => setAboutOpen(false)}
                  >
                    <a
                      href={link.href}
                      onClick={(e) => handleClick(link, e)}
                      style={footerLinkStyle}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = FOOTER_TEXT_STRONG;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = FOOTER_TEXT;
                      }}
                    >
                      {getLabel(link.label)}
                    </a>

                    {aboutOpen && renderDropdown(aboutLinks)}
                  </div>
                );
              }

              return (
                <a
                  key={link.label.en}
                  href={link.href}
                  onClick={(e) => handleClick(link, e)}
                  style={footerLinkStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = FOOTER_TEXT_STRONG;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = FOOTER_TEXT;
                  }}
                >
                  {getLabel(link.label)}
                </a>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div
          className="mb-8"
          style={{
            width: "100%",
            height: "1px",
            background: FOOTER_LINE,
          }}
        />

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 400,
              fontSize: "var(--text-body)",
              color: FOOTER_TEXT_MUTED,
              letterSpacing: 0,
            }}
          >
            © {new Date().getFullYear()} ASTRAQ.{" "}
            {footerText[currentLanguage].rights}
          </p>

          <div className="flex min-w-0 flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-2">
              <span
                className="block h-px w-[clamp(16px,1.5vw,28px)] shrink-0"
                style={{ background: "var(--footer-accent-line, rgba(155,122,69,0.55))" }}
              />

              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize:
                    "var(--text-lead)",
                  letterSpacing: 0,
                  textTransform:
                    "none",
                  color: ACCENT_COLOR,
                }}
              >
                {footerText[currentLanguage].slogan}
              </span>

              <span
                className="block h-px w-[clamp(16px,1.5vw,28px)] shrink-0"
                style={{ background: "var(--footer-accent-line, rgba(155,122,69,0.55))" }}
              />
            </div>

            <address
              lang="en-AU"
              className="not-italic"
              style={{
                color: FOOTER_TEXT,
                fontSize: "var(--text-caption)",
                letterSpacing: 0,
              }}
            >
              SUITE 2, LEVEL 50, 525 COLLINS ST，MELBOURNE VIC 3000
            </address>
          </div>
        </div>
      </div>
    </footer>
  );
}
