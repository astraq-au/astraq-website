import { ProductNavigation, ProductSpecifications, productLabels } from "../components/ProductInformation";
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

export default function ElectricLightTruckDetail() {
  const { language, isRTL } = useLanguage();
  const { highlights, rows, power, safety, body } = getAt01eSpecifications(language);

  const isZh = language === "zh";
  const isEs = language === "es";
  const isAr = language === "ar";
  const isFr = language === "fr";
  const isPt = language === "pt";
  const isVi = language === "vi";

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

  return (
    <main
      lang={language}
      dir={isRTL ? "rtl" : "ltr"}
      className="at01e-page min-h-screen overflow-hidden"
      style={{ fontFamily: FONT_FAMILY }}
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
                color: "var(--at01e-ink)",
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
                color: "var(--at01e-muted)",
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

      <div className="at01e-content">
        <dl className="at01e-metrics">
          {highlights.map(({ label, value, unit }) => (
            <div key={label} className="at01e-metric">
              <dt>{label}</dt>
              <dd><bdi dir="ltr">{value}{unit && <small> {unit}</small>}</bdi></dd>
            </div>
          ))}
        </dl>

        <section className="at01e-section at01e-split" aria-labelledby="at01e-features">
          <div className="at01e-section-intro">
            <h2 id="at01e-features">{getLabel(
              "Key features", "核心特点", "Características clave", "الميزات الرئيسية",
              "Caractéristiques clés", "Principais características", "Đặc điểm chính"
            )}</h2>
            <p>{at01eCopy.overview[language]}</p>
          </div>
          <ul className="at01e-features" role="list">
            {at01eCopy.features.map(feature => <li key={feature.en}>{feature[language]}</li>)}
          </ul>
        </section>

        <section className="at01e-section at01e-split" aria-labelledby="at01e-specifications-heading">
          <div className="at01e-section-intro">
            <h2 id="at01e-specifications-heading">{productLabels[language].specifications}</h2>
            <p>{at01eCopy.reference[language]}</p>
            <p className="at01e-range-note">{at01eCopy.rangeNote[language]}</p>
            <a href={SPEC_PDF} target="_blank" rel="noreferrer" className="at01e-text-link">
              {productLabels[language].download}
            </a>
          </div>
          <ProductSpecifications dark rows={rows} />
        </section>

        <section className="at01e-section" aria-labelledby="at01e-safety">
          <h2 id="at01e-safety">{at01eCopy.safetyHeading[language]}</h2>
          <ul className="at01e-safety-grid" role="list">
            {safety.map(({ id, title, description }) => (
              <li key={id} className="at01e-safety-card">
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="at01e-section at01e-split" aria-labelledby="at01e-power">
          <div className="at01e-section-intro">
            <h2 id="at01e-power">{getLabel(
              "Power & control", "动力与控制", "Potencia y control", "القوة والتحكم",
              "Puissance et contrôle", "Potência e controle", "Động lực và điều khiển"
            )}</h2>
            <p>{at01eCopy.powerIntro[language]}</p>
          </div>
          <dl className="at01e-detail-list">
            {power.map(spec => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>
                  {spec.value}
                  {"note" in spec && <p>{spec.note}</p>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="at01e-section at01e-split" aria-labelledby="at01e-body">
          <div className="at01e-section-intro">
            <h2 id="at01e-body">{at01eCopy.bodyEyebrow[language]}</h2>
            <p>{at01eCopy.bodyIntro[language]}</p>
            <a href="/store" className="at01e-text-link">{productLabels[language].enquire}</a>
          </div>
          <dl className="at01e-detail-list">
            {body.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <Footer />
    </main>
  );
}
