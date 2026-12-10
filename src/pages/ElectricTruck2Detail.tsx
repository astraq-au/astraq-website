import { ProductNavigation, ProductSpecifications, VehicleConfigurationNotice, productLabels } from "../components/ProductInformation";
/**
 * ElectricLightTruckDetail Page
 * ASTRAQ AT01E Battery-Electric Light Truck
 * Commercial EV city distribution page
 */

import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import { translateVi } from "../i18n/vietnameseFallback";

import { at01eCopy, getAt01eSpecifications } from "../i18n/at01eSpecifications";
import { FONT_FAMILY } from "../lib/typography";
import { AT01E_MEDIA } from "../lib/at01eMedia";
import "./ElectricTruck2Detail.css";

const SPEC_PDF = "/specifications/electric-light-specification.pdf";

const COLORS = {
  pageBg: "#071322",
  pageBgAlt: "#0A1A2B",

  panel: "rgba(255,255,255,0.065)",
  panelStrong: "rgba(255,255,255,0.095)",
  panelSoft: "rgba(255,255,255,0.045)",

  textMain: "#F5FAFF",
  textSoft: "rgba(245,250,255,0.76)",
  textMuted: "rgba(245,250,255,0.55)",

  darkText: "#172033",

  accent: "#00AEEF",
  accentLight: "#5FDBFF",
  accentSoft: "rgba(0,174,239,0.13)",
  accentStrong: "rgba(0,174,239,0.24)",
  accentLine: "rgba(0,174,239,0.38)",
  accentGlow: "rgba(0,174,239,0.32)",

  green: "#7CFFCB",
  purple: "#7C8CFF",
};

export default function ElectricLightTruckDetail() {
  const { language } = useLanguage();
  const { highlights, rows, power, safety, body } = getAt01eSpecifications(language);

  const isZh = language === "zh";
  const isEs = language === "es";
  const isAr = language === "ar";
  const isFr = language === "fr";
  const isPt = language === "pt";
  const isVi = language === "vi";
  const isRtl = isAr;

  const getLabel = (
    en: string,
    zh: string,
    es: string,
    ar: string,
    fr = en,
    pt = en,
    vi = translateVi(en)
  ) => {
    if (isZh) return zh;
    if (isEs) return es;
    if (isAr) return ar;
    if (isFr) return fr;
    if (isPt) return pt;
    if (isVi) return vi;
    return en;
  };

  const textTransform =
    "none" as const;

  const titleLetterSpacing = isZh || isAr ? "-0.035em" : "-0.055em";
  const smallLetterSpacing = isZh || isAr ? "0.04em" : isEs ? "0.035em" : "0.06em";

  return (
    <main
      lang={language}
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 78% 8%, rgba(0,174,239,0.20) 0%, transparent 26%), radial-gradient(circle at 18% 42%, rgba(124,140,255,0.12) 0%, transparent 26%), linear-gradient(180deg, #071322 0%, #0A1A2B 42%, #071322 100%)",
        color: COLORS.textMain,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Hero Banner */}
      <section id="overview" className="at01e-hero" aria-labelledby="at01e-title">
        <div className="w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <div className="at01e-hero-copy">
            <h1
              id="at01e-title"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 700,
                fontSize:
                  "var(--text-hero)",
                lineHeight: "var(--leading-heading)",
                letterSpacing: 0,
                textTransform,
                color: COLORS.textMain,
                marginTop: 0,
                marginBottom: "clamp(1.4rem, 2vw, 2.8rem)",
                textShadow: "0 18px 52px rgba(0,0,0,0.60)",
              }}
            >
              <bdi className="at01e-hero-model" dir="ltr">AT01E</bdi>{" "}
              <span>
                {getLabel(
                  "Electric Light Truck",
                  "城市纯电轻卡",
                  "Camión ligero eléctrico",
                  "شاحنة خفيفة كهربائية",
                  "Camion léger électrique",
                  "Caminhão leve elétrico",
                  "Xe tải nhẹ thuần điện"
                )}
              </span>
            </h1>

            <p
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 600,
                fontSize:
                  "var(--text-lead)",
                lineHeight: "var(--leading-body)",
                letterSpacing: 0,
                textTransform,
                color: COLORS.textSoft,
                marginBottom: "clamp(2rem, 3vw, 3.8rem)",
                textShadow: "0 14px 38px rgba(0,0,0,0.45)",
              }}
            >
              {getLabel(
                "City Delivery · Quiet Operation · Fleet Use",
                "城市配送 · 低噪运行 · 车队运营",
                "Reparto urbano · Operación silenciosa · Uso por flotas",
                "توصيل حضري · تشغيل هادئ · استخدام الأساطيل",
                "Livraison urbaine · Fonctionnement silencieux · Usage flotte",
                "Entrega urbana · Operação silenciosa · Uso em frotas"
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
              <a href={SPEC_PDF} target="_blank" rel="noreferrer" className="product-action">
                {getLabel(
                  "View Specification",
                  "查看参数",
                  "Ver especificaciones",
                  "عرض المواصفات",
                  "Voir les spécifications",
                  "Ver especificações"
                )}
              </a>

              <a href="/store" className="product-action product-action-primary">
                {productLabels[language].enquire}
              </a>
            </div>
          </div>
        </div>
        <figure className="at01e-hero-figure">
          <picture className="at01e-hero-picture">
            <source media="(min-width: 1024px)" srcSet={AT01E_MEDIA.hero} />
            <img
              src={AT01E_MEDIA.studioSmall}
              srcSet={`${AT01E_MEDIA.studioSmall} 800w, ${AT01E_MEDIA.studio} ${AT01E_MEDIA.width}w`}
              sizes="(min-width: 740px) 740px, 100vw"
              width={AT01E_MEDIA.width}
              height={AT01E_MEDIA.height}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <figcaption className="at01e-hero-caption">
            {getLabel(
              "Design concept",
              "车型外观概念图",
              "Concepto de diseño",
              "تصوّر لتصميم المركبة",
              "Concept de design",
              "Conceito de design",
              "Thiết kế ý tưởng"
            )}
          </figcaption>
        </figure>
      </section>

      <ProductNavigation model="AT01E" pdf={SPEC_PDF} />

      {/* Key Highlights */}
      <section
        className="relative"
        style={{
          padding: "clamp(2rem, 3.8vw, 4.5rem) 0",
          background:
            "linear-gradient(180deg, rgba(7,19,34,1) 0%, rgba(8,26,43,1) 100%)",
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(0,174,239,0.12) 0%, transparent 34%)",
          }}
        />

        <div className="relative w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 2xl:gap-8">
            {highlights.map((item) => (
              <div
                key={item.label}
                style={{
                  padding: "clamp(1.4rem, 2vw, 2.4rem)",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.028) 100%)",
                  boxShadow:
                    "0 24px 70px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.08)",
                  backdropFilter: "blur(14px)",
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize:
                      "var(--text-metric)",
                    lineHeight: "var(--leading-heading)",
                    color: COLORS.textMain,
                    letterSpacing: 0,
                    textShadow: "0 0 26px rgba(0,174,239,0.24)",
                  }}
                >
                  <bdi dir="ltr">
                    {item.value}
                    {item.unit && <span className="text-[length:var(--text-label)]"> {item.unit}</span>}
                  </bdi>
                </div>

                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accentLight,
                    marginTop: "0.85rem",
                    lineHeight: "var(--leading-caption)",
                    overflowWrap: "break-word",
                  }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section
        className="relative"
        style={{
          padding: "clamp(2.75rem, 4.6vw, 5.5rem) 0",
          background:
            "radial-gradient(circle at 84% 18%, rgba(0,174,239,0.13) 0%, transparent 30%), linear-gradient(180deg, #081A2B 0%, #071322 100%)",
        }}
      >
        <div className="w-full max-w-[94vw] 2xl:max-w-[1800px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-12 xl:gap-20 items-center">
            <div>
              <div className="flex items-center gap-4 mb-7">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
                    boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                    flexShrink: 0,
                  }}
                />

                <span
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accentLight,
                  }}
                >
                  {getLabel("Key Features", "核心特点", "Características clave", "الميزات الرئيسية", "Caractéristiques clés", "Principais características")}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize:
                    "var(--text-section)",
                  lineHeight: "var(--leading-heading)",
                  letterSpacing: 0,
                  textTransform,
                  color: COLORS.textMain,
                  margin: 0,
                  maxWidth: "clamp(680px, 55vw, 1080px)",
                  overflowWrap: "break-word",
                }}
              >
                {getLabel(
                  "Built for Urban Electric Distribution",
                  "面向城市电动配送场景打造",
                  "Diseñado para distribución eléctrica urbana",
                  "مصمم للتوزيع الكهربائي الحضري",
                  "Conçu pour la distribution électrique urbaine",
                  "Construído para distribuição elétrica urbana"
                )}
              </h2>

              <p
                style={{
                  maxWidth: "clamp(520px, 42vw, 760px)",
                  fontFamily: FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: "var(--text-body)",
                  lineHeight: "var(--leading-body)",
                  color: COLORS.textSoft,
                  marginTop: "clamp(1.4rem, 2vw, 2.4rem)",
                }}
              >
                {at01eCopy.overview[language]}
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gap: "clamp(0.9rem, 1.1vw, 1.3rem)",
              }}
            >
              {at01eCopy.features.map((feature, index) => (
                <div
                  key={feature.en}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: "clamp(0.9rem, 1.1vw, 1.4rem)",
                    alignItems: "start",
                    padding: "clamp(1rem, 1.35vw, 1.7rem)",
                    background:
                      index % 2 === 0
                        ? "linear-gradient(90deg, rgba(0,174,239,0.13) 0%, rgba(255,255,255,0.035) 100%)"
                        : "linear-gradient(90deg, rgba(124,140,255,0.13) 0%, rgba(255,255,255,0.035) 100%)",
                    boxShadow:
                      "0 18px 44px rgba(0,0,0,0.17), inset 0 1px 0 rgba(255,255,255,0.055)",
                  }}
                >
                  <div
                    style={{
                      width: "clamp(26px, 1.9vw, 38px)",
                      height: "clamp(26px, 1.9vw, 38px)",
                      borderRadius: "999px",
                      background:
                        index % 2 === 0
                          ? "radial-gradient(circle, rgba(0,174,239,0.62) 0%, rgba(0,174,239,0.15) 58%, transparent 100%)"
                          : "radial-gradient(circle, rgba(124,140,255,0.62) 0%, rgba(124,140,255,0.15) 58%, transparent 100%)",
                      boxShadow:
                        index % 2 === 0
                          ? "0 0 26px rgba(0,174,239,0.30)"
                          : "0 0 26px rgba(124,140,255,0.26)",
                    }}
                  />

                  <div
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 400,
                      fontSize: "var(--text-label)",
                      lineHeight: "var(--leading-control)",
                      color: COLORS.textSoft,
                    }}
                  >
                    {feature[language]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Specification Matrix */}
      <section
        className="relative at01e-technical-section"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(124,140,255,0.12) 0%, transparent 28%), radial-gradient(circle at 86% 76%, rgba(0,174,239,0.12) 0%, transparent 30%), linear-gradient(180deg, #071322 0%, #0A1A2B 100%)",
        }}
      >
        <div className="w-full max-w-[94vw] 2xl:max-w-[1800px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="at01e-technical-grid">
            <div className="at01e-technical-intro">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
                    boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                    flexShrink: 0,
                  }}
                />

                <span
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accentLight,
                  }}
                >
                  {getLabel("Product Specification", "产品参数", "Especificaciones del producto", "مواصفات المنتج", "Spécifications du produit", "Especificações do produto")}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize:
                    "var(--text-section)",
                  lineHeight: "var(--leading-heading)",
                  letterSpacing: 0,
                  textTransform,
                  color: COLORS.textMain,
                  marginBottom: "0.9rem",
                  overflowWrap: "break-word",
                }}
              >
                {getLabel(
                  "Practical EV Platform for City Fleets",
                  "适合城市车队运营的电动平台",
                  "Plataforma EV práctica para flotas urbanas",
                  "منصة كهربائية عملية لأساطيل المدن",
                  "Plateforme électrique pratique pour les flottes urbaines",
                  "Plataforma elétrica prática para frotas urbanas"
                )}
              </h2>

              <p
                style={{
                  maxWidth: "clamp(520px, 42vw, 760px)",
                  fontFamily: FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: "var(--text-body)",
                  lineHeight: "var(--leading-body)",
                  color: COLORS.textSoft,
                }}
              >
                {at01eCopy.chargingNote[language]}
              </p>
              <p className="at01e-range-note">{at01eCopy.rangeNote[language]}</p>
              <a href={SPEC_PDF} target="_blank" rel="noreferrer" className="product-action">
                {getLabel(
                  "View Specification",
                  "查看参数",
                  "Ver especificaciones",
                  "عرض المواصفات",
                  "Voir les spécifications",
                  "Ver especificações"
                )}
              </a>
            </div>

            <div className="product-specification-panel">
              <ProductSpecifications dark rows={rows} />
            </div>
          </div>
        </div>
      </section>

      {/* Safety Features */}
      <section id="at01e-safety" aria-labelledby="at01e-safety-title"
        style={{
          padding: "clamp(2.75rem, 4.6vw, 5.5rem) 0",
          background:
            "radial-gradient(circle at 72% 16%, rgba(0,174,239,0.16) 0%, transparent 32%), radial-gradient(circle at 30% 76%, rgba(124,140,255,0.12) 0%, transparent 30%), linear-gradient(180deg, #0A1A2B 0%, #071322 100%)",
        }}
      >
        <div className="w-full max-w-[92vw] 2xl:max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="text-center mb-[clamp(1.75rem,2.8vw,3rem)]">
            <div className="flex items-center justify-center gap-4 mb-4">
              <span
                className="block h-px"
                style={{
                  width: "clamp(34px, 3vw, 64px)",
                  background: COLORS.accent,
                  boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                }}
              />

              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize: "var(--text-caption)",
                  letterSpacing: 0,
                  textTransform,
                  color: COLORS.accentLight,
                  lineHeight: "var(--leading-caption)",
                }}
              >
                {at01eCopy.safetyIntro[language]}
              </span>

              <span
                className="block h-px"
                style={{
                  width: "clamp(34px, 3vw, 64px)",
                  background: COLORS.accent,
                  boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                }}
              />
            </div>

            <h2
              id="at01e-safety-title"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 600,
                fontSize:
                  "var(--text-section)",
                lineHeight: "var(--leading-heading)",
                letterSpacing: 0,
                textTransform,
                color: COLORS.textMain,
                margin: 0,
                overflowWrap: "break-word",
              }}
            >
              {at01eCopy.safetyHeading[language]}
            </h2>
          </div>

          <div className="at01e-safety-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 2xl:gap-6">
            {safety.map((feature) => (
              <div
                key={feature.id}
                style={{
                  padding: "clamp(1.3rem, 1.6vw, 2rem)",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.025) 100%)",
                  boxShadow:
                    "0 18px 52px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.06)",
                  backdropFilter: "blur(10px)",
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    width: "clamp(22px, 2.1vw, 32px)",
                    height: "clamp(22px, 2.1vw, 32px)",
                    borderRadius: "999px",
                    background:
                      "radial-gradient(circle, rgba(0,174,239,0.48) 0%, rgba(0,174,239,0.10) 58%, transparent 100%)",
                    marginBottom: "0.7rem",
                    boxShadow: "0 0 24px rgba(0,174,239,0.22)",
                  }}
                />

                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-lead)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.textMain,
                    marginBottom: "0.55rem",
                  }}
                >
                  {feature.title}
                </div>

                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 400,
                    fontSize: "var(--text-label)",
                    lineHeight: "var(--leading-control)",
                    color: COLORS.textSoft,
                    overflowWrap: "break-word",
                  }}
                >
                  {feature.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Power & Control */}
      <section
        className="relative at01e-technical-section"
        style={{
          background:
            "radial-gradient(circle at 18% 28%, rgba(124,140,255,0.13) 0%, transparent 28%), radial-gradient(circle at 80% 74%, rgba(0,174,239,0.12) 0%, transparent 30%), linear-gradient(180deg, #071322 0%, #0A1A2B 100%)",
        }}
      >
        <div className="w-full max-w-[94vw] 2xl:max-w-[1800px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="at01e-technical-grid">
            <div className="at01e-technical-intro">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
                    boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                    flexShrink: 0,
                  }}
                />

                <span
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accentLight,
                  }}
                >
                  {getLabel("Power & Control", "动力与控制", "Potencia y control", "القوة والتحكم", "Puissance et contrôle", "Potência e controle")}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize:
                    "var(--text-section)",
                  lineHeight: "var(--leading-heading)",
                  letterSpacing: 0,
                  textTransform,
                  color: COLORS.textMain,
                  marginBottom: "0.9rem",
                  overflowWrap: "break-word",
                }}
              >
                {getLabel(
                  "Electric Drive for City Routes",
                  "面向城市路线的电驱系统",
                  "Propulsión eléctrica para rutas urbanas",
                  "دفع كهربائي للمسارات الحضرية",
                  "Transmission électrique pour itinéraires urbains",
                  "Tração elétrica para rotas urbanas"
                )}
              </h2>

              <p
                style={{
                  maxWidth: "clamp(520px, 42vw, 760px)",
                  fontFamily: FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: "var(--text-body)",
                  lineHeight: "var(--leading-body)",
                  color: COLORS.textSoft,
                }}
              >
                {at01eCopy.powerIntro[language]}
              </p>
            </div>

            <div className="at01e-technical-cards at01e-power-grid grid grid-cols-1 sm:grid-cols-2">
              {power.map((spec, index) => (
                <div
                  key={spec.label}
                  style={{
                    background:
                      index % 2 === 0
                        ? "linear-gradient(180deg, rgba(0,174,239,0.14) 0%, rgba(255,255,255,0.035) 100%)"
                        : "linear-gradient(180deg, rgba(124,140,255,0.14) 0%, rgba(255,255,255,0.035) 100%)",
                    boxShadow:
                      "0 24px 60px rgba(0,0,0,0.20), inset 0 1px 0 rgba(255,255,255,0.07)",
                    minWidth: 0,
                  }}
                >
                  <div
                    className="at01e-power-title"
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: "var(--text-body)",
                      letterSpacing: 0,
                      textTransform,
                      color: COLORS.textMain,
                      marginBottom: "0.35rem",
                      overflowWrap: "break-word",
                    }}
                  >
                    <span className="at01e-power-mark" aria-hidden="true" />
                    <span>{spec.label}</span>
                  </div>

                  <div
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: "var(--text-label)",
                      color: COLORS.accentLight,
                      overflowWrap: "break-word",
                    }}
                  >
                    {spec.value}
                  </div>

                  {"note" in spec && (
                    <p className="at01e-power-note" style={{ fontSize: "var(--text-label)", lineHeight: "var(--leading-control)", color: COLORS.textSoft }}>
                      {spec.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Available Configurations */}
      <section
        className="relative at01e-technical-section"
        style={{
          background:
            "radial-gradient(circle at 76% 20%, rgba(0,174,239,0.12) 0%, transparent 30%), linear-gradient(180deg, #0A1A2B 0%, #071322 100%)",
        }}
      >
        <div className="w-full max-w-[94vw] 2xl:max-w-[1800px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="at01e-technical-grid">
            <div className="at01e-technical-intro">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
                    boxShadow: "0 0 16px rgba(0,174,239,0.6)",
                    flexShrink: 0,
                  }}
                />

                <span
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accentLight,
                  }}
                >
                  {at01eCopy.bodyEyebrow[language]}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 600,
                  fontSize:
                    "var(--text-section)",
                  lineHeight: "var(--leading-heading)",
                  letterSpacing: 0,
                  textTransform,
                  color: COLORS.textMain,
                  marginBottom: "0.9rem",
                  overflowWrap: "break-word",
                }}
              >
                {at01eCopy.bodyHeading[language]}
              </h2>

              <p
                style={{
                  maxWidth: "clamp(520px, 42vw, 760px)",
                  fontFamily: FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: "var(--text-body)",
                  lineHeight: "var(--leading-body)",
                  color: COLORS.textSoft,
                }}
              >
                {at01eCopy.bodyIntro[language]}
              </p>
              <a href="/store" className="product-action product-action-primary">
                {productLabels[language].enquire}
              </a>
            </div>

            <div className="at01e-technical-cards grid grid-cols-1 sm:grid-cols-2">
              {body.map((item, index) => (
                <div
                  key={item.label}
                  style={{
                    background:
                      index % 2 === 0
                        ? "linear-gradient(180deg, rgba(0,174,239,0.12) 0%, rgba(255,255,255,0.035) 100%)"
                        : "linear-gradient(180deg, rgba(124,140,255,0.12) 0%, rgba(255,255,255,0.035) 100%)",
                    boxShadow:
                      "0 20px 54px rgba(0,0,0,0.19), inset 0 1px 0 rgba(255,255,255,0.06)",
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: "var(--text-body)",
                      letterSpacing: 0,
                      textTransform,
                      color: COLORS.textMain,
                      marginBottom: "0.35rem",
                      overflowWrap: "break-word",
                    }}
                  >
                    {item.label}
                  </div>

                  <div
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 400,
                      fontSize: "var(--text-label)",
                      lineHeight: "var(--leading-control)",
                      color: COLORS.textSoft,
                      overflowWrap: "break-word",
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}

            </div>
          </div>
        </div>
      </section>

      <VehicleConfigurationNotice dark />
      <Footer />
    </main>
  );
}
