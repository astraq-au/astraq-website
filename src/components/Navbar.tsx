/**
 * ASTRAQ Navbar — Dark Sci-Fi Design
 * With globe language selector
 */

import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, Handshake, Menu, Newspaper, X } from "lucide-react";
import { useLocation } from "wouter";
import { AT01D_MEDIA } from "../lib/at01dMedia";
import { AT01E_MEDIA } from "../lib/at01eMedia";
import { aiLabels, aiNavigationLinks } from "../lib/aiNavigation";
import { ALLIANCE_PATH, allianceLabels } from "../lib/allianceNavigation";
import { PRIVACY_PATH } from "../lib/siteDocuments";
import { INTELLIGENT_DRIVING_PATH } from "../i18n/intelligentDriving";
import { type Language, useLanguage } from "../i18n/LanguageContext";

import LanguageSwitcher from "./LanguageSwitcher";
import { FONT_FAMILY } from "../lib/typography";
import "./HomeNav.css";
import "./AboutMenu.css";

const navLinks = [
  {
    key: "home",
    labels: {
      en: "HOME",
      zh: "首页",
      es: "INICIO",
      ar: "الرئيسية",
      fr: "ACCUEIL",
      pt: "INÍCIO",
      vi: "TRANG CHỦ",
    },
    href: "/",
  },
  {
    key: "heavyTruck",
    labels: {
      en: "HEAVY TRUCK",
      zh: "重型卡车",
      es: "CAMIONES PESADOS",
      ar: "الشاحنات الثقيلة",
      fr: "POIDS LOURDS",
      pt: "CAMINHÕES PESADOS",
      vi: "XE TẢI HẠNG NẶNG",
    },
    href: "/#products",
  },
  {
    key: "energySystem",
    labels: {
      en: "ENERGY SYSTEM",
      zh: "能源系统",
      es: "SISTEMA ENERGÉTICO",
      ar: "نظام الطاقة",
      fr: "SYSTÈME ÉNERGÉTIQUE",
      pt: "SISTEMA DE ENERGIA",
      vi: "HỆ THỐNG NĂNG LƯỢNG",
    },
    href: "/products/solar-charging-station",
  },
  {
    key: "aiTechnology",
    labels: aiLabels,
    href: INTELLIGENT_DRIVING_PATH,
  },
  {
    key: "store",
    labels: {
      en: "CONTACT US",
      zh: "联系我们",
      es: "CONTÁCTENOS",
      ar: "تواصل معنا",
      fr: "CONTACTEZ-NOUS",
      pt: "FALE CONOSCO",
      vi: "LIÊN HỆ",
    },
    href: "/store",
  },
  {
    key: "about",
    labels: {
      en: "ABOUT",
      zh: "关于我们",
      es: "SOBRE NOSOTROS",
      ar: "من نحن",
      fr: "À PROPOS",
      pt: "SOBRE",
      vi: "GIỚI THIỆU",
    },
    href: "/about",
  },
];

const newsLink = {
  key: "news",
  labels: {
    en: "NEWS",
    zh: "新闻",
    es: "NOTICIAS",
    ar: "الأخبار",
    fr: "ACTUALITÉS",
    pt: "NOTÍCIAS",
    vi: "TIN TỨC",
  },
  href: "/news",
};

const mobileNavLinks = [...navLinks, newsLink];

const aboutLinks = [
  {
    Icon: Building2,
    labels: {
      en: "Company Overview",
      zh: "公司简介",
      es: "La empresa",
      ar: "نبذة عن الشركة",
      fr: "Notre entreprise",
      pt: "A empresa",
      vi: "Về công ty",
    },
    href: "/about",
  },
  { Icon: Newspaper, href: newsLink.href, labels: { ...newsLink.labels, en: "News" } },
  { Icon: Handshake, labels: allianceLabels, href: ALLIANCE_PATH },
];

const mobileAboutLinks = aboutLinks.filter(item => item.href !== newsLink.href);

type DesktopMenu = "trucks" | "ai" | "about-hover" | "about" | null;

const heavyTruckGroups = [
  {
    labels: {
      en: "DIESEL TRUCK",
      zh: "柴油卡车",
      es: "CAMIÓN DIÉSEL",
      ar: "شاحنة ديزل",
      fr: "CAMION DIESEL",
      pt: "CAMINHÃO A DIESEL",
    },
    typeKey: "diesel",
    href: "/products/diesel-truck",
    models: [
      {
        name: "AT01D",
        href: "/products/diesel-truck",
        image: AT01D_MEDIA.menu,
        catalogImage: true,
        imageScale: 1,
        imageOffsetY: 0,
      },
      {
        name: "DPM1",
        href: "/products/diesel-truck-2",
        image: "/images/trucks/dpm1-menu.png",
        catalogImage: true,
        imageScale: 1,
        imageOffsetY: 0,
      },
    ],
  },
  {
    labels: {
      en: "ELECTRIC TRUCK",
      zh: "电动卡车",
      es: "CAMIÓN ELÉCTRICO",
      ar: "شاحنة كهربائية",
      fr: "CAMION ÉLECTRIQUE",
      pt: "CAMINHÃO ELÉTRICO",
    },
    typeKey: "electric",
    href: "/products/electric-truck",
    models: [
      {
        name: "EPM1",
        href: "/products/electric-truck",
        image: "/electric1.png",
        catalogImage: false,
        imageScale: 1.05,
        imageOffsetY: 0,
      },
      {
        name: "AT01E",
        href: "/products/electric-truck-2",
        image: AT01E_MEDIA.studioSmall,
        catalogImage: false,
        imageScale: 1,
        imageOffsetY: 0,
      },
    ],
  },
];

const defaultNavTextStyle = {
  fontFamily: FONT_FAMILY,
  fontWeight: 600,
  fontSize: "var(--text-control)",
  lineHeight: "var(--leading-control)",
  letterSpacing: 0,
  textTransform: "none" as const,
  color: "rgba(255,255,255,0.85)",
  textDecoration: "none",
  whiteSpace: "nowrap" as const,
  display: "inline-flex",
  alignItems: "center",
  height: "44px",
};

const menuTabTextStyle = {
  fontFamily: FONT_FAMILY,
  fontWeight: 600,
  fontSize: "var(--text-control)",
  lineHeight: "var(--leading-control)",
  letterSpacing: 0,
  textTransform: "none" as const,
};

const modelNameTextStyle = {
  fontFamily: FONT_FAMILY,
  fontWeight: 600,
  fontSize: "var(--text-label)",
  lineHeight: "var(--leading-control)",
  letterSpacing: 0,
  textTransform: "none" as const,
};

export default function Navbar() {
  const { language } = useLanguage();
  const [location] = useLocation();
  const isHome = location === "/";
  const [scrolled, setScrolled] = useState(false);
  const lightHeader =
    ["/store", ALLIANCE_PATH, PRIVACY_PATH, INTELLIGENT_DRIVING_PATH].includes(location) ||
    (scrolled && ["/products/diesel-truck", "/products/diesel-truck-2"].includes(location));
  const navTextStyle = {
    ...defaultNavTextStyle,
    color: isHome ? undefined : lightHeader ? "#1f283e" : defaultNavTextStyle.color,
    fontWeight: isHome ? 550 : defaultNavTextStyle.fontWeight,
  };
  const mobileTextStyle = isHome ? navTextStyle : defaultNavTextStyle;
  const linkClass = isHome
    ? "relative nav-link transition-colors"
    : "relative hover:text-[#C9A46A] transition-colors";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);

  const [desktopMenu, setDesktopMenu] = useState<DesktopMenu>(null);
  const [activeTruckType, setActiveTruckType] = useState("diesel");
  const aboutMenuOpen = desktopMenu === "about" || desktopMenu === "about-hover";
  const aboutRoot = useRef<HTMLDivElement>(null);
  const menuTimer = useRef<number | undefined>(undefined);

  const getLabel = (labels: Partial<Record<Language, string>> & { en: string }) =>
    labels[language] || labels.en;

  function showMenu(menu: DesktopMenu, delay = 0) {
    window.clearTimeout(menuTimer.current);
    if (delay) {
      menuTimer.current = window.setTimeout(() => setDesktopMenu(menu), delay);
    } else {
      setDesktopMenu(menu);
    }
  }

  // Allow diagonal travel from the rightmost trigger across the other headings.
  function hoverProduct(menu: "trucks" | "ai", event: React.PointerEvent) {
    if (event.pointerType === "mouse") showMenu(menu, aboutMenuOpen ? 200 : 0);
  }

  function scheduleClose(event: React.PointerEvent) {
    if (event.pointerType === "mouse") showMenu(null, aboutMenuOpen ? 300 : 160);
  }

  useEffect(() => () => window.clearTimeout(menuTimer.current), []);

  useEffect(() => {
    if (!aboutMenuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!aboutRoot.current?.contains(event.target as Node)) showMenu(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const root = aboutRoot.current;
      if (root?.contains(document.activeElement)) root.querySelector("button")?.focus();
      showMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [aboutMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200${isHome ? " home-nav" : ""}`}
      data-solid={isHome ? scrolled || mobileOpen || aboutMenuOpen : undefined}
      style={isHome ? undefined : {
        background: lightHeader
          ? "rgba(245,247,250,0.96)"
          : aboutMenuOpen
          ? "rgba(9,27,48,0.95)"
          : scrolled
          ? "rgba(5,5,5,0.85)"
          : "transparent",
        backdropFilter: scrolled || aboutMenuOpen ? "blur(16px)" : "none",
        borderBottom: lightHeader
          ? "1px solid rgba(15,23,42,0.10)"
          : scrolled
          ? "1px solid rgba(255,255,255,0.06)"
          : "none",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div className={isHome ? "home-wrap" : "w-full max-w-[96vw] 2xl:max-w-[1800px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-20 2xl:px-24"}>
        <div className="flex items-center justify-between h-[clamp(72px,6vw,120px)]">
          {/* Logo */}
          <a
            href="/"
            className={isHome ? "nav-logo" : "flex items-center gap-3 group -ml-2 lg:-ml-6 xl:-ml-10 2xl:-ml-16"}
          >
            <img
              src="/astraq-logo.png"
              alt="ASTRAQ Logo"
              className="w-[clamp(95px,7vw,170px)] h-auto object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
              style={{ filter: lightHeader ? "none" : "brightness(0) invert(1)" }}
            />
          </a>

          {/* Desktop Nav */}
          <div className="nav-items hidden xl:flex items-center gap-[clamp(0.75rem,1.25vw,2.4rem)] ml-auto h-full">
            {navLinks.map((link) => {
              if (link.key === "heavyTruck") {
                return (
                  <div
                    key={link.key}
                    className="relative h-[44px] flex items-center"
                    onPointerEnter={event => hoverProduct("trucks", event)}
                    onPointerLeave={scheduleClose}
                  >
                    <button
                      type="button"
                      onClick={() => showMenu("trucks")}
                      aria-expanded={desktopMenu === "trucks"}
                      className={linkClass}
                      style={{
                        ...navTextStyle,
                        background: "transparent",
                        border: "none",
                        padding: 0,
                        margin: 0,
                        cursor: "pointer",
                      }}
                    >
                      {getLabel(link.labels)}
                    </button>

                    {/* Heavy Truck Mega Menu */}
                    <div
                      className={`fixed left-0 right-0 top-[clamp(68px,6vw,116px)] ${
                        desktopMenu === "trucks" ? "block" : "hidden"
                      }`}
                    >
                      <div
                        className="w-full border-t border-white/10 border-b border-white/10"
                        style={{
                          background: "#FFFFFF",
                          backdropFilter: "blur(18px)",
                          boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
                        }}
                      >
                        <div className="max-w-[1600px] mx-auto px-10 py-[clamp(2.5rem,3vw,4rem)]">
                          <div className="flex justify-center gap-[clamp(3rem,5vw,8rem)] mb-[clamp(2rem,3vw,4rem)]">
                            {heavyTruckGroups.map((group) => (
                              <button
                                key={group.typeKey}
                                type="button"
                                onClick={() =>
                                  setActiveTruckType(group.typeKey)
                                }
                                className="relative pb-3 transition-colors"
                                style={{
                                  ...menuTabTextStyle,
                                  color:
                                    activeTruckType === group.typeKey
                                      ? "rgba(0,0,0,0.9)"
                                      : "rgba(0,0,0,0.55)",
                                  background: "transparent",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                {getLabel(group.labels)}

                                <span
                                  className="absolute left-1/2 bottom-0 h-[2px] -translate-x-1/2 transition-all duration-300"
                                  style={{
                                    width:
                                      activeTruckType === group.typeKey
                                        ? "100%"
                                        : "0",
                                    background: isHome ? "#1671b2" : "#C9A46A",
                                  }}
                                />
                              </button>
                            ))}
                          </div>

                          <div className="max-w-[clamp(900px,65vw,1400px)] mx-auto">
                            {heavyTruckGroups
                              .filter(
                                (group) => group.typeKey === activeTruckType
                              )
                              .map((group) => (
                                <div key={group.typeKey}>
                                  <div className="grid grid-cols-2 gap-[clamp(3rem,5vw,8rem)]">
                                    {group.models.map((model) => (
                                      <a
                                        key={model.name}
                                        href={model.href}
                                        className="group/card block text-center no-underline"
                                      >
                                        <div className="h-[clamp(150px,12vw,260px)] flex items-center justify-center px-4">
                                          <img
                                            src={model.image}
                                            alt={model.name}
                                            className={model.catalogImage
                                              ? "h-full w-full object-contain"
                                              : "max-h-[clamp(150px,11vw,240px)] max-w-full object-contain transition-transform duration-300"}
                                            style={{
                                              mixBlendMode: model.catalogImage ? "normal" : "multiply",
                                              transform: `translateY(${
                                                model.imageOffsetY ?? 0
                                              }px) scale(${
                                                model.imageScale ?? 1
                                              })`,
                                            }}
                                          />
                                        </div>

                                        <div
                                          className="nav-model mt-4 text-black/80 group-hover/card:text-black transition-colors"
                                          style={modelNameTextStyle}
                                        >
                                          {model.name}
                                        </div>
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              if (link.key === "aiTechnology") {
                return (
                  <div
                    key={link.key}
                    className="relative h-[44px] flex items-center"
                    onPointerEnter={event => hoverProduct("ai", event)}
                    onPointerLeave={scheduleClose}
                    onBlur={(event) => {
                      if (desktopMenu === "ai" && !event.currentTarget.contains(event.relatedTarget)) {
                        showMenu(null);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") showMenu(null);
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => showMenu("ai")}
                      aria-expanded={desktopMenu === "ai"}
                      aria-controls="ai-technology-menu"
                      className={linkClass}
                      style={{
                        ...navTextStyle,
                        background: "transparent",
                        border: "none",
                        padding: 0,
                        margin: 0,
                        cursor: "pointer",
                      }}
                    >
                      {getLabel(link.labels)}
                    </button>

                    {/* AI Technology Mega Menu */}
                    <div
                      id="ai-technology-menu"
                      className={`fixed left-0 right-0 top-[clamp(68px,6vw,116px)] ${
                        desktopMenu === "ai" ? "block" : "hidden"
                      }`}
                    >
                      <div
                        className="w-full border-t border-white/10 border-b border-white/10"
                        style={{
                          background: "rgba(255,255,255,0.98)",
                          backdropFilter: "blur(18px)",
                          boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
                        }}
                      >
                        <div className="max-w-[1600px] mx-auto px-10 py-[clamp(1.4rem,2vw,2.6rem)]">
                          <div className="max-w-[clamp(950px,68vw,1450px)] mx-auto">
                            <div className="grid grid-cols-2 gap-[clamp(4rem,7vw,10rem)]">
                              {aiNavigationLinks.map((model) => (
                                <a
                                  key={model.href}
                                  href={model.href}
                                  aria-label={getLabel(model.labels)}
                                  onClick={() => showMenu(null)}
                                  className="group/card block text-center no-underline"
                                >
                                  <div className="h-[clamp(180px,13vw,260px)] flex items-center justify-center px-4">
                                    <img
                                      src={model.image}
                                      alt=""
                                      className="max-h-[clamp(170px,12vw,250px)] max-w-full object-contain transition-transform duration-300 scale-[1.12] group-hover/card:scale-[1.18]"
                                      style={{ mixBlendMode: "multiply" }}
                                    />
                                  </div>
                                  <div
                                    className="nav-model mt-2 text-black/80 group-hover/card:text-black transition-colors"
                                    style={modelNameTextStyle}
                                  >
                                    {getLabel(model.labels)}
                                  </div>
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              if (link.key === "about") {
                return (
                  <div
                    key={link.key}
                    ref={aboutRoot}
                    className="about-nav"
                    data-light={lightHeader}
                    onPointerEnter={event => {
                      if (event.pointerType === "mouse") {
                        showMenu(desktopMenu === "about" ? "about" : "about-hover");
                      }
                    }}
                    onPointerLeave={scheduleClose}
                    onBlur={event => {
                      if (aboutMenuOpen && !event.currentTarget.contains(event.relatedTarget)) showMenu(null);
                    }}
                  >
                    <button
                      type="button"
                      className="about-trigger"
                      onClick={() => showMenu(desktopMenu === "about" ? null : "about")}
                      aria-expanded={aboutMenuOpen}
                      aria-controls="about-menu"
                    >
                      {getLabel(link.labels)}
                    </button>
                    <div id="about-menu" className="about-strip" hidden={!aboutMenuOpen}>
                      {aboutLinks.map(({ href, labels, Icon }) => (
                        <a
                          key={href}
                          href={href}
                          aria-current={location === href ? "page" : undefined}
                          onClick={() => showMenu(null)}
                        >
                          <Icon className="about-icon" size={22} strokeWidth={1.6} aria-hidden="true" />
                          {getLabel(labels)}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <a
                  key={link.key}
                  href={link.href}
                  className={linkClass}
                  style={navTextStyle}
                >
                  {getLabel(link.labels)}
                </a>
              );
            })}

            <LanguageSwitcher lightBackground={lightHeader} />
          </div>

          {/* Mobile Right Controls */}
          <div className="xl:hidden flex items-center gap-3">
            <LanguageSwitcher lightBackground={lightHeader} />

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="nav-toggle text-white text-2xl"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={isHome && language === "zh" ? "切换菜单" : "Toggle menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              style={{
                fontFamily: FONT_FAMILY,
                lineHeight: 1,
                color: lightHeader ? "#1f283e" : "#FFFFFF",
              }}
            >
              {isHome ? (mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />) : "☰"}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        inert={!mobileOpen}
        className="xl:hidden transition-all duration-300 overflow-y-auto"
        style={{
          maxHeight: mobileOpen ? "min(680px, calc(100dvh - 72px))" : "0",
          background: isHome ? "transparent" : "rgba(5,5,5,0.95)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div className={isHome ? "mobile-nav-list home-wrap" : "mobile-nav-list px-6"}>
          {mobileNavLinks.map((link) => {
            const items = link.key === "aiTechnology" ? aiNavigationLinks
              : link.key === "about" ? mobileAboutLinks : null;
            if (!items) {
              return (
                <a
                  key={link.key}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  style={{ ...mobileTextStyle, height: "auto" }}
                >
                  {getLabel(link.labels)}
                </a>
              );
            }

            const expanded = mobileSection === link.key;
            const menuId = link.key === "about" ? "mobile-about-menu" : "mobile-ai-menu";
            return (
              <div key={link.key} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => setMobileSection(expanded ? null : link.key)}
                  aria-expanded={expanded}
                  aria-controls={menuId}
                  style={{ ...mobileTextStyle, width: "100%", height: "auto", justifyContent: "space-between" }}
                >
                  {getLabel(link.labels)}
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div id={menuId} hidden={!expanded}>
                  <div className="mobile-subnav">
                    {items.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setMobileOpen(false);
                          setMobileSection(null);
                        }}
                        aria-current={location === item.href ? "page" : undefined}
                      >
                        {"Icon" in item && <item.Icon className="about-icon" size={17} strokeWidth={1.6} aria-hidden="true" />}
                        {getLabel(item.labels)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
