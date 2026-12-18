import { ProductNavigation, ProductSpecifications, ProductName, VehicleConfigurationNotice, productLabels } from "../components/ProductInformation";
/**
 * DieselTruckDetail Page
 * ASTRAQ Diesel Mixer Truck — Light Homepage Matched Style
 * English / Chinese / Spanish / Arabic supported
 */

import Footer from "../components/Footer";
import { DieselHeroMedia, DieselProductPhoto } from "../components/DieselTruckMedia";
import { useLanguage } from "../i18n/LanguageContext";
import { translateVi } from "../i18n/vietnameseFallback";
import { AT01D_MEDIA } from "../lib/at01dMedia";

import { FONT_FAMILY } from "../lib/typography";

const SPEC_PDF = "/specifications/AT01D-specification.pdf";

const COLORS = {
  pageBg: "#F5F7FA",
  sectionBg: "#FFFFFF",
  sectionBgAlt: "#EEF2F6",

  cardBg: "rgba(255,255,255,0.86)",
  cardBgStrong: "rgba(255,255,255,0.96)",

  border: "rgba(15,23,42,0.12)",
  borderSoft: "rgba(15,23,42,0.08)",

  textMain: "#1f283e",
  textSoft: "rgba(15,23,42,0.72)",
  textMuted: "rgba(15,23,42,0.54)",

  accent: "#1671b2",
  accentSoft: "rgba(22,119,168,0.10)",
  accentStrong: "rgba(22,119,168,0.16)",
  accentBorder: "rgba(22,119,168,0.32)",
};

const keyHighlights = [
  {
    value: "8×4",
    zhValue: "8×4",
    esValue: "8×4",
    arValue: "8×4",
    label: "Drive Configuration",
    zhLabel: "驱动形式",
    esLabel: "Configuración de tracción",
    arLabel: "نظام الدفع",
    frLabel: "Configuration de transmission",
    ptLabel: "Configuração de tração",
  },
  {
    value: "32T",
    zhValue: "32吨",
    esValue: "32 t",
    arValue: "32 طن",
    frValue: "32 t",
    ptValue: "32 t",
    label: "Gross Vehicle Mass",
    zhLabel: "车辆总质量",
    esLabel: "Masa bruta del vehículo",
    arLabel: "الوزن الإجمالي للمركبة",
    frLabel: "Masse totale du véhicule",
    ptLabel: "Massa bruta do veículo",
  },
  {
    value: "265 KW",
    zhValue: "265千瓦",
    esValue: "265 kW",
    arValue: "265 كيلوواط",
    frValue: "265 kW",
    ptValue: "265 kW",
    label: "Cummins Engine",
    zhLabel: "康明斯发动机",
    esLabel: "Motor Cummins",
    arLabel: "محرك كمنز",
    frLabel: "Moteur Cummins",
    ptLabel: "Motor Cummins",
  },
  {
    value: "12-Speed",
    zhValue: "12挡",
    esValue: "12 marchas",
    arValue: "12 سرعة",
    frValue: "12 rapports",
    ptValue: "12 marchas",
    label: "Automated Transmission",
    zhLabel: "自动变速箱",
    esLabel: "Transmisión automatizada",
    arLabel: "ناقل حركة آلي",
    frLabel: "Transmission automatisée",
    ptLabel: "Transmissão automatizada",
  },
];

const quickSpecs = [
  {
    label: "Application",
    zhLabel: "应用场景",
    esLabel: "Aplicación",
    arLabel: "الاستخدام",
    value: "Concrete Mixer Cab & Chassis",
    zhValue: "混凝土搅拌车底盘",
    esValue: "Cabina y chasis para hormigonera",
    arValue: "كابينة وشاسيه شاحنة خلط الخرسانة",
  },
  {
    label: "Kerb Weight",
    zhLabel: "整备质量",
    esLabel: "Masa en vacío",
    arLabel: "الوزن الفارغ",
    frLabel: "Poids à vide",
    ptLabel: "Peso em ordem de marcha",
    viLabel: "Khối lượng không tải",
    value: "8,790 kg",
    zhValue: "8,790 kg",
    esValue: "8,790 kg",
    arValue: "8,790 كجم",
    frValue: "8,790 kg",
    ptValue: "8,790 kg",
    viValue: "8,790 kg",
  },
  {
    label: "Engine",
    zhLabel: "发动机",
    esLabel: "Motor",
    arLabel: "المحرك",
    value: "Cummins L9EVIE360",
    zhValue: "康明斯 L9EVIE360",
    esValue: "Cummins L9EVIE360",
    arValue: "كمنز L9EVIE360",
  },
  {
    label: "Displacement",
    zhLabel: "发动机排量",
    esLabel: "Cilindrada",
    arLabel: "سعة المحرك",
    value: "8.9 L",
    zhValue: "8.9 升",
    esValue: "8.9 L",
    arValue: "8.9 لتر",
  },
  {
    label: "Power",
    zhLabel: "最大功率",
    esLabel: "Potencia",
    arLabel: "القوة",
    value: "265 kW @ 1900 rpm",
    zhValue: "265 千瓦 @ 1900 rpm",
    esValue: "265 kW @ 1900 rpm",
    arValue: "265 كيلوواط @ 1900 دورة/دقيقة",
  },
  {
    label: "Torque",
    zhLabel: "最大扭矩",
    esLabel: "Par máximo",
    arLabel: "العزم",
    value: "1700 N·m @ 1100–1500 rpm",
    zhValue: "1700 N·m @ 1100–1500 rpm",
    esValue: "1700 N·m @ 1100–1500 rpm",
    arValue: "1700 نيوتن·متر @ 1100–1500 دورة/دقيقة",
  },
  {
    label: "Gearbox",
    zhLabel: "变速箱",
    esLabel: "Caja de cambios",
    arLabel: "علبة التروس",
    value: "FAST F12JZ20A · 12-speed AMT",
    zhValue: "法士特 F12JZ20A · 12挡 AMT",
    esValue: "FAST F12JZ20A · AMT de 12 marchas",
    arValue: "FAST F12JZ20A · AMT بـ 12 سرعة",
  },
  {
    label: "Wheelbase",
    zhLabel: "轴距",
    esLabel: "Distancia entre ejes",
    arLabel: "قاعدة العجلات",
    value: "1800 + 3000 + 1350 mm",
    zhValue: "1800 + 3000 + 1350 mm",
    esValue: "1800 + 3000 + 1350 mm",
    arValue: "1800 + 3000 + 1350 مم",
  },
  {
    label: "Dimensions",
    zhLabel: "整车尺寸",
    esLabel: "Dimensiones",
    arLabel: "الأبعاد",
    value: "8615 × 2500 × 3200 mm",
    zhValue: "8615 × 2500 × 3200 mm",
    esValue: "8615 × 2500 × 3200 mm",
    arValue: "8615 × 2500 × 3200 مم",
  },
  {
    label: "Cabin",
    zhLabel: "驾驶室",
    esLabel: "Cabina",
    arLabel: "الكابينة",
    value: "Right-hand drive · Flat roof · 1 bed",
    zhValue: "右舵 · 平顶 · 单卧铺",
    esValue: "Volante a la derecha · Techo plano · 1 litera",
    arValue: "مقود يمين · سقف مسطح · سرير واحد",
  },
  {
    label: "Fuel Tank",
    zhLabel: "燃油箱容积",
    esLabel: "Depósito de combustible",
    arLabel: "خزان الوقود",
    value: "250 L",
    zhValue: "250 升",
    esValue: "250 L",
    arValue: "250 لتر",
  },
];

const safetyFeatures = [
  {
    value: "ABS + ESC",
    zhValue: "ABS 防抱死制动 + ESC 车身稳定",
    esValue: "ABS + ESC",
    arValue: "ABS + ESC",
  },
  {
    value: "AEBS",
    zhValue: "AEBS 自动紧急制动",
    esValue: "AEBS",
    arValue: "AEBS",
  },
  {
    value: "LDWS",
    zhValue: "LDWS 车道偏离预警",
    esValue: "LDWS",
    arValue: "LDWS",
  },
  {
    value: "FCW",
    zhValue: "FCW 前碰撞预警",
    esValue: "FCW",
    arValue: "FCW",
  },
];

export default function DieselTruckDetail() {
  const { language } = useLanguage();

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

  const buttonLetterSpacing = isZh || isAr ? "0.04em" : isEs ? "0.035em" : "0.06em";

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="diesel-detail-page min-h-screen"
      style={{
        background: COLORS.pageBg,
        color: COLORS.textMain,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Hero Banner */}
      <section id="overview"
        dir={isRtl ? "rtl" : "ltr"}
        className="diesel-truck-hero at01d-hero relative overflow-hidden flex items-center"
        style={{
          background: COLORS.sectionBg,
        }}
      >
        <DieselHeroMedia
          src={AT01D_MEDIA.heroScene}
          alt={isZh ? "行驶在公路上的 ASTRAQ AT01D 8×4 混凝土搅拌车" : "ASTRAQ AT01D 8×4 concrete mixer truck on the road"}
          width={1899}
          height={828}
        />

        <div className="diesel-hero-copy relative z-10 w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <h1
            className="diesel-hero-title"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 700,
              lineHeight: "var(--leading-heading)",
              letterSpacing: 0,
              textTransform,
              color: COLORS.textMain,
              marginTop: "clamp(0.5rem, 1vw, 1rem)",
              marginBottom: "clamp(1.3rem, 2vw, 2.6rem)",
              textShadow: "0 12px 32px rgba(255,255,255,0.45)",
            }}
          >
            {<ProductName text={getLabel(
              "AT01D 8×4 Mixer",
              "AT01D 8×4 柴油搅拌车",
              "AT01D hormigonera 8×4",
              "AT01D شاحنة خلط 8×4",
              "AT01D malaxeur 8×4",
              "AT01D betoneira 8×4"
            )} />}
          </h1>

          <p
            className="diesel-hero-subtitle"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 600,
              lineHeight: "var(--leading-body)",
              letterSpacing: 0,
              textTransform,
              color: COLORS.textMain,
              marginBottom: "clamp(2rem, 3vw, 3.8rem)",
            }}
          >
            {getLabel("Euro 6", "欧六排放", "Euro 6", "يورو 6", "Euro 6", "Euro 6")}
          </p>

          <div
            className="diesel-hero-actions flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
            style={{
              marginTop: "clamp(1rem, 1.6vw, 2rem)",
            }}
          >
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
      </section>

      <ProductNavigation model="AT01D" pdf={SPEC_PDF} />

      {/* Key Highlights */}
      <section
        style={{
          borderTop: `1px solid ${COLORS.borderSoft}`,
          borderBottom: `1px solid ${COLORS.borderSoft}`,
          padding: "clamp(3.5rem, 5.2vw, 7rem) 0",
          background: "linear-gradient(180deg, #FFFFFF 0%, #EEF2F6 100%)",
        }}
      >
        <div className="w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <div className="at01d-highlights diesel-highlights grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
            {keyHighlights.map((item, index) => (
              <div
                key={item.label}
                className="text-center"
                style={{
                  textAlign: isRtl ? "right" : "left",
                  borderRight:
                    !isRtl && index < keyHighlights.length - 1
                      ? `1px solid ${COLORS.borderSoft}`
                      : "none",
                  borderLeft:
                    isRtl && index < keyHighlights.length - 1
                      ? `1px solid ${COLORS.borderSoft}`
                      : "none",
                  paddingLeft: index > 0 ? "clamp(0rem, 2.2vw, 4rem)" : "0",
                  paddingRight:
                    index < keyHighlights.length - 1
                      ? "clamp(0rem, 2.2vw, 4rem)"
                      : "0",
                  minWidth: 0,
                }}
              >
                <div
                  className="at01d-highlight-value diesel-highlight-value"
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize:
                      "var(--text-metric)",
                    lineHeight: "var(--leading-heading)",
                    color: COLORS.textMain,
                    letterSpacing: 0,
                    whiteSpace: "nowrap",
                  }}
                >
                  {getLabel(
                    item.value,
                    item.zhValue,
                    item.esValue,
                    item.arValue,
                    item.frValue ?? item.value,
                    item.ptValue ?? item.value
                  )}
                </div>

                <div
                  className="at01d-highlight-label diesel-highlight-label"
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: "var(--text-caption)",
                    letterSpacing: 0,
                    textTransform,
                    color: COLORS.accent,
                    marginTop: "0.75rem",
                    lineHeight: "var(--leading-caption)",
                    overflowWrap: "break-word",
                  }}
                >
                  {getLabel(
                    item.label,
                    item.zhLabel,
                    item.esLabel,
                    item.arLabel,
                    item.frLabel,
                    item.ptLabel
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specification Preview */}
      <section
        style={{
          padding: "clamp(5rem, 7.6vw, 10rem) 0",
          background:
            "linear-gradient(180deg, #F5F7FA 0%, #FFFFFF 52%, #EEF2F6 100%)",
        }}
      >
        <div className="w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <div
            className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.1fr)_minmax(460px,0.9fr)] gap-10 lg:gap-14 xl:gap-16 2xl:gap-20 items-stretch"
            style={{
              minWidth: 0,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="flex items-center gap-4 mb-7">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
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
                    color: COLORS.accent,
                    lineHeight: "var(--leading-caption)",
                  }}
                >
                  {getLabel(
                    "Key Specification",
                    "核心参数",
                    "Especificaciones clave",
                    "المواصفات الرئيسية",
                    "Spécifications clés",
                    "Especificações principais"
                  )}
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
                  marginBottom: "clamp(2.2rem, 3.2vw, 4rem)",
                  maxWidth: "none",
                  whiteSpace: "normal",
                  overflowWrap: "break-word",
                }}
              >
                <span className="inline">
                  {getLabel(
                    "Built for Mixer Duty",
                    "为搅拌运输工况打造",
                    "Diseñado para trabajos de hormigonera",
                    "مصمم لعمليات خلط الخرسانة",
                    "Conçu pour les opérations de malaxage",
                    "Construído para operação de betoneira"
                  )}
                </span>
              </h2>

              <DieselProductPhoto
                src={AT01D_MEDIA.mixerScene}
                alt={isZh ? "ASTRAQ AT01D 8×4 搅拌车俯视图，可见白色搅拌筒和后部爬梯" : "Elevated view of the ASTRAQ AT01D 8×4 with a white mixer drum and rear ladder"}
                width={1448}
                height={1086}
              />
            </div>

            <div className="product-specification-panel">
              <ProductSpecifications rows={quickSpecs.map(spec => ({label: getLabel(
                        spec.label,
                        spec.zhLabel,
                        spec.esLabel,
                        spec.arLabel,
                        spec.frLabel,
                        spec.ptLabel,
                        spec.viLabel
                      ), value: getLabel(
                        spec.value,
                        spec.zhValue,
                        spec.esValue,
                        spec.arValue,
                        spec.frValue,
                        spec.ptValue,
                        spec.viValue
                      )}))} />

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
          </div>
        </div>
      </section>

      {/* Safety */}
      <section
        style={{
          padding: "clamp(4.2rem, 6.6vw, 8.5rem) 0",
          background: "linear-gradient(180deg, #FFFFFF 0%, #EEF2F6 100%)",
          borderTop: `1px solid ${COLORS.borderSoft}`,
        }}
      >
        <div className="w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
          <div
            className="grid grid-cols-1 xl:grid-cols-[minmax(0,0.9fr)_minmax(520px,1.1fr)] gap-10 lg:gap-14 2xl:gap-20 items-center"
            style={{
              minWidth: 0,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="flex items-center gap-4 mb-7">
                <span
                  className="block h-px"
                  style={{
                    width: "clamp(34px, 3vw, 64px)",
                    background: COLORS.accent,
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
                    color: COLORS.accent,
                    lineHeight: "var(--leading-caption)",
                  }}
                >
                  {getLabel(
                    "Safety Systems",
                    "安全系统",
                    "Sistemas de seguridad",
                    "أنظمة السلامة",
                    "Systèmes de sécurité",
                    "Sistemas de segurança"
                  )}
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
                  maxWidth: "none",
                  whiteSpace: "normal",
                  overflowWrap: "break-word",
                }}
              >
                <span className="inline">
                  {getLabel(
                    "Ready for Modern Fleets",
                    "满足现代车队安全运营需求",
                    "Preparado para flotas modernas",
                    "جاهز لأساطيل النقل الحديثة",
                    "Prêt pour les flottes modernes",
                    "Pronto para frotas modernas"
                  )}
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 2xl:gap-x-10 gap-y-6 2xl:gap-y-8">
              {safetyFeatures.map((feature) => (
                <div
                  key={feature.value}
                  style={{
                    border: `1px solid ${COLORS.accentBorder}`,
                    padding: isEs
                      ? "clamp(1rem, 1.5vw, 1.6rem)"
                      : "clamp(1.2rem, 2vw, 2rem)",
                    minHeight: isEs ? "clamp(92px, 5.6vw, 128px)" : "auto",
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(245,247,250,0.88) 100%)",
                    boxShadow: "0 18px 48px rgba(15,23,42,0.08)",
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: "var(--text-label)",
                      lineHeight: "var(--leading-control)",
                      letterSpacing: 0,
                      color: COLORS.textMain,
                      overflowWrap: "break-word",
                      wordBreak: "normal",
                    }}
                  >
                    {getLabel(
                      feature.value,
                      feature.zhValue,
                      feature.esValue,
                      feature.arValue
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 480px) {
          .at01d-highlights { column-gap: 16px; }
          .at01d-highlight-value { font-size: 28px !important; line-height: 1.2 !important; white-space: normal !important; letter-spacing: 0; }
          .at01d-highlight-label { font-size: 14px !important; letter-spacing: 0; }
        }
        @media (max-width: 360px) {
          .at01d-highlight-value { font-size: 26px !important; }
        }
      `}</style>
      <VehicleConfigurationNotice />
      <Footer />
    </main>
  );
}
