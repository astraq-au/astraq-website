import { PASSWORD_RANGE } from "../lib/supplierPassword.js";

export const noticeUpdated = "2026-12-21";
export const noticeVersion = `${noticeUpdated}.3`;

const zh = {
  updated: "更新日期",
  contents: "章节目录",
  top: "返回须知开头",
  principles: "澳大利亚隐私原则（英文）",
  complaints: "查看 OAIC 隐私投诉指引",
  summary: "请使用工作邮箱注册并设置密码。注册后，您可以登录平台，分次填写供应商调查表并上传资质文件。确认提交调查表后，ASTRAQ 才会开始审核。",
  sections: {
    scope: [
      "适用范围与个人信息",
      "本须知适用于访问 ASTRAQ 供应商平台、注册账号、填写调查表或就供货事宜与我们联系的企业代表、个体经营者和业务联系人。下文的“我们”指 ASTRAQ。您可以通过文末的电子邮箱或邮寄地址联系我们。",
      "如果页面标有“本机试用”，账号和调查资料仅保存在运行试用服务的电脑上，验证码在页面显示，系统不会发送邮件。试用时请使用虚构资料、示例文件及独立的测试密码。",
      "个人信息是关于身份已知或可合理识别的个人的信息或意见。公司名称和产品目录通常只涉及企业，但具名工作邮箱、联系人姓名，以及能识别个体经营者的商号或地址，也可能属于个人信息。",
      "本须知补充 ASTRAQ 网站《隐私政策》。在澳大利亚《1988 年隐私法》（联邦）适用的范围内，我们依照该法及其附表 1 所列的《澳大利亚隐私原则》（APPs）处理个人信息。「联系我们」和「售后服务商加盟」页面各有独立表单，相关资料的处理方式请参阅网站《隐私政策》。",
    ],
    authority: [
      "企业授权与他人信息",
      "请在贵企业授权范围内填写资料，核对企业登记名称、注册地和供货范围。以个体经营者身份联系时，请优先使用业务联系方式。对外介绍产品或服务时，请确保您有权分享相关内容。",
      "如指定同事或代理人为联系人，请先向本人说明联系目的，提供本须知并取得授权。请勿填写无关人员的资料。如果有人将您列为联系人，您可以直接向我们询问信息来源、要求更正或说明您已不再负责该业务。",
      "本页面面向企业业务联系人，无需提供儿童或其他未成年人的资料。如您或您监护的未成年人的信息被误发给我们，请尽快联系 ASTRAQ，以便我们核实并妥善处理。",
    ],
    fields: [
      "填写哪些信息及其用途",
      "公司全称、注册国家或地区和企业注册号用于识别企业。请按登记资料填写。澳大利亚企业可填写 ABN 或 ACN，请勿填写个人税号（TFN）。",
      "主交易币种用于说明报价偏好。供应商类型、卡车类型及供应品类用于说明供货范围。您还可以补充主要产品或服务。",
      "联系人姓名、电话和工作邮箱用于业务沟通。工作邮箱也是登录账号，用于接收注册和重置密码的验证码及审核结果通知。请使用您有权使用且能持续收信的邮箱。",
      "请填写标有星号的必填项。缺少必要资料时，您可能无法注册或提交调查表。您仍可浏览公开页面或另行咨询。",
    ],
    agreement: [
      "同意须知与注册账号",
      "勾选下方选项表示您已阅读本须知，同意按本须知所述方式处理相关资料，并确认有权提供这些资料。您可以不勾选并返回供应商平台。勾选不代表订阅营销邮件、授权其他用途或放弃隐私权利。",
      "请求验证码时，系统会处理您的邮箱及用于限制重复请求的技术信息，即使您最终没有注册。请在 10 分钟内使用对应的六位验证码。注册成功后，平台会保存企业资料、联系人信息、注册时间及您同意的须知版本。",
      `请设置 ${PASSWORD_RANGE} 个字符的独立密码，至少包含 1 个英文大写字母、1 个英文小写字母、1 个数字（0–9）和 1 个特殊符号（如 !、@、# 或 $）。平台保存加盐处理后的密码哈希值，不保存明文密码。忘记密码时，请通过注册邮箱验证身份并设置新密码。重置成功后，原有登录会话失效。`,
    ],
    survey: [
      "调查表、产品资料与审核",
      "注册后请登录填写企业地址、成立时间、组织形式、员工人数、经营范围、近年营业收入和主要业务联系人等信息，供我们了解企业及供货能力。银行名称、户名及账号末四位均为选填。请勿提供完整银行账号。",
      "请提供企业注册证明。零部件供应商还需填写 1 至 12 项产品资料和主营产品销售情况，并提供质量和环境管理相关资质。请按实际经营国家或地区选择证书，列表中没有的可选择“其他”并填写证书原名。非生产供应商可自愿提供设备或产品资料。仅提供服务的企业可跳过此项。",
      "每项产品请填写名称和用途，上传 1 张 JPG、JPEG、PNG 或 WebP 实物照片，并填写 1 至 20 行技术参数。每行须填写参数名称和数值或范围，单位、标准或备注选填。型号或零件号选填，可另附 1 份技术规格书。资质证明和规格书均支持上述图片格式及 PDF、DOCX、XLSX，规格书还支持 PPTX。每份文件不超过 10 MB，请先遮盖与审核无关的个人信息。",
      "资料不齐时也可暂存，日后登录继续填写。上传产品附件前，平台会自动暂存调查表。删除产品前，请先移除该产品的附件。",
      "授权审核人员登录后可查看注册资料。草稿和退回修改中的调查表及附件在审核后台不可见。每次正式提交或重新提交后，审核人员可在平台查阅资料和附件。系统还会将企业注册资料、调查表填写内容（包括联系人和财务信息）及附件名称发送至 ASTRAQ 授权采购邮箱。退回修改不会撤回已发送的邮件。邮件不含密码、验证码或附件原件。发给供应商的审核通知不含产品资料或具体审核意见。",
      "您可以登录查看审核状态和反馈。收到修改要求时，请按反馈补充资料并重新提交。注册、提交调查表或通过审核均不代表 ASTRAQ 已向贵企业下单或与其签订采购合同。",
    ],
    enquiries: [
      "主动联系及后续采购沟通",
      "如您另行发送电子邮件，我们会收到发件人姓名、邮箱、发送时间、邮件正文及您选择附上的文件。我们使用这些资料了解供货意向、转交相关业务人员、回复问题并跟进沟通。",
      "我们通常直接向您了解情况。若贵企业或获授权的代表提供您的联系方式，我们会采取合理措施，在收集前或收集时向您说明资料来源及用途。若当时无法做到，我们会在收集后尽快告知。",
      "一般问题可在可行时匿名或使用化名咨询。若缺少有效回复地址或必要的企业信息，我们可能无法回复或确认应由谁跟进。",
      "如双方进一步讨论具体项目，我们可能需要核对企业登记资料、产品规格、资质或认证。届时会说明需要哪些材料、用途及提供渠道。若法律要求或授权收集某项个人信息，我们会在适用时指出具体依据。需要另行同意的事项会单独征求您的同意。",
    ],
    sensitive: [
      "敏感信息、证件与商业保密",
      "供应商注册、调查表和一般供货咨询无需提供健康状况、族裔、宗教信仰、工会会籍、生物识别资料或犯罪记录等敏感信息。如确有必要收集敏感信息，我们会先说明原因并取得本人同意，法律允许的例外情况除外。",
      "请勿在表单、附件或邮件中提供护照、驾照、个人税号（TFN）、完整银行账号或支付卡信息。密码和验证码只应输入平台指定的验证栏，请勿与任何人分享。请勿发送未获授权的设计图、客户名单、未公开报价或受保密协议限制的资料。",
      "发送文件前，请检查批注、隐藏工作表和文件属性并遮盖无关内容。收到未经请求的个人信息后，我们会评估能否依法收集。对不能收集的信息，我们会在合法且合理的情况下尽快销毁或去标识化。",
    ],
    browser: [
      "网站访问、Cookie 与浏览器存储",
      "即使您没有填写表单，加载网页和字体时，网站托管商 Vercel 和 Google Fonts 也可能收到 IP 地址、浏览器类型、请求时间及所请求的网址等技术信息。系统使用根据邮箱和 IP 地址生成的摘要限制重复发码和登录尝试。",
      "网站使用浏览器本地存储记住语言选择。登录后，平台使用有效期最长为 8 小时的 HttpOnly Cookie 保存随机会话标识。禁用 Cookie 可能导致无法保持登录状态。清除浏览器数据不会删除已保存的账号、调查表或附件。",
      "浏览器的自动填充、历史记录或恢复标签页功能可能另行保留信息。使用共用设备时，请勿保存密码，结束后请主动退出登录。通过外部链接访问其他网站时，请查看对方的隐私说明。",
    ],
    sharing: [
      "谁可以接触资料及何时对外披露",
      "我们按工作需要限制资料的访问范围。您发来的供货咨询可能由负责采购、产品技术或客户联络的人员处理。举例来说，技术人员可能需要查看产品规格，回复人员则需要您的联系方式。",
      "正式平台由 Vercel 托管并处理网站请求。平台将账号、企业资料、调查表、产品和资质附件、审核记录和登录会话加密后保存在 Upstash Redis 中。未完成上传的临时文件分块会在写入后 10 分钟内过期。Resend 负责投递验证码、审核通知以及发往采购邮箱的提交资料。涉及合规审查或争议时，我们可能在必要范围内向法律顾问、审计人员或有权机关提供有关记录。",
      "我们仅为收集时说明的目的使用或披露个人信息。其他用途须取得您的同意或有适用法律允许的依据。即使发生业务转让或重组，也会先评估披露的必要性和合法性。本次勾选不会授权我们公开联系人名单或向第三方出售个人资料。",
    ],
    overseas: [
      "澳大利亚境外处理与披露",
      "网站托管、数据存储、字体加载和邮件服务可能涉及澳大利亚境外的服务器或支持人员。例如，网站托管商 Vercel 可能在美国处理网站访问相关的技术信息。其他处理地点因服务、配置及访问位置而异。您可联系我们询问与某项服务有关的接收方及所在国家。",
      "在适用《澳大利亚隐私原则》第 8 项且没有法定例外时，我们会在披露前采取合理措施，确保境外接收方按相关原则处理个人信息，并依法对其处理行为承担相应责任。勾选本须知不会免除我们的跨境披露责任。",
    ],
    retention: [
      "记录保存与清理",
      "账号资料、暂存和提交的调查表、产品和资质附件及审核记录会在退出登录后保留，用于后续填报、审核及采购沟通。验证码摘要最多保留 10 分钟，请求频率计数最多保留 1 小时。需要删除账号或相关资料时，请通过文末联系方式提出请求。",
      "邮件及附件的保存时间取决于业务跟进、争议处理及法定记录保存要求。网站访问及安全日志的保存时间由相应服务及其设置决定。您可以说明联系时间和业务事项，向我们查询具体记录的保留情况。",
      "当我们不再需要为任何获准用途保留个人信息，且没有适用的法定保存义务、法院或仲裁庭命令等例外时，我们会采取合理措施销毁资料或去除可识别个人身份的内容。",
    ],
    security: [
      "信息安全与数据泄露处理",
      "我们会根据资料的性质和风险采取合理的技术及管理措施，限制无关人员访问，防止误用、干扰、遗失、擅自查阅、更改或披露。普通邮件可能误投或被转发。涉及付款或变更收款账户的请求，请通过已知且独立的联系方式核实。",
      "如怀疑邮件误发、资料外泄或有人冒用贵企业身份，请立即告知我们发生时间、涉及的邮箱和资料类别。请勿为说明问题而再次发送完整的敏感资料。我们会核查事件，尽快控制影响，评估可能造成的损害并采取补救措施。",
      "若适用澳大利亚法定数据泄露通报制度（NDB），我们会在评估时考虑已采取的补救措施。若泄露仍很可能对个人造成严重伤害并达到法定通报条件，我们会在切实可行的范围内尽快通知澳大利亚信息专员办公室（OAIC）及面临风险的个人，说明事件、所涉信息及建议采取的防护措施。",
    ],
    rights: [
      "查阅、更正、撤回同意与删除请求",
      "您可以请求查阅我们持有的本人信息、获取副本或更正有误、过时、不完整、无关或容易引起误解的信息。请提供曾使用的邮箱、大致联系日期、涉及的记录和希望更正的内容。我们可能需要核实您的身份或代理权限，首次联系时请勿附上身份证件。",
      "我们会在合理期限内答复。提出查阅请求和办理更正无需付费。如提供副本涉及合理费用，我们会事先告知。若记录涉及他人隐私，我们会考虑遮盖相关内容后提供。无法满足请求时，我们会依法书面说明理由和投诉途径。",
      "更正后，您可要求我们通知先前收到有关资料的其他适用机构。我们会在合理可行的范围内办理。若我们拒绝更正，您可以要求将说明异议的声明附在相关记录中。",
      "如某项处理以您的同意为依据，您可随时联系我们撤回同意，也可要求停止跟进或删除相关资料。撤回对今后的处理生效，可能使我们无法继续洽谈。我们会核查是否仍有合法保留理由，并向您说明处理结果。",
    ],
    complaints: [
      "隐私投诉与外部申诉",
      "如果您认为我们未妥善处理个人信息，请先以邮件或信件向 ASTRAQ 提出投诉，说明发生了什么、发生时间、相关往来记录、希望获得的处理结果和回复方式。我们会查阅记录，必要时向您了解详情，并告知调查结果及采取的措施。",
      "如您对我们的答复不满意，或提出投诉后 30 天内未收到答复，可向澳大利亚信息专员办公室（OAIC）了解该事项是否属于其受理范围，并按其指引提交书面投诉。请保留原投诉和相关答复的副本。",
    ],
    contact: [
      "须知更新与联系方式",
      "我们会在此页公布修订内容并注明更新日期。在改变信息用途或调整主要接收方等重大变化发生前，我们会另行说明有关变化，并在需要时重新征求同意。",
      "如需咨询注册、报告误发、行使个人信息权利、提出投诉或索取其他格式的须知，请通过以下方式联系 ASTRAQ。建议在邮件主题或信封上注明“供应商注册”或“供应商隐私投诉”，便于转交处理。",
    ],
  },
};

const en: typeof zh = {
  updated: "Last updated",
  contents: "Contents",
  top: "Back to the start",
  principles: "Australian Privacy Principles",
  complaints: "How to lodge a privacy complaint with the OAIC",
  summary: "Register with your work email and set a password. Once registered, you can log in to complete the supplier questionnaire over several visits and upload supporting documents. ASTRAQ begins its review when you confirm submission of the questionnaire.",
  sections: {
    scope: [
      "Who this notice covers",
      "This notice is for business representatives, sole traders and business contacts who visit the ASTRAQ supplier portal, register, complete a questionnaire or contact us about supplying goods or services. In this notice, “we” means ASTRAQ. Our email and postal addresses appear at the end.",
      "If the page is marked as a local trial, the computer running the trial stores the account and questionnaire data. The page displays test codes and sends no emails. Use fictitious details, sample files and a separate test password.",
      "Personal information is information or an opinion about an identified or reasonably identifiable individual. A company name or product catalogue usually describes a business. A named work email address, a contact’s name or a trading name or address that identifies a sole trader may also be personal information.",
      "This notice supplements the ASTRAQ website Privacy Policy. Where the Privacy Act 1988 (Cth) applies, we handle personal information in accordance with that Act and the Australian Privacy Principles (APPs) in Schedule 1. Our Privacy Policy covers the Contact Us form and the separate service partner application form.",
    ],
    authority: [
      "Your authority and other people’s details",
      "Act within the authority your business has given you. Check its registered name, place of registration and supply capabilities. If you are a sole trader, use business contact details where possible. Only share information about products or services that you have permission to disclose.",
      "Before naming a colleague or agent, explain why they may be contacted, give them this notice and obtain their permission. Leave out details about anyone else. If someone has named you as a contact, you can ask us where the information came from, correct it or let us know you no longer handle the matter.",
      "This page is for business contacts. We do not need information about children or other minors. If someone has sent us your details or those of a child in your care by mistake, please contact us promptly so we can investigate and take appropriate action.",
    ],
    fields: [
      "What to enter and why",
      "Enter the registered business name, country or region and business registration number to identify the business. Australian businesses can use their ABN or ACN. Do not enter a personal tax file number (TFN).",
      "The trading currency indicates your preferred currency for quotes. Supplier type, truck types and categories describe what you supply. You may add a short description of your products or services.",
      "We use the contact name, phone number and work email for business communications. Your work email is also your login and receives verification codes for registration and password resets, as well as review notifications. Use an address you are authorised to use and can continue to access.",
      "Complete the fields marked with an asterisk. Missing details may prevent registration or submission of the questionnaire. You can still browse public pages or contact us separately.",
    ],
    agreement: [
      "Consent and account registration",
      "By ticking the box, you confirm you have read this notice, agree to the handling of information it describes and have authority to provide the details. You can leave the box unticked and return to the portal. Ticking it does not subscribe you to marketing, authorise unrelated uses or waive privacy rights.",
      "When you request a code, the portal processes your email and technical information to limit repeated requests, even if you do not finish registration. Use the six-digit code for the requested action within 10 minutes. On successful registration we record your business and contact details, the registration time and the version of this notice you accepted.",
      `Choose a unique password of ${PASSWORD_RANGE} characters. Include at least one uppercase letter (A–Z), one lowercase letter (a–z), one digit (0–9) and one symbol (such as !, @, # or $). The portal stores a salted password hash and does not keep a readable password. To reset your password, verify your registered email and choose a new password. A successful reset ends all previous login sessions.`,
    ],
    survey: [
      "Questionnaire, product information and review",
      "After logging in, enter your business address, establishment date, business structure, employee count, activities, recent annual revenue and key contacts. We use these details to assess your business and supply capacity. The bank name, account holder and last four digits are optional. Do not provide the full bank account number.",
      "Upload evidence of business registration. Parts suppliers must also describe 1 to 12 products, report sales of their main products and provide quality and environmental credentials. Choose the certificates for your country or region of operation. If a certificate is missing, select “Other” and enter its name as issued. Non-production suppliers may include equipment or products. If you only provide services, you can skip the product section.",
      "For each product, enter its name and intended use, upload one JPG, JPEG, PNG or WebP photo of the product and list 1 to 20 technical specifications. Each row needs a parameter name and a value or range. Units, standards and notes are optional. You may also provide a model or part number and one data sheet. Registration documents, certificates and data sheets accept the same image formats, PDF, DOCX and XLSX. Data sheets also accept PPTX. Each file must be 10 MB or smaller. Mask personal details unrelated to the review before uploading.",
      "You can save an incomplete draft and sign in later to finish it. The portal saves your draft automatically before you upload a product file. Remove the files for a product before deleting it.",
      "Authorised reviewers can sign in to see registration details. They cannot access drafts or files under correction in the portal. Each submission or resubmission makes the questionnaire and attachments available for review and emails your registration details, questionnaire responses (including contact and financial information) and file names to ASTRAQ’s authorised procurement mailbox. Returning a submission for correction does not recall earlier emails. These emails exclude passwords, verification codes and the files themselves. Review notifications to suppliers exclude product details and review comments.",
      "Log in to see the status and feedback. If we request changes, update your information and resubmit. Registration, submission or approval does not create a purchase order or contract with ASTRAQ.",
    ],
    enquiries: [
      "Email enquiries and procurement discussions",
      "If you email us separately, we receive the sender’s name and email address, the time sent, the message and any files you attach. We use these to understand your offer, direct it to the right team, respond and follow up.",
      "We usually ask you directly. If your business or an authorised representative gives us your contact details, we will take reasonable steps to explain the source and purpose at or before collection. If that is impracticable, we will do so as soon as practicable afterwards.",
      "Where practicable, you may ask general questions anonymously or under a pseudonym. Without a working reply address or essential business details, we may be unable to respond or identify the right contact.",
      "If we discuss a specific project, we may need to check business registration details, product specifications, qualifications or certifications. We will explain what is needed, why and how to provide it. Where a law requires or authorises collection, we will identify the relevant law as applicable. We will ask separately for any further consent required.",
    ],
    sensitive: [
      "Sensitive information, identity documents and confidentiality",
      "Supplier registration, the questionnaire and general enquiries do not require sensitive information such as health details, ethnicity, religious beliefs, union membership, biometric information or criminal records. If we need to collect sensitive information, we will explain why and obtain the individual’s consent first unless a legal exception applies.",
      "Keep passports, driver licences, tax file numbers (TFNs), full bank account numbers and payment card information out of forms, attachments and emails. Only enter passwords and verification codes in the designated fields. Never share them with anyone. Do not send drawings, customer lists, unpublished quotes or confidential material without authority to share them.",
      "Before sending a file, check comments, hidden worksheets and document properties. Redact unrelated details. If we receive unsolicited personal information, we will assess whether we could lawfully have collected it. If we could not, we will destroy or de-identify it as soon as practicable where lawful and reasonable.",
    ],
    browser: [
      "Website visits, cookies and browser storage",
      "When your browser loads a page or font, our hosting provider Vercel and Google Fonts may receive technical information such as your IP address, browser type, request time and the URL requested, even if you leave the form blank. The portal uses hashed identifiers derived from your email and IP address to limit verification requests and login attempts.",
      "The website uses local storage to remember your language choice. After login, an HttpOnly cookie holds a random session identifier for up to eight hours. Disabling cookies may prevent you from staying signed in. Clearing your browser data does not delete the account, saved questionnaire or attachments.",
      "Your browser may separately retain information through autofill, browsing history or tab recovery. On a shared device, avoid saving your password and log out when finished. If you follow an external link, check the privacy notice of the site you visit.",
    ],
    sharing: [
      "Who can see information and when we share it",
      "We limit access to people who need the information for their work. Procurement, product engineering or customer liaison staff may handle supplier enquiries. For example, engineers may need product specifications, while the person replying needs your contact details.",
      "Vercel hosts the live portal and processes website requests. The portal encrypts account details, company records, questionnaires, supporting files, review records and login sessions before storing them in Upstash Redis. Temporary parts of incomplete uploads expire within 10 minutes of storage. Resend delivers verification codes, review notifications and submission details for our procurement team. Where necessary for compliance reviews or disputes, we may provide relevant records to legal advisers, auditors or authorities with appropriate powers.",
      "We use or disclose personal information for the purposes explained when we collect it. Other uses require your consent or another basis permitted by law. We would also assess the need and legal basis for any disclosure during a business sale or restructure. Ticking this box does not authorise us to publish contact lists or sell personal information.",
    ],
    overseas: [
      "Processing and disclosure outside Australia",
      "Hosting, data storage, font delivery and email services may involve servers or support staff outside Australia. For example, Vercel may process technical information about website visits in the United States. Other locations depend on the service, its settings and where you access it. You can ask us about recipients and countries relevant to a particular service.",
      "Where APP 8 applies and no statutory exception is available, we will take reasonable steps before disclosure to ensure the overseas recipient handles personal information in line with the relevant APPs. We remain accountable as required by law. Ticking this box does not release us from our cross-border disclosure obligations.",
    ],
    retention: [
      "How long records are kept",
      "The portal retains account details, saved and submitted questionnaires, supporting files and review records after logout so you can return to your application and we can follow up on submissions. Verification code hashes expire within 10 minutes and rate-limit counters within one hour. To request deletion of an account or related information, contact us using the details below.",
      "How long we keep email and attachments depends on follow-up, dispute resolution and legal record-keeping requirements. Website access and security log retention depends on the service and its settings. To ask about a specific record, tell us roughly when you contacted us and what it concerned.",
      "When we no longer need personal information for any permitted purpose, we take reasonable steps to destroy or de-identify it unless an exception applies, such as a legal retention duty or an order of a court or tribunal.",
    ],
    security: [
      "Security and data breaches",
      "We take reasonable technical and organisational measures appropriate to the information and the risks. These include restricting access to protect against misuse, interference, loss and unauthorised access, alteration or disclosure. Email can be misdirected or forwarded. Independently verify requests for payment or a change of bank details using a known contact.",
      "If you suspect a misdirected email, a disclosure or someone impersonating your business, tell us promptly when it happened, which email address was involved and what types of information were affected. Avoid resending sensitive details. We will investigate, contain the incident as quickly as possible, assess possible harm and take remedial action.",
      "Where the Australian Notifiable Data Breaches (NDB) scheme applies and a breach meets the notification threshold because serious harm remains likely despite remedial action, we will notify the Office of the Australian Information Commissioner (OAIC) and individuals at risk as soon as practicable. We will describe the incident, the information involved and steps people can take to protect themselves.",
    ],
    rights: [
      "Access, correction, withdrawal and deletion requests",
      "You can ask to see or obtain a copy of personal information we hold about you, or ask us to correct inaccurate, out-of-date, incomplete, irrelevant or misleading details. Tell us the email address used, approximate contact date, records involved and any proposed correction. We may need to verify your identity or authority to act. Please leave identity documents out of your first message.",
      "We will respond within a reasonable period. It is free to request access or have information corrected. We will tell you in advance of any reasonable cost of providing copies. If other people’s privacy is involved, we will consider providing a redacted copy. If we refuse a request, we will give written reasons and explain how to complain as required by law.",
      "After a correction, you can ask us to notify other APP entities that received the information. We will take reasonable steps to do so where practicable. If we decline a correction, you can ask us to attach a statement explaining your disagreement to the record.",
      "You may contact us at any time to withdraw consent for handling that relies on it, ask us to stop following up or request deletion. Withdrawal applies to future handling and may prevent us from continuing discussions. We will check whether there are lawful reasons to keep records and explain the outcome.",
    ],
    complaints: [
      "Privacy complaints and external review",
      "If you believe we have mishandled personal information, please complain to ASTRAQ first by email or post. Explain what happened and when, include relevant correspondence and tell us how to reply and what outcome you would like. We will review the records, ask for further details if needed and explain our findings and any action taken.",
      "If you are dissatisfied with our response or have not received a response within 30 days of complaining, you may check whether the OAIC can consider the matter and follow its guidance to lodge a written complaint. Keep copies of your original complaint and any response.",
    ],
    contact: [
      "Changes to this notice and how to contact us",
      "We will publish revisions here and update the date above. Before making significant changes, such as changing the purposes or main recipients of information, we will explain the changes and seek fresh consent where required.",
      "Contact ASTRAQ below for registration enquiries, misdirected messages, privacy requests, complaints or a copy of this notice in another format. To help us direct your message, put “Supplier registration” or “Supplier privacy complaint” in the subject line or on the envelope.",
    ],
  },
};

export const supplierNotice = { zh, en };
