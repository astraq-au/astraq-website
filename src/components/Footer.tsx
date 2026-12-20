import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { aiLabels, aiNavigationLinks } from "../lib/aiNavigation";
import { ALLIANCE_PATH, allianceLabels } from "../lib/allianceNavigation";
import { aboutLinkProps, SUPPLIER_PATH, supplierLabels } from "../lib/aboutNavigation";
import { documentLabels, MANUAL_PDF, PRIVACY_PATH } from "../lib/siteDocuments";
import { truckModels } from "../lib/truckModels";
import { MELBOURNE_ADDRESS } from "../siteConfig";
import "./Footer.css";

const footerText = {
  en: {
    navigation: "Quick Links", home: "Home", trucks: "Heavy Truck", energy: "Energy System", store: "Contact Us",
    models: "Truck Models", about: "About Us", company: "Company Overview", news: "News",
    rights: "All rights reserved.", slogan: "Future Mobility",
  },
  zh: {
    navigation: "快速导航", home: "首页", trucks: "重型卡车", energy: "能源系统", store: "联系我们",
    models: "卡车系列", about: "关于我们", company: "公司简介", news: "新闻",
    rights: "版权所有。", slogan: "未来出行",
  },
  es: {
    navigation: "Enlaces rápidos", home: "Inicio", trucks: "Camiones pesados", energy: "Sistemas de energía", store: "Contáctenos",
    models: "Modelos de camiones", about: "Sobre nosotros", company: "La empresa", news: "Noticias",
    rights: "Todos los derechos reservados.", slogan: "Movilidad del futuro",
  },
  ar: {
    navigation: "روابط سريعة", home: "الرئيسية", trucks: "الشاحنات الثقيلة", energy: "نظام الطاقة", store: "تواصل معنا",
    models: "طرازات الشاحنات", about: "من نحن", company: "نبذة عن الشركة", news: "الأخبار",
    rights: "جميع الحقوق محفوظة.", slogan: "التنقل المستقبلي",
  },
  fr: {
    navigation: "Accès rapide", home: "Accueil", trucks: "Poids lourds", energy: "Systèmes énergétiques", store: "Contactez-nous",
    models: "Modèles de camions", about: "À propos", company: "Notre entreprise", news: "Actualités",
    rights: "Tous droits réservés.", slogan: "Mobilité du futur",
  },
  pt: {
    navigation: "Links rápidos", home: "Início", trucks: "Caminhões pesados", energy: "Sistemas de energia", store: "Fale Conosco",
    models: "Modelos de caminhões", about: "Sobre nós", company: "A empresa", news: "Notícias",
    rights: "Todos os direitos reservados.", slogan: "Mobilidade do futuro",
  },
  vi: {
    navigation: "Liên kết nhanh", home: "Trang chủ", trucks: "Xe tải hạng nặng", energy: "Hệ thống năng lượng", store: "Liên hệ",
    models: "Các mẫu xe tải", about: "Giới thiệu", company: "Về công ty", news: "Tin tức",
    rights: "Đã đăng ký bản quyền.", slogan: "Di chuyển tương lai",
  },
};

export default function Footer({ logoHref = "/" }: { logoHref?: string }) {
  const { language } = useLanguage();
  const copy = footerText[language];
  const documents = documentLabels[language];
  const groups = [
    {
      title: copy.navigation,
      links: [
        { href: logoHref, label: copy.home },
        { href: "/#products", label: copy.trucks },
        { href: "/products/solar-charging-station", label: copy.energy },
        { href: "/store", label: copy.store },
      ],
    },
    {
      title: copy.models,
      links: truckModels.map(model => ({
        href: model.learnLink,
        label: (
          <>
            <bdi dir="ltr">{model.name}</bdi>{" "}
            <span className="footer-model-name">{model.shortName[language]}</span>
          </>
        ),
      })),
    },
    {
      title: aiLabels[language],
      links: aiNavigationLinks.map(link => ({ href: link.href, label: link.labels[language] })),
    },
    {
      title: copy.about,
      links: [
        { href: "/about", label: copy.company },
        { href: "/news", label: copy.news },
        { href: ALLIANCE_PATH, label: allianceLabels[language] },
        { href: SUPPLIER_PATH, label: supplierLabels[language] },
      ],
    },
  ];

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-directory">
          <a href={logoHref} className="footer-logo">
            <img src="/astraq-logo.png" alt="ASTRAQ" width="666" height="375" />
          </a>
          <nav aria-label={copy.navigation}>
            {groups.map(({ title, links }) => (
              <section key={title}>
                <h2>{title}</h2>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <a {...aboutLinkProps(href)}>
                        {label}
                        {href === SUPPLIER_PATH && <ArrowUpRight size={15} aria-hidden="true" />}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>

        <div className="footer-info">
          <div>
            <div className="footer-documents">
              <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer">{documents.privacy}</a>
              <a href={language === "zh" ? MANUAL_PDF + "#page=4" : MANUAL_PDF}
                target="_blank" rel="noopener noreferrer" type="application/pdf">
                {documents.manual}
                {language !== "en" && language !== "zh" && <small dir="ltr"> EN / 中文</small>}
              </a>
            </div>
            <p>© {new Date().getFullYear()} ASTRAQ. {copy.rights}</p>
          </div>
          <div className="footer-location">
            <p>{copy.slogan}</p>
            <address lang="en-AU">{MELBOURNE_ADDRESS}</address>
          </div>
        </div>
      </div>
    </footer>
  );
}
