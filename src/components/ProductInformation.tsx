import { ArrowUpRight, Download } from "lucide-react";
import { useLanguage, type Language } from "../i18n/LanguageContext";
import "./ProductInformation.css";

export const productLabels: Record<Language, { overview: string; specifications: string; download: string; enquire: string }> = {
  en: { overview: "Overview", specifications: "Specifications", download: "Download specifications", enquire: "Make an enquiry" },
  zh: { overview: "车型概览", specifications: "产品参数", download: "下载产品参数", enquire: "提交咨询" },
  es: { overview: "Descripción", specifications: "Especificaciones", download: "Descargar especificaciones", enquire: "Enviar consulta" },
  ar: { overview: "نظرة عامة", specifications: "المواصفات", download: "تنزيل المواصفات", enquire: "إرسال استفسار" },
  fr: { overview: "Présentation", specifications: "Caractéristiques", download: "Télécharger les caractéristiques", enquire: "Faire une demande" },
  pt: { overview: "Visão geral", specifications: "Especificações", download: "Baixar especificações", enquire: "Enviar consulta" },
  vi: { overview: "Tổng quan", specifications: "Thông số kỹ thuật", download: "Tải thông số kỹ thuật", enquire: "Gửi yêu cầu tư vấn" },
};

export function ProductName({ text }: { text: string }) {
  return <>{text.split(/((?:AT01D|DPM1|EPM1|AT01E)(?: [68]×4)?|[68]×4)/g).map((part, index) =>
    /^(?:AT01D|DPM1|EPM1|AT01E|[68]×4)/.test(part)
      ? <bdi className="model-identifier" dir="ltr" key={index}>{part}</bdi>
      : /[\u3400-\u9fff]/.test(part) ? <span className="product-name-description" key={index}>{part}</span> : part
  )}</>;
}

export function ProductNavigation({ model, pdf }: { model: string; pdf: string }) {
  const { language } = useLanguage();
  const labels = productLabels[language];
  return (
    <nav className="product-navigation" aria-label={`${model} ${labels.overview}`}>
      <div className="product-navigation-inner">
        <strong className="model-identifier">{model}</strong>
        <div className="product-navigation-links">
          <a href="#overview">{labels.overview}</a>
          <a href="#specifications">{labels.specifications}</a>
          <a href={pdf} target="_blank" rel="noreferrer">
            <Download size={18} aria-hidden="true" />{labels.download}
          </a>
          <a href="/store" className="product-enquiry-link">
            {labels.enquire}<ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </nav>
  );
}

export function ProductSpecifications({ rows, dark = false }: {
  rows: { label: string; value: string }[];
  dark?: boolean;
}) {
  const { language } = useLanguage();
  return (
    <div id="specifications" className={`product-specifications${dark ? " product-specifications-dark" : ""}`}>
      <table>
        <caption>{productLabels[language].specifications}</caption>
        <tbody>
          {rows.map(({ label, value }, index) => (
            <tr key={index}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
