import { useState } from "react";
import Footer from "../components/Footer";
import { Link } from "wouter";
import { useLanguage } from "../i18n/LanguageContext";
import teamMembers from "../i18n/aboutTeam.json";
import { translateVi } from "../i18n/vietnameseFallback";
import "./About.css";

const ACCENT_COLOR = "#C9A46A";
const HERO_BG = "/images/about/about-at01d-mixer.svg";
const GLOBAL_PLAN_IMG = "/images/about/global-plan.png";

const milestones = [
  {
    year: "2025",
    title: "Prototype Development",
    zhTitle: "样车开发",
    esTitle: "Desarrollo del prototipo",
    arTitle: "تطوير النموذج الأولي",
    frTitle: "Développement du prototype",
    ptTitle: "Desenvolvimento do protótipo",
    text: "Complete diesel platform preparation, ADR pathway review and initial market validation. This stage focuses on building the foundation for Australian market entry.",
    zhText:
      "完成柴油重卡平台准备、ADR 认证路径梳理和初步市场验证。本阶段重点是为进入澳大利亚市场打好产品、合规和商业基础。",
    esText:
      "Completar la preparación de la plataforma diésel, revisar la ruta de cumplimiento ADR y realizar la validación inicial del mercado. Esta etapa se centra en construir la base para entrar en el mercado australiano.",
    arText:
      "استكمال إعداد منصة الشاحنات العاملة بالديزل، ومراجعة مسار الامتثال لمتطلبات ADR، وتنفيذ التحقق الأولي من السوق. تركز هذه المرحلة على بناء الأساس لدخول السوق الأسترالية.",
    frText:
      "Finaliser la préparation de la plateforme diesel, l'examen du parcours ADR et la validation initiale du marché. Cette étape vise à établir les bases de l'entrée sur le marché australien.",
    ptText:
      "Concluir a preparação da plataforma diesel, a revisão do caminho ADR e a validação inicial de mercado. Esta etapa foca em construir a base para a entrada no mercado australiano.",
  },
  {
    year: "2026",
    title: "Australia Launch & Energy Project Discussion",
    zhTitle: "澳洲启动与能源项目沟通",
    esTitle: "Lanzamiento en Australia y diálogo sobre proyectos energéticos",
    arTitle: "الإطلاق في أستراليا ومناقشة مشاريع الطاقة",
    frTitle: "Lancement en Australie et discussion sur les projets énergétiques",
    ptTitle: "Lançamento na Austrália e discussão de projetos de energia",
    text: "Introduce the first diesel heavy truck platform in Australia and establish local service readiness, dealer communication and fleet customer engagement. In parallel, begin early discussions for solar-storage-charging integrated station opportunities to support future electric heavy transport.",
    zhText:
      "在澳大利亚导入首款柴油重卡平台，并逐步建立本地服务准备、经销商沟通和车队客户对接能力。同时，启动光储充一体化站项目的前期沟通，为未来电动重卡的能源补给能力做准备。",
    esText:
      "Introducir la primera plataforma de camiones pesados diésel en Australia y establecer la preparación del servicio local, la comunicación con distribuidores y la conexión con clientes de flotas. Al mismo tiempo, iniciar conversaciones tempranas sobre estaciones integradas de energía solar, almacenamiento y carga para respaldar el futuro transporte pesado eléctrico.",
    arText:
      "إدخال أول منصة للشاحنات الثقيلة العاملة بالديزل في أستراليا، وبناء جاهزية الخدمة المحلية، والتواصل مع الموزعين، والتفاعل مع عملاء الأساطيل. وبالتوازي، بدء مناقشات أولية حول فرص محطات الطاقة الشمسية والتخزين والشحن المتكاملة لدعم النقل الثقيل الكهربائي مستقبلًا.",
    frText:
      "Introduire la première plateforme de poids lourds diesel en Australie et établir la préparation du service local, la communication avec les distributeurs et l'engagement des clients de flottes. En parallèle, lancer les premières discussions sur les opportunités de stations solaires-stockage-recharge intégrées afin de soutenir le futur transport lourd électrique.",
    ptText:
      "Introduzir a primeira plataforma de caminhões pesados a diesel na Austrália e estabelecer prontidão de serviço local, comunicação com revendedores e relacionamento com clientes de frotas. Em paralelo, iniciar discussões sobre oportunidades de estações integradas de energia solar, armazenamento e recarga para apoiar o futuro transporte pesado elétrico.",
  },
  {
    year: "2027",
    title: "Dealer Network Expansion & Site Selection",
    zhTitle: "渠道拓展与选址启动",
    esTitle: "Expansión de distribuidores y selección de ubicaciones",
    arTitle: "توسيع شبكة الموزعين واختيار المواقع",
    frTitle: "Expansion du réseau de distributeurs et sélection de sites",
    ptTitle: "Expansão da rede de revendedores e seleção de locais",
    text: "Expand across key Australian states through channel partners, local fleet customers and after-sales service capability. For the clean energy infrastructure project, begin site selection, commercial scenario assessment and preliminary technical planning.",
    zhText:
      "通过渠道合作伙伴、本地车队客户和售后服务能力建设，逐步覆盖澳大利亚主要州和重点运输市场。光储充项目同步进入选址、商业场景评估和初步技术方案规划阶段。",
    esText:
      "Expandirse en los principales estados australianos mediante socios de canal, clientes locales de flotas y capacidades de servicio posventa. Para el proyecto de infraestructura de energía limpia, iniciar la selección de ubicaciones, la evaluación de escenarios comerciales y la planificación técnica preliminar.",
    arText:
      "التوسع في الولايات الأسترالية الرئيسية من خلال شركاء القنوات، وعملاء الأساطيل المحليين، وقدرات خدمة ما بعد البيع. وبالنسبة لمشروع البنية التحتية للطاقة النظيفة، تبدأ مرحلة اختيار المواقع، وتقييم السيناريوهات التجارية، والتخطيط الفني الأولي.",
    frText:
      "Se développer dans les principaux États australiens grâce aux partenaires de distribution, aux clients de flottes locales et aux capacités de service après-vente. Pour le projet d'infrastructure d'énergie propre, lancer la sélection des sites, l'évaluation des scénarios commerciaux et la planification technique préliminaire.",
    ptText:
      "Expandir pelos principais estados australianos por meio de parceiros de canal, clientes locais de frotas e capacidade de pós-venda. Para o projeto de infraestrutura de energia limpa, iniciar a seleção de locais, avaliação de cenários comerciais e planejamento técnico preliminar.",
  },
  {
    year: "2028",
    title: "Global Expansion & Electric Platform Validation",
    zhTitle: "全球拓展与电动平台验证",
    esTitle: "Expansión global y validación de la plataforma eléctrica",
    arTitle: "التوسع العالمي والتحقق من المنصة الكهربائية",
    frTitle: "Expansion mondiale et validation de la plateforme électrique",
    ptTitle: "Expansão global e validação da plataforma elétrica",
    text: "Extend the Australian-validated diesel truck model into selected overseas markets, including Southeast Asia, the Middle East and the Americas. Diesel platforms will lead the first stage of global expansion, while electric truck platforms continue validation in suitable Australian operating scenarios.",
    zhText:
      "将经过澳大利亚市场验证的柴油重卡产品和运营模式拓展至东南亚、中东和美洲等海外市场。全球化布局将以柴油平台先行，电动平台则在适合的澳洲运营场景中继续验证。",
    esText:
      "Extender el modelo de camiones diésel validado en Australia hacia mercados internacionales seleccionados, incluidos el Sudeste Asiático, Oriente Medio y las Américas. Las plataformas diésel liderarán la primera etapa de expansión global, mientras que las plataformas eléctricas seguirán validándose en escenarios operativos adecuados en Australia.",
    arText:
      "توسيع نموذج الشاحنات العاملة بالديزل، الذي تم التحقق منه في أستراليا، إلى أسواق دولية مختارة تشمل جنوب شرق آسيا والشرق الأوسط والأمريكتين. ستقود منصات الديزل المرحلة الأولى من التوسع العالمي، بينما تستمر منصات الشاحنات الكهربائية في التحقق ضمن سيناريوهات تشغيل مناسبة في أستراليا.",
    frText:
      "Étendre le modèle de camions diesel validé en Australie vers des marchés internationaux sélectionnés, notamment l'Asie du Sud-Est, le Moyen-Orient et les Amériques. Les plateformes diesel mèneront la première phase d'expansion mondiale, tandis que les plateformes électriques poursuivront leur validation dans des scénarios opérationnels adaptés en Australie.",
    ptText:
      "Levar o modelo de caminhões a diesel validado na Austrália para mercados internacionais selecionados, incluindo Sudeste Asiático, Oriente Médio e Américas. As plataformas diesel liderarão a primeira etapa da expansão global, enquanto as plataformas elétricas continuarão a validação em cenários operacionais adequados na Austrália.",
  },
  {
    year: "2029",
    title: "Energy Infrastructure Demonstration",
    zhTitle: "能源基础设施示范",
    esTitle: "Demostración de infraestructura energética",
    arTitle: "نموذج تجريبي للبنية التحتية للطاقة",
    frTitle: "Démonstration d'infrastructure énergétique",
    ptTitle: "Demonstração de infraestrutura energética",
    text: "Develop the first demonstration model for solar-storage-charging infrastructure, connecting renewable energy generation, battery storage and heavy vehicle charging. This stage supports the transition from product sales to an integrated transport and energy solution.",
    zhText:
      "推进首个光储充基础设施示范项目，将太阳能发电、电池储能和重型车辆充电能力连接起来。本阶段将支持 ASTRAQ 从单一产品销售，逐步走向运输与能源一体化解决方案。",
    esText:
      "Desarrollar el primer modelo demostrativo de infraestructura solar, almacenamiento y carga, conectando la generación de energía renovable, el almacenamiento en baterías y la carga de vehículos pesados. Esta etapa apoya la transición desde la venta de productos hacia una solución integrada de transporte y energía.",
    arText:
      "تطوير أول نموذج تجريبي للبنية التحتية المتكاملة للطاقة الشمسية والتخزين والشحن، من خلال ربط توليد الطاقة المتجددة، وتخزين البطاريات، وشحن المركبات الثقيلة. تدعم هذه المرحلة الانتقال من بيع المنتجات إلى حل متكامل للنقل والطاقة.",
    frText:
      "Développer le premier modèle de démonstration d'infrastructure solaire-stockage-recharge, reliant la production d'énergie renouvelable, le stockage par batterie et la recharge des véhicules lourds. Cette étape soutient la transition de la vente de produits vers une solution intégrée de transport et d'énergie.",
    ptText:
      "Desenvolver o primeiro modelo demonstrativo de infraestrutura solar, armazenamento e recarga, conectando geração de energia renovável, armazenamento em baterias e recarga de veículos pesados. Esta etapa apoia a transição da venda de produtos para uma solução integrada de transporte e energia.",
  },
  {
    year: "2030",
    title: "Integrated Global Mobility Platform",
    zhTitle: "全球化综合运输平台",
    esTitle: "Plataforma global integrada de movilidad",
    arTitle: "منصة عالمية متكاملة للتنقل",
    frTitle: "Plateforme mondiale intégrée de mobilité",
    ptTitle: "Plataforma global integrada de mobilidade",
    text: "Build a complete global growth model with diesel trucks leading market entry, electric trucks following operational readiness, and clean energy infrastructure supporting long-term transition. ASTRAQ aims to become an integrated platform connecting heavy transport, clean energy and intelligent technology.",
    zhText:
      "形成以柴油重卡先行进入市场、电动重卡逐步跟进、清洁能源基础设施提供长期支撑的全球化发展模式。ASTRAQ 将逐步发展为连接重型运输、清洁能源和智能技术的综合平台。",
    esText:
      "Construir un modelo completo de crecimiento global, con camiones diésel liderando la entrada al mercado, camiones eléctricos avanzando conforme maduren las condiciones operativas e infraestructura de energía limpia apoyando la transición a largo plazo. ASTRAQ busca convertirse en una plataforma integrada que conecte transporte pesado, energía limpia y tecnología inteligente.",
    arText:
      "بناء نموذج نمو عالمي متكامل، تقود فيه الشاحنات العاملة بالديزل دخول الأسواق، وتتبعها الشاحنات الكهربائية عند نضج الجاهزية التشغيلية، بينما تدعم البنية التحتية للطاقة النظيفة التحول طويل الأجل. تهدف ASTRAQ إلى أن تصبح منصة متكاملة تربط النقل الثقيل بالطاقة النظيفة والتقنيات الذكية.",
    frText:
      "Construire un modèle complet de croissance mondiale, avec les camions diesel en première phase d'entrée sur le marché, les camions électriques suivant la maturité opérationnelle, et l'infrastructure d'énergie propre soutenant la transition à long terme. ASTRAQ vise à devenir une plateforme intégrée reliant le transport lourd, l'énergie propre et la technologie intelligente.",
    ptText:
      "Construir um modelo completo de crescimento global, com caminhões a diesel liderando a entrada no mercado, caminhões elétricos avançando conforme a prontidão operacional, e infraestrutura de energia limpa apoiando a transição de longo prazo. A ASTRAQ busca se tornar uma plataforma integrada que conecta transporte pesado, energia limpa e tecnologia inteligente.",
  },
];

const TEAM_IMAGES = "/images/about/team";
const TEAM_IMAGE_SUFFIX = { en: "", zh: "-cn", es: "-es", ar: "-ar", fr: "-fr", pt: "-pt", vi: "-vi" };

export default function About() {
  const { language } = useLanguage();

  const [activeYear, setActiveYear] = useState(milestones[0].year);
  const activeMilestone =
    milestones.find((item) => item.year === activeYear) || milestones[0];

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
      className="min-h-screen overflow-hidden text-white"
      style={{
        background: "#233032",
      }}
    >
      {/* Hero */}
      <section
        className="about-hero relative flex min-h-screen items-center overflow-hidden"
        lang={language}
        style={{
          paddingTop: "clamp(7rem, 9vw, 11rem)",
          paddingBottom: "clamp(5rem, 8vw, 9rem)",
          background: "#1D292B",
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${HERO_BG})`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isRtl
              ? "linear-gradient(270deg, rgba(10,18,20,0.74) 0%, rgba(18,28,30,0.48) 45%, rgba(18,28,30,0.12) 100%)"
              : "linear-gradient(90deg, rgba(10,18,20,0.74) 0%, rgba(18,28,30,0.48) 45%, rgba(18,28,30,0.12) 100%)",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.04) 0%, rgba(22,31,33,0.12) 58%, #233032 100%)",
          }}
        />

        <div className="relative z-10 w-full max-w-none px-6 sm:px-10 lg:px-24 xl:px-32 2xl:px-40">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-normal text-[#C9A46A] no-underline transition hover:text-white sm:text-base lg:text-lg"
            style={{
              letterSpacing: 0,
              textTransform: "none",
            }}
          >
            {isRtl
              ? "العودة إلى الرئيسية →"
              : `← ${getLabel(
                  "Back to Home",
                  "返回首页",
                  "Volver al inicio",
                  "العودة إلى الرئيسية",
                  "Retour à l'accueil",
                  "Voltar ao início"
                )}`}
          </Link>

          <h1
            className="about-hero-title max-w-[1100px] font-semibold leading-[0.98] tracking-normal text-white"
            style={{
              fontSize:
                "var(--text-hero)",
              textTransform: "none",
              letterSpacing: 0,
            }}
          >
            {getLabel(
              "Engineering Heavy Mobility for World",
              "为全球重型运输打造工程化解决方案",
              "Ingeniería para la movilidad pesada global",
              "هندسة حلول النقل الثقيل للعالم",
              "Ingénierie de la Mobilité Lourde Mondiale",
              "Engenharia para a Mobilidade Pesada Global"
            )}
          </h1>

          <div className="about-company-intro mt-7 text-white/95 sm:mt-8">
            <p>
              {getLabel(
                "Founded in Melbourne, Australia, ASTRAQ provides diesel heavy trucks, new-energy commercial vehicles and operating solutions for overseas markets, including prime movers, tippers, cargo trucks and mixers. Starting with Australian operating needs, we focus on safety and compliance, reliability and durability, operating efficiency and whole-life costs.",
                "ASTRAQ 成立于澳大利亚墨尔本，面向海外市场提供柴油重卡、新能源商用车及运营解决方案，涵盖牵引、自卸、载货与搅拌等车型。以澳洲运营需求为起点，聚焦安全合规、可靠耐用、运营效率与全生命周期成本。",
                "Fundada en Melbourne, Australia, ASTRAQ ofrece camiones pesados diésel, vehículos comerciales de nueva energía y soluciones operativas para mercados internacionales, con tractocamiones, volquetes, camiones de carga y hormigoneras. Partiendo de las necesidades operativas de Australia, nos centramos en la seguridad y el cumplimiento normativo, la fiabilidad y durabilidad, la eficiencia operativa y los costes del ciclo de vida.",
                "تأسست ASTRAQ في ملبورن بأستراليا، وتقدم شاحنات ثقيلة تعمل بالديزل ومركبات تجارية تعمل بالطاقة الجديدة وحلول تشغيل للأسواق الخارجية، تشمل القاطرات وشاحنات التفريغ والبضائع وخلط الخرسانة. وانطلاقًا من احتياجات التشغيل في أستراليا، نركز على السلامة والامتثال والموثوقية والمتانة وكفاءة التشغيل وتكاليف دورة الحياة.",
                "Fondée à Melbourne, en Australie, ASTRAQ propose des poids lourds diesel, des véhicules utilitaires à énergies nouvelles et des solutions d’exploitation pour les marchés internationaux, avec des tracteurs routiers, bennes, porteurs et malaxeurs. À partir des besoins opérationnels australiens, nous privilégions la sécurité et la conformité, la fiabilité et la durabilité, l’efficacité opérationnelle et le coût du cycle de vie.",
                "Fundada em Melbourne, na Austrália, a ASTRAQ oferece caminhões pesados a diesel, veículos comerciais de nova energia e soluções operacionais para mercados internacionais, incluindo cavalos mecânicos, basculantes, caminhões de carga e betoneiras. Partindo das necessidades operacionais australianas, priorizamos segurança e conformidade, confiabilidade e durabilidade, eficiência operacional e custos do ciclo de vida.",
                "Được thành lập tại Melbourne, Úc, ASTRAQ cung cấp xe tải hạng nặng diesel, xe thương mại năng lượng mới và giải pháp vận hành cho thị trường quốc tế, gồm xe đầu kéo, xe ben, xe tải chở hàng và xe trộn bê tông. Xuất phát từ nhu cầu vận hành tại Úc, chúng tôi chú trọng an toàn và tuân thủ, độ tin cậy và độ bền, hiệu quả vận hành và chi phí vòng đời."
              )}
            </p>
            <p>
              {getLabel(
                "For line-haul logistics, construction, urban delivery, port drayage and concrete transport, we will continue to bring together vehicles, bodywork, energy supply and after-sales resources to provide more competitive commercial vehicle solutions.",
                "面向干线物流、工程建设、城市配送、港口短驳及混凝土运输，我们将持续整合车辆、上装、能源补给与售后服务资源，为客户提供更具竞争力的商用车解决方案。",
                "Para la logística de larga distancia, la construcción, la distribución urbana, los traslados portuarios y el transporte de hormigón, seguiremos integrando vehículos, carrocerías, suministro energético y recursos de posventa para ofrecer soluciones de vehículos comerciales más competitivas.",
                "ولخدمة النقل اللوجستي بين المدن والبناء والتوزيع الحضري والنقل القصير من الموانئ وإليها ونقل الخرسانة، سنواصل دمج موارد المركبات والهياكل والتزود بالطاقة وخدمات ما بعد البيع لتقديم حلول مركبات تجارية أكثر تنافسية.",
                "Pour la logistique longue distance, la construction, la livraison urbaine, les transferts portuaires et le transport de béton, nous continuerons à réunir véhicules, carrosseries, approvisionnement énergétique et ressources après-vente pour proposer des solutions de véhicules utilitaires plus compétitives.",
                "Para logística de longa distância, construção, entregas urbanas, transporte portuário de curta distância e transporte de concreto, continuaremos a integrar veículos, implementos, abastecimento de energia e recursos de pós-venda para oferecer soluções de veículos comerciais mais competitivas.",
                "Đối với logistics đường dài, xây dựng, giao hàng đô thị, vận chuyển quãng ngắn tại cảng và vận chuyển bê tông, chúng tôi sẽ tiếp tục tích hợp nguồn lực về phương tiện, phần thân xe chuyên dụng, tiếp năng lượng và dịch vụ hậu mãi để cung cấp các giải pháp xe thương mại cạnh tranh hơn."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Global Expansion */}
      <section
        style={{
          padding: "clamp(4.5rem, 7vw, 8rem) 0",
          background:
            "linear-gradient(180deg, #233032 0%, #1F2A2D 48%, #192326 100%)",
        }}
      >
        <div className="w-full max-w-none px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <div className="mb-[clamp(2rem,3vw,3.6rem)]">
            <div className="mb-4 flex items-center gap-4">
              <span
                className="block h-px"
                style={{
                  width: "clamp(32px, 3vw, 56px)",
                  background: ACCENT_COLOR,
                }}
              />

              <span
                className="font-semibold leading-none tracking-normal text-[#C9A46A]"
                style={{
                  fontSize: "var(--text-label)",
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                {getLabel(
                  "Global Expansion",
                  "全球拓展",
                  "Expansión global",
                  "التوسع العالمي",
                  "Expansion Mondiale",
                  "Expansão Global"
                )}
              </span>
            </div>

            <h2
              className="max-w-[1200px] font-light leading-tight tracking-normal text-white/90"
              style={{
                fontSize: "var(--text-section)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              {getLabel(
                "Australia · Southeast Asia · Middle East · Americas",
                "澳大利亚 · 东南亚 · 中东 · 美洲",
                "Australia · Sudeste Asiático · Oriente Medio · Américas",
                "أستراليا · جنوب شرق آسيا · الشرق الأوسط · الأمريكتان",
                "Australie · Asie du Sud-Est · Moyen-Orient · Amériques",
                "Austrália · Sudeste Asiático · Oriente Médio · Américas"
              )}
            </h2>
          </div>

          <div className="relative w-full overflow-hidden bg-transparent">
            <img
              src={GLOBAL_PLAN_IMG}
              alt="ASTRAQ global expansion map"
              className="block h-auto w-full object-contain object-center"
              style={{
                opacity: 0.9,
                mixBlendMode: "screen",
                filter: "saturate(0.9) contrast(0.98)",
              }}
            />

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(31,42,45,0) 34%, rgba(25,35,38,0.5) 100%)",
              }}
            />
          </div>
        </div>
      </section>

      {/* Company Journey */}
      <section
        style={{
          padding: "clamp(5rem, 8vw, 9rem) 0",
          background:
            "linear-gradient(180deg, #192326 0%, #EDF0F0 18%, #F5F6F4 100%)",
          color: "#101820",
        }}
      >
        <div className="mx-auto w-full max-w-[1760px] px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <div className="mb-[clamp(2.8rem,4vw,4.8rem)] text-center">
            <h2
              className="mb-4 font-semibold leading-[1.02] tracking-normal text-[#142426]"
              style={{
                fontSize: "var(--text-section)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              {getLabel(
                "ASTRAQ Milestones",
                "ASTRAQ 发展里程碑",
                "Hitos de ASTRAQ",
                "محطات ASTRAQ",
                "Étapes Clés d'ASTRAQ",
                "Marcos da ASTRAQ"
              )}
            </h2>
          </div>

          <div className="mb-[clamp(1.8rem,3vw,3rem)] flex flex-wrap justify-center gap-[clamp(2rem,6vw,8rem)] border-b border-[rgba(20,36,38,0.14)]">
            {milestones.map((item) => {
              const isActive = item.year === activeYear;

              return (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => setActiveYear(item.year)}
                  className="relative border-none bg-transparent pb-[clamp(1rem,1.2vw,1.35rem)] text-[clamp(1.6rem,2.1vw,2.8rem)] font-semibold tracking-normal transition"
                  style={{
                    cursor: "pointer",
                    color: isActive ? "#0D4B8D" : "#101820",
                  }}
                >
                  {item.year}

                  <span
                    className="absolute bottom-[-1px] left-0 right-0 h-[2px] transition"
                    style={{
                      background: isActive ? "#0D4B8D" : "transparent",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div
            className="mx-auto max-w-[1400px]"
            style={{
              minHeight: "clamp(170px, 13vw, 240px)",
            }}
          >
            <div
              className="mb-3 font-semibold leading-tight tracking-normal text-[#142426]"
              style={{
                fontSize: "var(--text-lead)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              {getLabel(
                activeMilestone.title,
                activeMilestone.zhTitle,
                activeMilestone.esTitle,
                activeMilestone.arTitle,
                activeMilestone.frTitle,
                activeMilestone.ptTitle
              )}
            </div>

            <p
              className="m-0 font-light leading-relaxed tracking-normal text-[rgba(16,24,32,0.82)]"
              style={{
                fontSize: "var(--text-body)",
              }}
            >
              {getLabel(
                activeMilestone.text,
                activeMilestone.zhText,
                activeMilestone.esText,
                activeMilestone.arText,
                activeMilestone.frText,
                activeMilestone.ptText
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Company Vision */}
      <section
        style={{
          padding: "clamp(5rem, 8vw, 9rem) 0",
          background:
            "linear-gradient(180deg, #F5F6F4 0%, #E9ECEA 12%, #233032 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-[1760px] px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <div className="mx-auto max-w-[1800px]">
            <div className="mb-8 flex items-center gap-4">
              <span
                className="block h-px"
                style={{
                  width: "clamp(32px, 3vw, 56px)",
                  background: ACCENT_COLOR,
                }}
              />

              <span
                className="font-semibold leading-none tracking-normal text-[#C9A46A]"
                style={{
                  fontSize: "var(--text-label)",
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                {getLabel(
                  "Company Vision",
                  "公司愿景",
                  "Visión de la empresa",
                  "رؤية الشركة",
                  "Vision de l'Entreprise",
                  "Visão da Empresa"
                )}
              </span>
            </div>

            <h2
              className="max-w-[1800px] font-semibold leading-[1.05] tracking-normal text-white"
              style={{
                fontSize: "var(--text-section)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              {getLabel(
                "Built from Australia, Connected to Global Manufacturing.",
                "立足澳大利亚，连接全球制造能力。",
                "Construida desde Australia, conectada con la fabricación global.",
                "انطلاقًا من أستراليا، وارتباطًا بقدرات التصنيع العالمية.",
                "Née en Australie, connectée à la fabrication mondiale.",
                "Construída a partir da Austrália, conectada à manufatura global."
              )}
            </h2>
          </div>
        </div>
      </section>

      {/* Core Team */}
      <section
        style={{
          padding: "clamp(5rem, 7vw, 8rem) 0",
          background:
            "linear-gradient(180deg, #233032 0%, #1F2A2D 55%, #192326 100%)",
        }}
      >
        <div className="mx-auto w-full max-w-[1760px] px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <div className="mb-10 flex items-center gap-4">
            <span
              className="block h-px"
              style={{
                width: "clamp(32px, 3vw, 56px)",
                background: ACCENT_COLOR,
              }}
            />

            <span
              id="about-core-team"
              className="font-semibold leading-none tracking-normal text-[#C9A46A]"
              style={{
                fontSize: "var(--text-label)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              {getLabel(
                "Core Team",
                "核心团队",
                "Equipo principal",
                "الفريق الأساسي",
                "Équipe Dirigeante",
                "Equipe Principal"
              )}
            </span>
          </div>

          <h2
            className="mb-[clamp(3rem,4vw,5rem)] max-w-[1250px] font-semibold leading-[1.05] tracking-normal text-white"
            style={{
              fontSize: "var(--text-section)",
              textTransform: "none",
              letterSpacing: 0,
            }}
          >
            {getLabel(
              "Built by industry experience. Driven by execution.",
              "由行业经验打造，以执行能力驱动。",
              "Construido con experiencia industrial. Impulsado por la ejecución.",
              "بُني بخبرة صناعية، ويقوده التنفيذ.",
              "Construit par l'expérience industrielle. Porté par l'exécution.",
              "Construído com experiência do setor. Impulsionado pela execução."
            )}
          </h2>
        </div>

        <div className="w-full max-w-none px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div
            role="region"
            aria-labelledby="about-core-team"
            tabIndex={0}
            className="snap-x snap-proximity overflow-x-auto pb-3 [scrollbar-color:#668b9b_#162023] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400"
          >
            <ul className="grid grid-flow-col auto-cols-[minmax(min(19rem,85%),1fr)] gap-4 lg:gap-5 2xl:auto-cols-[minmax(min(17.5rem,85%),1fr)]">
              {teamMembers.map(({ name, imageKey, profiles }) => (
                <li key={name} className="snap-start overflow-hidden rounded-lg bg-[#151820]">
                  <img
                    src={`${TEAM_IMAGES}/${imageKey}${TEAM_IMAGE_SUFFIX[language]}.png`}
                    alt={[name, profiles[language].role, profiles[language].education, profiles[language].bio].filter(Boolean).join(". ")}
                    width={900}
                    height={600}
                    className="block h-auto w-full"
                    onError={(e) => {
                      const fallback = `/images/about/${imageKey}.png`;
                      if (e.currentTarget.getAttribute("src") !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
