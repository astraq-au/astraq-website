import { useLayoutEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { SHOW_AI_CONTENT } from "../siteConfig";
import { useLanguage, type Language } from "../i18n/LanguageContext";
import { translateVi } from "../i18n/vietnameseFallback";
import { truckDescription, truckModels, truckRangeName, type TruckModel } from "../lib/truckModels";
import { productLabels } from "./ProductInformation";

const rangeTitle: Record<Language, string> = {
  en: "Our truck range", zh: "卡车系列", es: "Nuestra gama de camiones",
  ar: "مجموعة شاحناتنا", fr: "Notre gamme de camions", pt: "Nossa linha de caminhões", vi: "Dòng xe tải của chúng tôi",
};

const commonText: Record<
  Language,
  {
    learnMore: string;
    aboutUs: string;
    brandTitle: string;
    brandSubtitle: string;
    brandAiSubtitle: string;
  }
> = {
  en: {
    learnMore: "Learn More",
    aboutUs: "About Us",
    brandTitle: "Built for the Next Era",
    brandSubtitle: "Clean energy · Intelligent mobility",
    brandAiSubtitle: "AI systems",
  },
  zh: {
    learnMore: "了解更多",
    aboutUs: "关于我们",
    brandTitle: "面向下一个时代",
    brandSubtitle: "清洁能源 · 智能交通",
    brandAiSubtitle: "AI 系统",
  },
  es: {
    learnMore: "Más Información",
    aboutUs: "Sobre Nosotros",
    brandTitle: "Diseñado para la Próxima Era",
    brandSubtitle: "ENERGÍA LIMPIA · MOVILIDAD INTELIGENTE",
    brandAiSubtitle: "SISTEMAS IA",
  },
  ar: {
    learnMore: "اعرف المزيد",
    aboutUs: "من نحن",
    brandTitle: "مصمم للعصر القادم",
    brandSubtitle: "طاقة نظيفة · تنقل ذكي",
    brandAiSubtitle: "أنظمة ذكاء اصطناعي",
  },
  fr: {
    learnMore: "En Savoir Plus",
    aboutUs: "À Propos",
    brandTitle: "Conçu pour la Prochaine Ère",
    brandSubtitle: "ÉNERGIE PROPRE · MOBILITÉ INTELLIGENTE",
    brandAiSubtitle: "SYSTÈMES IA",
  },
  pt: {
    learnMore: "Saiba Mais",
    aboutUs: "Sobre Nós",
    brandTitle: "Construído para a Próxima Era",
    brandSubtitle: "ENERGIA LIMPA · MOBILIDADE INTELIGENTE",
    brandAiSubtitle: "SISTEMAS DE IA",
  },
  vi: {
    learnMore: "Tìm Hiểu Thêm",
    aboutUs: "Giới Thiệu",
    brandTitle: "Kiến Tạo Kỷ Nguyên Tiếp Theo",
    brandSubtitle: "NĂNG LƯỢNG SẠCH · DI CHUYỂN THÔNG MINH",
    brandAiSubtitle: "HỆ THỐNG AI",
  },
};

const solarStation = {
  name: {
    en: "Clean Energy Infrastructure",
    zh: "清洁能源基础设施",
    es: "Infraestructura de Energía Limpia",
    ar: "بنية تحتية للطاقة النظيفة",
    fr: "Infrastructure d'Énergie Propre",
    pt: "Infraestrutura de Energia Limpa",
  },
  description: {
    en: "Integrated solar generation, battery storage, and charging services for commercial transport.",
    zh: "将太阳能发电、电池储能和商用车充电集成在同一座电站。",
    es: "Generación solar, almacenamiento en baterías y servicios de carga integrados para el transporte comercial.",
    ar: "توليد شمسي وتخزين بطاريات وخدمات شحن متكاملة لدعم النقل التجاري.",
    fr: "Production solaire, stockage par batterie et services de recharge intégrés pour le transport commercial.",
    pt: "Geração solar, armazenamento em baterias e serviços de recarga integrados para transporte comercial.",
  },
  title: {
    en: "Solar-Storage-Charging Integrated Station",
    zh: "光储充一体化电站",
    es: "Estación Integrada de Energía Solar, Almacenamiento y Carga",
    ar: "محطة متكاملة للطاقة الشمسية والتخزين والشحن",
    fr: "Station Intégrée Solaire, Stockage et Recharge",
    pt: "Estação Integrada de Energia Solar, Armazenamento e Recarga",
  },
  image: "/Solar-Charging-Station.png",
  learnLink: "/products/solar-charging-station",
};

const solarCards = [
  {
    metric: {
      en: "5 MW",
      zh: "5 兆瓦",
      es: "5MW",
      ar: "5 ميجاواط",
      fr: "5MW",
      pt: "5MW",
    },
    label: {
      en: "Solar Generation Capacity",
      zh: "太阳能发电容量",
      es: "Capacidad de Generación Solar",
      ar: "قدرة التوليد الشمسي",
      fr: "Capacité de Production Solaire",
      pt: "Capacidade de Geração Solar",
    },
  },
  {
    metric: {
      en: "11 MWh",
      zh: "11 兆瓦时",
      es: "11MWh",
      ar: "11 ميجاواط ساعة",
      fr: "11MWh",
      pt: "11MWh",
    },
    label: {
      en: "Battery Storage Capacity",
      zh: "电池储能容量",
      es: "Capacidad de Almacenamiento",
      ar: "سعة تخزين البطارية",
      fr: "Capacité de Stockage",
      pt: "Capacidade de Armazenamento",
    },
  },
  {
    metric: {
      en: "20 years",
      zh: "20 年",
      es: "20 años",
      ar: "20 سنة",
      fr: "20 ans",
      pt: "20 anos",
    },
    label: {
      en: "Design Life",
      zh: "设计寿命",
      es: "Vida Útil de Diseño",
      ar: "العمر التصميمي",
      fr: "Durée de Vie Conçue",
      pt: "Vida Útil de Projeto",
    },
  },
  {
    metric: {
      en: "PV + BESS",
      zh: "光伏 + 储能",
      es: "FV + BESS",
      ar: "PV + BESS",
      fr: "PV + BESS",
      pt: "FV + BESS",
    },
    label: {
      en: "Integrated Energy System",
      zh: "系统配置",
      es: "Sistema Energético Integrado",
      ar: "نظام طاقة متكامل",
      fr: "Système Énergétique Intégré",
      pt: "Sistema de Energia Integrado",
    },
  },
];

const BRAND_BANNER = "/images/trucks/brand-banner-at01d-mixer.svg";

function getLocalizedText(
  labels: Partial<Record<Language, string>> & { en: string },
  language: Language
) {
  return labels[language] || (language === "vi" ? translateVi(labels.en) : labels.en);
}

function ModelDescription({ model, language }: { model: TruckModel; language: Language }) {
  if (language !== "en" && language !== "zh") return <span>{truckDescription(model, language)}</span>;
  return (
    <span className="home-model-description">
      <bdi dir="ltr">{model.drive}</bdi>{" "}{truckRangeName(model, language)}
    </span>
  );
}

function ProductSelector() {
  const { language, isRTL } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeModel = truckModels[activeIndex];

  return (
    <section id="products" className="home-section home-trucks" aria-labelledby="truck-heading">
      <div className="home-wrap home-showroom" dir={isRTL ? "rtl" : "ltr"}>
        <h2 id="truck-heading" className="home-heading">{rangeTitle[language]}</h2>
        <nav className="home-models" aria-labelledby="truck-heading">
          {truckModels.map((model, index) => (
            <a
              key={model.name}
              href={model.learnLink}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              data-preview={index === activeIndex}
            >
              <bdi className="model-identifier" dir="ltr">{model.name}</bdi>
              <ModelDescription model={model} language={language} />
              <ChevronRight size={18} aria-hidden="true" />
            </a>
          ))}
        </nav>
        <figure id="home-truck" className="home-truck" aria-live="polite" aria-atomic="true">
          <a href={activeModel.learnLink}>
            <img
              key={activeModel.image}
              src={activeModel.image}
              alt={activeModel.name + " " + truckDescription(activeModel, language)}
              style={{ transform: "scale(" + activeModel.imageScale + ")" }}
            />
          </a>
          <figcaption>
            <bdi className="model-identifier" dir="ltr">{activeModel.name}</bdi>
            <ModelDescription model={activeModel} language={language} />
          </figcaption>
        </figure>
        <div className="home-actions">
          <a href={activeModel.learnLink} className="home-primary">
            {commonText[language].learnMore}<ArrowRight size={18} aria-hidden="true" />
          </a>
          <a href={activeModel.buyLink} className="home-link">
            {productLabels[language].enquire}<ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SolarStationSection() {
  const { language, isRTL } = useLanguage();
  const title = getLocalizedText(solarStation.title, language);
  return (
    <section id="energy" className="home-section home-energy" aria-labelledby="energy-heading">
      <div className="home-wrap home-station" dir={isRTL ? "rtl" : "ltr"}>
        <a className="home-station-photo" href={solarStation.learnLink}>
          <img src={solarStation.image} alt={title} loading="lazy" />
        </a>
        <div className="home-energy-copy">
          <p className="home-energy-label">{getLocalizedText(solarStation.name, language)}</p>
          <h2 id="energy-heading" className="home-heading">{title}</h2>
          <p className="home-energy-description">{getLocalizedText(solarStation.description, language)}</p>
        </div>
        <dl className="home-energy-data">
          {solarCards.map(card => (
            <div key={card.label.en}>
              <dt>{getLocalizedText(card.label, language)}</dt>
              <dd>{getLocalizedText(card.metric, language)}</dd>
            </div>
          ))}
        </dl>
        <a className="home-link" href={solarStation.learnLink}>
          {commonText[language].learnMore}<ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function BrandAboutBanner() {
  const { language, isRTL } = useLanguage();
  const copy = commonText[language];
  return (
    <section className="home-about" aria-labelledby="home-about-title">
      <img src={BRAND_BANNER} alt="" loading="lazy" />
      <div className="home-wrap" dir={isRTL ? "rtl" : "ltr"}>
        <h2 id="home-about-title" className="home-heading">{copy.brandTitle}</h2>
        <p>{copy.brandSubtitle}{SHOW_AI_CONTENT && " · " + copy.brandAiSubtitle}</p>
        <a href="/about" className="home-link">
          {copy.aboutUs}<ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export default function ProductsSection() {
  // Cross-page links can arrive before React has rendered the target.
  useLayoutEffect(() => {
    const { hash } = window.location;
    if (hash === "#products" || hash === "#energy") {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    }
  }, []);

  return (
    <>
      <ProductSelector />
      <SolarStationSection />
    </>
  );
}
