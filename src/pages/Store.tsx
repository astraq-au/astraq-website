/**
 * ASTRAQ Store Page
 * Design: Light grey-blue contact page with a responsive enquiry form
 * Content: Store enquiry form only
 * English / Chinese / Spanish / Arabic / French / Portuguese supported
 */

import { useRef, useState, type FormEvent } from "react";
import { ExternalLink, LoaderCircle, Mail, MapPin, Send } from "lucide-react";
import Footer from "../components/Footer";
import { SHOW_AI_CONTENT } from "../siteConfig";
import { useLanguage } from "../i18n/LanguageContext";
import { translateVi } from "../i18n/vietnameseFallback";
import { documentLabels, PRIVACY_PATH } from "../lib/siteDocuments";
import { intelligentDrivingLabels } from "../i18n/intelligentDriving";
import { createStoreEnquiryPayload, EnquirySubmissionError, sendStoreEnquiry, STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_FORM_ENDPOINT } from "../lib/storeEnquiry";
import "./Store.css";

export default function Store() {
  const { language } = useLanguage();
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [submissionError, setSubmissionError] = useState<EnquirySubmissionError["code"] | null>(null);
  const validationError = submissionError === "validation";
  const inFlight = useRef(false);
  const isSubmitting = submissionStatus === "sending";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    inFlight.current = true;
    setSubmissionError(null);
    setSubmissionStatus("sending");

    try {
      const enquiry = {
        formData,
        language,
        pageUrl: `${window.location.origin}${window.location.pathname}`,
      };
      const submitter = (event.nativeEvent as SubmitEvent).submitter;
      if (submitter instanceof HTMLButtonElement && submitter.value === "alternative") {
        // A normal browser POST lets FormSubmit show any required verification.
        // Copy before disabling controls; disabled fields are omitted from forms.
        const payload = createStoreEnquiryPayload(enquiry);
        const alternativeForm = document.createElement("form");
        alternativeForm.method = "POST";
        alternativeForm.action = STORE_ENQUIRY_FORM_ENDPOINT;
        alternativeForm.hidden = true;
        for (const [name, value] of Object.entries(payload)) {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = value;
          alternativeForm.append(input);
        }
        document.body.append(alternativeForm);
        try {
          alternativeForm.submit();
        } finally {
          alternativeForm.remove();
          setSubmissionStatus("idle");
        }
        return;
      }
      await sendStoreEnquiry(enquiry);
      form.reset();
      setSubmissionStatus("success");
    } catch (error) {
      setSubmissionError(error instanceof EnquirySubmissionError ? error.code : "delivery");
      setSubmissionStatus("error");
    } finally {
      inFlight.current = false;
    }
  };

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
    fr: string,
    pt: string,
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
      dir={isRtl ? "rtl" : "ltr"}
      className="store-page min-h-screen"
    >
      <section className="store-contact-section">
        <div className="store-contact-layout">
          <aside className="store-contact-info">
            <p className="store-company">ASTRAQ</p>
            <h1>
              {getLabel(
                "Contact Us",
                "联系我们",
                "Contáctenos",
                "تواصل معنا",
                "Contactez-nous",
                "Fale Conosco"
              )}
            </h1>

            <p className="store-contact-description">
              {getLabel(
                "Tell us what you are interested in, and our team will get back to you shortly.",
                "请告诉我们您关注的产品或合作需求，我们的团队会尽快与您联系。",
                "Cuéntenos qué le interesa y nuestro equipo se pondrá en contacto con usted pronto.",
                "أخبرنا بما تهتم به، وسيتواصل معك فريقنا قريبًا.",
                "Dites-nous ce qui vous intéresse, et notre équipe vous recontactera rapidement.",
                "Conte-nos no que você tem interesse, e nossa equipe entrará em contato em breve."
              )}
            </p>
            <a className="store-email" href={`mailto:${STORE_ENQUIRY_EMAIL}`}>
              <Mail size={21} aria-hidden="true" className="shrink-0" />
              <span>{STORE_ENQUIRY_EMAIL}</span>
            </a>
          </aside>

          <div className="store-form-panel">
              <h2>
                {getLabel(
                  "Send us a Message",
                  "提交咨询信息",
                  "Envíenos un mensaje",
                  "أرسل لنا رسالة",
                  "Envoyez-nous un Message",
                  "Envie-nos uma Mensagem"
                )}
              </h2>

              <p className="store-form-description">
                {getLabel(
                  "Please leave your details below. We will contact you with product availability and purchase information.",
                  "请在下方留下您的联系信息。我们会根据您的产品兴趣提供后续沟通和采购信息。",
                  "Deje sus datos a continuación. Nos pondremos en contacto con usted con información sobre disponibilidad y compra.",
                  "يرجى ترك بياناتك أدناه. سنتواصل معك بشأن توفر المنتج ومعلومات الشراء.",
                  "Veuillez laisser vos coordonnées ci-dessous. Nous vous contacterons avec les informations de disponibilité et d'achat.",
                  "Deixe seus dados abaixo. Entraremos em contato com informações sobre disponibilidade e compra."
                )}
              </p>

              <form
                action={STORE_ENQUIRY_FORM_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                aria-busy={isSubmitting}
                onChange={() => {
                  if (!inFlight.current) setSubmissionStatus("idle");
                }}
              >
                <fieldset disabled={isSubmitting} className="store-fieldset">
                <div hidden aria-hidden="true">
                  <input type="text" name="_honey" tabIndex={-1} autoComplete="off" />
                </div>
                {/* Name */}
                <div className="store-field">
                  <label htmlFor="name" className="store-field-label">
                    {getLabel("Name *", "姓名 *", "Nombre *", "الاسم *", "Nom *", "Nome *")}
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    placeholder={getLabel(
                      "Your full name",
                      "请输入您的姓名",
                      "Su nombre completo",
                      "اسمك الكامل",
                      "Votre nom complet",
                      "Seu nome completo"
                    )}
                    required
                    className="store-control"
                  />
                </div>

                {/* Email */}
                <div className="store-field">
                  <label
                    htmlFor="email"
                    className="store-field-label"
                  >
                    {getLabel("Email *", "邮箱 *", "Correo electrónico *", "البريد الإلكتروني *", "E-mail *", "E-mail *")}
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    placeholder={getLabel(
                      "your.email@company.com",
                      "your.email@company.com",
                      "su.email@empresa.com",
                      "your.email@company.com",
                      "votre.email@entreprise.com",
                      "seu.email@empresa.com"
                    )}
                    required
                    className="store-control"
                  />
                </div>

                {/* Company */}
                <div className="store-field">
                  <label
                    htmlFor="company"
                    className="store-field-label"
                  >
                    {getLabel("Company", "公司", "Empresa", "الشركة", "Entreprise", "Empresa")}
                  </label>

                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    maxLength={160}
                    placeholder={getLabel(
                      "Your company name",
                      "请输入公司名称",
                      "Nombre de su empresa",
                      "اسم شركتك",
                      "Nom de votre entreprise",
                      "Nome da sua empresa"
                    )}
                    className="store-control"
                  />
                </div>

                {/* Product Interest */}
                <div className="store-field">
                  <label
                    htmlFor="product"
                    className="store-field-label"
                  >
                    {getLabel(
                      "Product Interest *",
                      "感兴趣的产品 *",
                      "Producto de interés *",
                      "المنتج محل الاهتمام *",
                      "Produit d'intérêt *",
                      "Produto de interesse *"
                    )}
                  </label>

                  <select
                    id="product"
                    name="product"
                    required
                    className="store-control"
                    defaultValue={new URLSearchParams(window.location.search).get("product") === "intelligent-driving" ? "intelligent-driving" : ""}
                  >
                    <option value="" disabled style={{ color: "#111" }}>
                      {getLabel(
                        "Select a product",
                        "请选择产品",
                        "Seleccione un producto",
                        "اختر منتجًا",
                        "Sélectionner un produit",
                        "Selecione um produto"
                      )}
                    </option>

                    <option value="diesel-truck" style={{ color: "#111" }}>
                      {getLabel("Diesel Truck", "柴油卡车", "Camión diésel", "شاحنة ديزل", "Camion diesel", "Caminhão a diesel")}
                    </option>

                    <option value="electric-truck" style={{ color: "#111" }}>
                      {getLabel("Electric Truck", "电动卡车", "Camión eléctrico", "شاحنة كهربائية", "Camion électrique", "Caminhão elétrico")}
                    </option>

                    <option value="solar-energy" style={{ color: "#111" }}>
                      {getLabel(
                        "Solar-Storage-Charging Station",
                        "光储充一体化站",
                        "Estación solar-almacenamiento-carga",
                        "محطة الطاقة الشمسية والتخزين والشحن",
                        "Station solaire-stockage-recharge",
                        "Estação solar-armazenamento-recarga"
                      )}
                    </option>

                    {SHOW_AI_CONTENT && (
                      <>
                        <option value="humanoid-robot" style={{ color: "#111" }}>
                          {getLabel(
                            "ET-H Humanoid Robot",
                            "ET-H 人形机器人",
                            "Robot humanoide ET-H",
                            "روبوت بشري الشكل ET-H",
                            "Robot humanoïde ET-H",
                            "Robô humanoide ET-H"
                          )}
                        </option>

                      </>
                    )}

                    <option value="intelligent-driving" style={{ color: "#111" }}>
                      {intelligentDrivingLabels[language]}
                    </option>

                    <option value="other" style={{ color: "#111" }}>
                      {getLabel("Other", "其他", "Otro", "أخرى", "Autre", "Outro")}
                    </option>
                  </select>
                </div>

                {/* Message */}
                <div className="store-field store-field-wide">
                  <label
                    htmlFor="message"
                    className="store-field-label"
                  >
                    {getLabel("Message *", "留言 *", "Mensaje *", "الرسالة *", "Message *", "Mensagem *")}
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    maxLength={5000}
                    placeholder={getLabel(
                      "Tell us about your enquiry...",
                      "请简单说明您的需求...",
                      "Cuéntenos sobre su consulta...",
                      "أخبرنا عن استفسارك...",
                      "Parlez-nous de votre demande...",
                      "Conte-nos sobre sua consulta..."
                    )}
                    required
                    rows={6}
                    className="store-control store-message"
                  />
                </div>

                {/* Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="store-submit"
                >
                  {isSubmitting
                    ? <LoaderCircle size={19} aria-hidden="true" className="animate-spin motion-reduce:animate-none shrink-0" />
                    : <Send size={19} aria-hidden="true" className="shrink-0" />}
                  {isSubmitting ? getLabel(
                    "Sending...", "正在提交...", "Enviando...", "جارٍ الإرسال...",
                    "Envoi en cours...", "Enviando...", "Đang gửi..."
                  ) : getLabel(
                    "Send Enquiry",
                    "提交咨询",
                    "Enviar consulta",
                    "إرسال الاستفسار",
                    "Envoyer la Demande",
                    "Enviar Consulta"
                  )}
                </button>
                </fieldset>

                {submissionStatus === "success" && (
                  <p role="status" className="store-status store-status-success">
                    {getLabel(
                      "Your enquiry has been submitted. Our team will contact you shortly.",
                      "您的咨询已提交，我们的团队会尽快与您联系。",
                      "Su consulta se ha enviado. Nuestro equipo se pondrá en contacto con usted pronto.",
                      "تم إرسال استفسارك. سيتواصل معك فريقنا قريبًا.",
                      "Votre demande a été envoyée. Notre équipe vous contactera prochainement.",
                      "Sua consulta foi enviada. Nossa equipe entrará em contato em breve.",
                      "Yêu cầu của bạn đã được gửi. Đội ngũ của chúng tôi sẽ sớm liên hệ với bạn."
                    )}
                  </p>
                )}
                {submissionStatus === "error" && (
                  <p role="alert" className="store-status store-status-error">
                    {validationError ? getLabel(
                      "Please complete the required fields with a valid email and a non-empty message.",
                      "请填写完整的必填信息，并确认邮箱格式正确、姓名和留言不是空白。",
                      "Complete los campos obligatorios con un correo válido y un mensaje no vacío.",
                      "يرجى إكمال الحقول المطلوبة ببريد إلكتروني صالح ورسالة غير فارغة.",
                      "Veuillez remplir les champs obligatoires avec un e-mail valide et un message non vide.",
                      "Preencha os campos obrigatórios com um e-mail válido e uma mensagem não vazia.",
                      "Vui lòng điền đủ thông tin bắt buộc, email hợp lệ và nội dung tin nhắn."
                    ) : submissionError === "activation" ? getLabel(
                      "Message delivery is not ready yet. Your details are still here. Please email us directly:",
                      "在线留言暂未开通，已保留您填写的信息。请直接发送邮件至：",
                      "El envío de mensajes aún no está disponible. Sus datos se han conservado. Escríbanos directamente:",
                      "إرسال الرسائل غير متاح بعد. تم الاحتفاظ ببياناتك. يرجى مراسلتنا مباشرة عبر:",
                      "L'envoi de messages n'est pas encore disponible. Vos données sont conservées. Écrivez-nous directement :",
                      "O envio de mensagens ainda não está disponível. Seus dados foram mantidos. Escreva-nos diretamente:",
                      "Tính năng gửi tin nhắn chưa sẵn sàng. Thông tin của bạn vẫn được giữ lại. Vui lòng gửi email trực tiếp đến:"
                    ) : getLabel(
                      "We could not confirm submission. Your details are still here. Please try again or email us:",
                      "暂时无法确认提交结果，已保留您填写的信息。请稍后重试，或直接发送邮件至：",
                      "No pudimos confirmar el envío. Sus datos se han conservado. Inténtelo de nuevo o escríbanos:",
                      "تعذر تأكيد الإرسال. تم الاحتفاظ ببياناتك. حاول مجددًا أو راسلنا عبر:",
                      "L'envoi n'a pas pu être confirmé. Vos données sont conservées. Réessayez ou écrivez-nous :",
                      "Não foi possível confirmar o envio. Seus dados foram mantidos. Tente novamente ou escreva para:",
                      "Chưa thể xác nhận việc gửi. Thông tin của bạn vẫn được giữ lại. Hãy thử lại hoặc gửi email đến:"
                    )}
                    {!validationError && <>{" "}<a href={`mailto:${STORE_ENQUIRY_EMAIL}`} className="underline break-all">{STORE_ENQUIRY_EMAIL}</a></>}
                    {!validationError && (
                      <button type="submit" name="delivery-method" value="alternative" className="store-alternative-submit" disabled={isSubmitting}>
                        {getLabel(
                          "Use alternative form (verification may be required)",
                          "使用备用表单发送（可能需要完成验证）",
                          "Usar formulario alternativo (puede requerir verificación)",
                          "استخدام النموذج البديل (قد يتطلب التحقق)",
                          "Utiliser le formulaire alternatif (vérification possible)",
                          "Usar formulário alternativo (pode exigir verificação)",
                          "Dùng biểu mẫu khác (có thể cần xác minh)"
                        )}
                      </button>
                    )}
                  </p>
                )}
                <p className="store-privacy">
                  {getLabel(
                    "Your details are processed by FormSubmit to deliver this enquiry and used by ASTRAQ to respond.",
                    "您的资料经 FormSubmit 处理并转交 ASTRAQ，仅用于回复本次咨询。",
                    "FormSubmit procesa sus datos para entregar esta consulta y ASTRAQ los utiliza para responder.",
                    "تُعالج بياناتك عبر FormSubmit لإيصال الاستفسار وتستخدمها ASTRAQ للرد عليك.",
                    "Vos données sont traitées par FormSubmit pour transmettre cette demande et par ASTRAQ pour y répondre.",
                    "Seus dados são processados pelo FormSubmit para entregar esta consulta e usados pela ASTRAQ para responder.",
                    "Thông tin của bạn được FormSubmit xử lý để chuyển yêu cầu và được ASTRAQ sử dụng để phản hồi."
                  )}{" "}
                  <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer" className="underline">
                    ASTRAQ {documentLabels[language].privacy}
                  </a>{" · "}
                  <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noreferrer" className="underline">
                    FormSubmit {getLabel("Privacy", "隐私说明", "Privacidad", "الخصوصية", "Confidentialité", "Privacidade", "Quyền riêng tư")}
                  </a>
                </p>
              </form>
          </div>

          <section className="store-office" aria-labelledby="store-office-heading">
            <h2 id="store-office-heading">
              <MapPin size={21} aria-hidden="true" className="shrink-0" />
              {getLabel(
                "Company address", "公司地址", "Dirección de la empresa", "عنوان الشركة",
                "Adresse de l'entreprise", "Endereço da empresa", "Địa chỉ công ty"
              )}
            </h2>
            <address className="store-office-address" lang="en-AU" dir="ltr">
              Suite 2, Level 50<br />
              525 Collins Street<br />
              Melbourne VIC 3000, Australia
            </address>
            <a
              className="store-office-map"
              href="https://www.google.com/maps/search/?api=1&query=Suite%202%2C%20Level%2050%2C%20525%20Collins%20Street%2C%20Melbourne%20VIC%203000%2C%20Australia"
              target="_blank"
              rel="noopener noreferrer"
            >
              {getLabel(
                "View on map", "在地图中查看", "Ver en el mapa", "عرض على الخريطة",
                "Voir sur la carte", "Ver no mapa", "Xem trên bản đồ"
              )}
              <ExternalLink size={16} aria-hidden="true" className="shrink-0" />
            </a>
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
}
