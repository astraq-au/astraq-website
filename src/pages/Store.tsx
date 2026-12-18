import { useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, LoaderCircle, Mail, MapPin, Send } from "lucide-react";
import Footer from "../components/Footer";
import { SHOW_AI_CONTENT } from "../siteConfig";
import { useLanguage } from "../i18n/LanguageContext";
import { translateVi } from "../i18n/vietnameseFallback";
import { documentLabels, PRIVACY_PATH } from "../lib/siteDocuments";
import { intelligentDrivingLabels } from "../i18n/intelligentDriving";
import { RESEND_SECONDS } from "../lib/alliance";
import { postStore, storeTrial } from "../lib/storeClient";
import { STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_ENDPOINT, type StoreError, type StorePreview } from "../lib/storeEnquiry";
import "./Store.css";

export default function Store() {
  const { language } = useLanguage();
  const [busy, setBusy] = useState<"code" | "enquire" | null>(null);
  const [error, setError] = useState<StoreError | null>(null);
  const [codeError, setCodeError] = useState<StoreError | null>(null);
  const [success, setSuccess] = useState(false);
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState<StorePreview>();
  const email = useRef<HTMLInputElement>(null);
  const code = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const isSubmitting = busy === "enquire";

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  function resetVerification() {
    if (code.current) code.current.value = "";
    setSeconds(0);
    setSent(false);
    setPreview(undefined);
  }

  async function sendCode() {
    if (inFlight.current || seconds || !email.current?.reportValidity()) return;
    const address = email.current.value.trim();
    const honey = new FormData(email.current.form!).get("_honey");
    inFlight.current = true;
    setBusy("code");
    setCodeError(null);
    setSuccess(false);
    setError(null);
    const problem = await postStore({ action: "code", email: address, _honey: String(honey ?? "") }, setPreview);
    inFlight.current = false;
    setBusy(null);
    if (email.current?.value.trim() !== address) return;
    if (problem) {
      setCodeError(problem);
      return;
    }
    setSent(true);
    setSeconds(RESEND_SECONDS);
    if (code.current) {
      code.current.value = "";
      code.current.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (inFlight.current || !form.reportValidity()) return;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    if (!text("name") || !text("message")) {
      setError("validation");
      return;
    }
    inFlight.current = true;
    setError(null);
    setSuccess(false);
    setBusy("enquire");
    setCodeError(null);
    const problem = await postStore({
      action: "enquire", email: text("email"), code: text("code"), name: text("name"),
      company: text("company"), product: text("product"), message: text("message"),
      language, _honey: text("_honey"),
    }, setPreview);
    inFlight.current = false;
    setBusy(null);
    if (problem) {
      setError(problem);
      if (problem === "invalidCode") requestAnimationFrame(() => code.current?.select());
      return;
    }
    form.reset();
    setSeconds(0);
    setSent(false);
    setSuccess(true);
  }

  const isZh = language === "zh";
  const errorMessage: Record<StoreError, string> = isZh ? {
    validation: "请检查必填信息和邮箱地址，姓名及留言不能为空。",
    invalidCode: "验证码不正确或已失效，请重试或重新获取验证码。",
    rateLimit: "验证码请求过于频繁，请稍后再试。",
    unavailable: "邮箱验证服务暂不可用，请稍后重试。",
    delivery: "暂时无法确认提交结果，已保留留言。如需重试，请重新获取验证码。",
  } : {
    validation: "Check your email address and complete all required fields.",
    invalidCode: "The code is incorrect or has expired. Try again or request a new code.",
    rateLimit: "Too many code requests. Please try again later.",
    unavailable: "Email verification is temporarily unavailable. Please try again later.",
    delivery: "We couldn't confirm delivery. Your message is still here. Request a new code before retrying.",
  };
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

  const pageTitle = getLabel(
    "Contact Us", "联系我们", "Contáctenos", "تواصل معنا", "Contactez-nous", "Fale Conosco"
  );

  useEffect(() => {
    const previous = document.title;
    document.title = pageTitle + " | ASTRAQ";
    return () => { document.title = previous; };
  }, [pageTitle]);

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="store-page min-h-screen"
    >
      <section className="store-contact-section">
        <div className="store-contact-layout">
          <aside className="store-contact-info">
            <p className="store-company">ASTRAQ</p>
            <h1>{pageTitle}</h1>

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
                action={STORE_ENQUIRY_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                aria-busy={!!busy}
                onChange={() => {
                  if (inFlight.current) return;
                  setSuccess(false);
                  setError(null);
                  setCodeError(null);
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

                <div className="store-field store-field-wide">
                  <label htmlFor="email" className="store-field-label">
                    {isZh ? "邮箱 *" : "Email *"}
                  </label>
                  <div className="store-email-row">
                    <input
                      id="email" name="email" ref={email} type="email" required autoComplete="email"
                      maxLength={254} pattern=".+@.+\..+" placeholder="your.email@company.com"
                      className="store-control" readOnly={busy === "code"}
                      onChange={resetVerification} aria-describedby="store-code-status"
                    />
                    <button type="button" className="store-send-code" onClick={sendCode}
                      disabled={!!busy || seconds > 0}>
                      {busy === "code" ? (isZh ? "发送中…" : "Sending…")
                        : sent ? (isZh ? "重新发送" : "Resend") : (isZh ? "获取验证码" : "Send code")}
                      {seconds > 0 && " (" + seconds + "s)"}
                    </button>
                  </div>
                  <div id="store-code-status" aria-live="polite">
                    {storeTrial ? (
                      <p className="store-code-hint">
                        {isZh ? "本地试填，不发送邮件。" : "Local test only. No email will be sent."}{" "}
                        {preview && "code" in preview && (
                          <>{isZh ? "测试码 " : "Test code "}<strong data-trial-code>{preview.code}</strong></>
                        )}
                      </p>
                    ) : sent && !error && !codeError && (
                      <p className="store-code-hint">
                        {isZh ? "验证码已发送，请在 10 分钟内输入。" : "Check your inbox. The code is valid for 10 minutes."}
                      </p>
                    )}
                    {codeError && (
                      <p role="alert" className="store-code-error">{codeError === "delivery" ? (isZh ? "验证码发送失败，请稍后重试。" : "Could not send the code. Please try again.") : errorMessage[codeError]}</p>
                    )}
                  </div>
                </div>

                <div className="store-field">
                  <label htmlFor="store-code" className="store-field-label">
                    {isZh ? "邮箱验证码 *" : "Verification code *"}
                  </label>
                  <input
                    id="store-code" ref={code} name="code" required type="text" inputMode="numeric"
                    pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" dir="ltr"
                    placeholder={isZh ? "请输入 6 位验证码" : "6-digit code"} className="store-control"
                    aria-invalid={error === "invalidCode"} aria-describedby="store-code-status"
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
                  disabled={!!busy}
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

                {success && storeTrial && preview && "to" in preview && (
                  <div role="status" className="store-status store-status-success">
                    {isZh ? "本地试填成功，未发送邮件。" : "Local test complete. No email was sent."}
                    <details>
                      <summary>{isZh ? "预览模拟咨询邮件" : "Preview test enquiry"}</summary>
                      <p>{preview.to}</p>
                      <pre className="whitespace-pre-wrap break-words font-sans">{preview.text}</pre>
                    </details>
                  </div>
                )}
                {success && !storeTrial && (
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
                {error && (
                  <p role="alert" className="store-status store-status-error">{errorMessage[error]}</p>
                )}
                <p className="store-privacy">
                  {isZh
                    ? "提交前请验证邮箱。ASTRAQ 通过 Resend 发送验证码并接收咨询。"
                    : "Please verify your email before submitting. ASTRAQ uses Resend to deliver codes and enquiries."}{" "}
                  <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer" className="underline">
                    ASTRAQ {documentLabels[language].privacy}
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
