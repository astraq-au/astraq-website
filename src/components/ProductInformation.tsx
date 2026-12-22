import { ArrowUpRight, Download } from "lucide-react";
import { useEffect } from "react";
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

const configurationNotice: Record<Language, { title: string; body: string; contact: string }> = {
  en: {
    title: "Vehicle configuration",
    body: "As vehicles are updated, the images, descriptions and specifications shown here may differ from the vehicle supplied. For orders, refer to the model, equipment and technical specifications agreed with ASTRAQ.",
    contact: "Confirm the configuration before ordering",
  },
  zh: {
    title: "车辆配置说明",
    body: "车辆配置可能随车型更新而调整。网页图片、说明及技术参数仅供参考，实际交付以订购时双方确认的车型、配置及技术参数为准。",
    contact: "订购前联系 ASTRAQ 确认配置",
  },
  es: {
    title: "Configuración del vehículo",
    body: "Con las actualizaciones de los vehículos, las imágenes, descripciones y especificaciones de esta página pueden diferir del vehículo entregado. Para el pedido, consulte el modelo, el equipamiento y las especificaciones técnicas acordados con ASTRAQ.",
    contact: "Confirme la configuración antes de hacer el pedido",
  },
  ar: {
    title: "مواصفات المركبة عند الطلب",
    body: "مع تحديث المركبات، قد تختلف الصور والأوصاف والمواصفات المعروضة هنا عن المركبة التي ستتسلّمها. عند الطلب، يُرجع إلى الطراز والتجهيزات والمواصفات الفنية المتفق عليها مع ASTRAQ.",
    contact: "تأكّد من مواصفات المركبة قبل الطلب",
  },
  fr: {
    title: "Configuration du véhicule",
    body: "À mesure que les véhicules évoluent, les images, descriptions et caractéristiques présentées ici peuvent différer du véhicule livré. Pour toute commande, reportez-vous au modèle, aux équipements et aux caractéristiques techniques convenus avec ASTRAQ.",
    contact: "Confirmer la configuration avant de commander",
  },
  pt: {
    title: "Configuração do veículo",
    body: "Com as atualizações dos veículos, as imagens, descrições e especificações exibidas aqui podem diferir do veículo entregue. Para o pedido, considere o modelo, os equipamentos e as especificações técnicas acertados com a ASTRAQ.",
    contact: "Confirme a configuração antes de fazer o pedido",
  },
  vi: {
    title: "Thông tin cấu hình xe",
    body: "Khi mẫu xe được cập nhật, hình ảnh, mô tả và thông số trên trang này có thể khác với xe bàn giao. Khi đặt xe, hãy căn cứ vào mẫu xe, trang bị và thông số kỹ thuật đã thống nhất với ASTRAQ.",
    contact: "Xác nhận cấu hình trước khi đặt xe",
  },
};

export function ProductName({ text }: { text: string }) {
  return <>{text.split(/((?:AT01D|DPM1|EPM1|AT01E)(?: [68]×4)?|[68]×4)/g).map((part, index) =>
    /^(?:AT01D|DPM1|EPM1|AT01E|[68]×4)/.test(part)
      ? <bdi className="model-identifier" dir="ltr" key={index}>{part}</bdi>
      : /[\u3400-\u9fff]/.test(part) ? <span className="product-name-description" key={index}>{part}</span> : part
  )}</>;
}

export function ProductNavigation({ model, pdf, bodyOptionsLabel, downloadLabel }: {
  model: string;
  pdf: string;
  bodyOptionsLabel?: string;
  downloadLabel?: string;
}) {
  const { language } = useLanguage();
  const labels = productLabels[language];
  return (
    <nav className="product-navigation" aria-label={`${model} ${labels.overview}`}>
      <div className="product-navigation-inner">
        <strong className="model-identifier">{model}</strong>
        <div className="product-navigation-links">
          <a href="#overview">{labels.overview}</a>
          {bodyOptionsLabel && <a href="#body-options">{bodyOptionsLabel}</a>}
          <a href="#specifications">{labels.specifications}</a>
          <a href={pdf} target="_blank" rel="noreferrer">
            <Download size={18} aria-hidden="true" />{downloadLabel ?? labels.download}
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

export function VehicleConfigurationNotice({ dark = false }: { dark?: boolean }) {
  const { language, isRTL } = useLanguage();
  const notice = configurationNotice[language];

  useEffect(() => {
    if (window.location.hash !== "#vehicle-configuration") return;

    // The initial fragment can be resolved before React mounts the notice.
    document.getElementById("vehicle-configuration")?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  return (
    <div className={`vehicle-configuration-panel${dark ? " vehicle-configuration-panel-dark" : ""}`}>
      <div id="vehicle-configuration" className="product-configuration-note" role="note" lang={language} dir={isRTL ? "rtl" : "ltr"}>
        <p><strong>{notice.title}</strong></p>
        <p>{notice.body}</p>
        <a href="/store">{notice.contact}</a>
      </div>
    </div>
  );
}
