import type { Language } from "./LanguageContext";

export const INTELLIGENT_DRIVING_PATH = "/products/intelligent-driving";

export const intelligentDrivingLabels: Record<Language, string> = {
  "en": "Intelligent Driving",
  "zh": "智能驾驶",
  "es": "Conducción inteligente",
  "ar": "القيادة الذكية",
  "fr": "Conduite intelligente",
  "pt": "Condução inteligente",
  "vi": "Lái xe thông minh"
};

type Stage = { title: string; subtitle: string; body: string; features: [string, string, string] };
type Scenario = { title: string; from: string; to: string; body: string };
type DrivingCopy = {
  hero: string; intro: string; explore: string; roadmap: string; roadmapTitle: string;
  roadmapIntro: string; planning: string; stage: string; longTerm: string;
  stages: [Stage, Stage, Stage]; scenariosLabel: string; scenarios: [Scenario, Scenario, Scenario];
  route: string; routeNote: string; driverNote: string; imageNote: string;
  noWheel: string; futureCabin: string; ctaTitle: string; ctaBody: string; contact: string; planningNote: string;
};

export const intelligentDrivingCopy: Record<Language, DrivingCopy> = {
  "zh": {
    "hero": "智能驾驶",
    "intro": "电动轻卡与电动重卡技术路线",
    "explore": "探索三阶段路线",
    "roadmap": "技术路线",
    "roadmapTitle": "从驾驶辅助到自主运输",
    "roadmapIntro": "规划三阶段路线：L2 辅助驾驶、限定场景无人运输、全道路无人驾驶。",
    "planning": "技术路线规划",
    "stage": "阶段",
    "longTerm": "长期研发目标",
    "stages": [
      {
        "title": "L2 级组合驾驶辅助",
        "subtitle": "纵横向协同，驾驶员全程监督",
        "body": "规划将自适应巡航（ACC）与车道居中控制（LCC）结合，在设计运行条件内提供车速、车距及车道内转向辅助。围绕商用车载荷变化、制动响应和转向特性进行整车匹配，服务于电动轻卡与重卡的适用运输工况。",
        "features": [
          "车速与跟车间距控制",
          "持续车道居中辅助",
          "商用车整车控制匹配"
        ]
      },
      {
        "title": "限定场景无人运输",
        "subtitle": "限定区域内的点对点运输",
        "body": "面向港口、矿区和物流园区，规划点对点无人运输，协同定位、避障、精准停靠与场站调度。",
        "features": [
          "限定运行区域与线路",
          "装卸节点与任务协同",
          "异常处置与安全停车"
        ]
      },
      {
        "title": "全道路无人驾驶",
        "subtitle": "扩展运行边界，重构驾驶室架构",
        "body": "以全道路无人驾驶为长期目标，研究感知决策、整车控制及关键系统冗余。",
        "features": [
          "复杂道路感知与决策",
          "关键执行系统冗余",
          "无方向盘驾驶室架构"
        ]
      }
    ],
    "scenariosLabel": "探索应用场景",
    "scenarios": [
      {
        "title": "港口",
        "from": "集装箱堆场",
        "to": "码头作业区",
        "body": "规划堆场与码头间的集装箱转运，衔接装卸与调度。"
      },
      {
        "title": "矿区",
        "from": "装载作业点",
        "to": "卸载作业点",
        "body": "规划固定线路内的装卸运输，适应坡度、路面与载荷变化。"
      },
      {
        "title": "物流园区",
        "from": "仓储装卸区",
        "to": "园区转运节点",
        "body": "规划园区低速接驳与精准停靠，协同仓储作业和充电安排。"
      }
    ],
    "route": "点对点运输示意",
    "routeNote": "限定运行区域 · 路线规划",
    "driverNote": "L2 为辅助驾驶，驾驶员须全程监督并随时接管；功能受道路与运行条件限制。",
    "imageNote": "车型设计展示",
    "noWheel": "无方向盘驾驶室",
    "futureCabin": "驾驶室架构目标",
    "ctaTitle": "探讨您的运输场景",
    "ctaBody": "围绕路线、工况与车辆平台，交流智能驾驶需求。",
    "contact": "交流应用场景",
    "planningNote": "本页为未来电动轻卡与重卡的技术路线规划，功能与时间以后续验证及正式发布为准。"
  },
  "en": {
    "hero": "Intelligent Driving",
    "intro": "A technology roadmap for electric light- and heavy-duty trucks",
    "explore": "Explore the three stages",
    "roadmap": "Technology roadmap",
    "roadmapTitle": "From driver assistance to autonomous transport",
    "roadmapIntro": "Three planned stages: L2 driver assistance, autonomy in defined areas, and long-term autonomy on all roads.",
    "planning": "Technology roadmap",
    "stage": "Stage",
    "longTerm": "Long-term development",
    "stages": [
      {
        "title": "L2 combined driver assistance",
        "subtitle": "Coordinated vehicle control. Continuous driver supervision.",
        "body": "The planned system combines adaptive cruise control (ACC) and lane centring control (LCC) to assist with speed, following distance and steering within a lane. Vehicle integration will address commercial payload changes, braking response and steering characteristics across suitable electric truck applications.",
        "features": [
          "Speed and following-distance control",
          "Continuous lane-centring assistance",
          "Commercial-vehicle control integration"
        ]
      },
      {
        "title": "Autonomy in defined operating areas",
        "subtitle": "Point-to-point transport within defined areas",
        "body": "Plan point-to-point transport for ports, mines and logistics sites, integrating localisation, obstacle response, precise docking and site dispatch.",
        "features": [
          "Defined operating areas and routes",
          "Loading-point and task coordination",
          "Exception handling and safe stopping"
        ]
      },
      {
        "title": "Autonomy on all roads",
        "subtitle": "Broader operating capability. A new cabin architecture.",
        "body": "Long-term research towards driverless operation on all roads, combining perception, decisions, vehicle control and critical-system redundancy.",
        "features": [
          "Complex-road perception and decisions",
          "Redundant critical actuation systems",
          "Steering-wheel-free cabin architecture"
        ]
      }
    ],
    "scenariosLabel": "Explore operating scenarios",
    "scenarios": [
      {
        "title": "Ports",
        "from": "Container yard",
        "to": "Quayside operations",
        "body": "Plan container transfers between yards and quays, coordinated with loading and dispatch."
      },
      {
        "title": "Mines",
        "from": "Loading point",
        "to": "Unloading point",
        "body": "Plan fixed-route haulage, considering gradients, road surfaces and payload changes."
      },
      {
        "title": "Logistics sites",
        "from": "Warehouse docks",
        "to": "Site transfer hub",
        "body": "Plan low-speed site transfers and precise docking, coordinated with warehouse operations and charging."
      }
    ],
    "route": "Point-to-point route illustration",
    "routeNote": "Defined operating area · Development roadmap",
    "driverNote": "L2 requires continuous driver supervision and readiness to intervene; functions depend on road and operating conditions.",
    "imageNote": "Vehicle design visual",
    "noWheel": "A steering-wheel-free cabin",
    "futureCabin": "Cabin architecture objective",
    "ctaTitle": "Discuss your transport application",
    "ctaBody": "Discuss driving automation for your routes, operating conditions and vehicle platforms.",
    "contact": "Discuss your application",
    "planningNote": "Future electric truck roadmap. Functions, operating conditions and release dates remain subject to validation and official release."
  },
  "es": {
    "hero": "Conducción inteligente",
    "intro": "Hoja de ruta para camiones eléctricos ligeros y pesados",
    "explore": "Explorar las tres etapas",
    "roadmap": "Hoja de ruta tecnológica",
    "roadmapTitle": "De la asistencia a la conducción al transporte autónomo",
    "roadmapIntro": "Tres etapas previstas: asistencia L2, autonomía en áreas definidas y desarrollo a largo plazo para todas las vías.",
    "planning": "Hoja de ruta tecnológica",
    "stage": "Etapa",
    "longTerm": "Desarrollo a largo plazo",
    "stages": [
      {
        "title": "Asistencia combinada L2",
        "subtitle": "Control coordinado y supervisión continua del conductor",
        "body": "La solución prevista combina el crucero adaptativo ACC y el centrado LCC para asistir en velocidad, distancia y dirección dentro del carril. La integración contempla los cambios de carga y las características de frenado y dirección del vehículo comercial.",
        "features": [
          "Control de velocidad y distancia",
          "Asistencia continua de centrado",
          "Integración del control del vehículo"
        ]
      },
      {
        "title": "Autonomía en áreas definidas",
        "subtitle": "Transporte entre puntos en áreas definidas",
        "body": "Planificar transporte entre puntos en puertos, minas y centros logísticos, integrando localización, obstáculos, parada precisa y coordinación operativa.",
        "features": [
          "Áreas y rutas operativas definidas",
          "Coordinación de carga y tareas",
          "Gestión de incidencias y parada segura"
        ]
      },
      {
        "title": "Autonomía en todas las vías",
        "subtitle": "Ampliar la operación y replantear la cabina",
        "body": "Investigar a largo plazo la conducción sin conductor en todas las vías, integrando percepción, decisiones, control y redundancia de sistemas críticos.",
        "features": [
          "Percepción y decisión en vías complejas",
          "Redundancia de sistemas críticos",
          "Arquitectura de cabina sin volante"
        ]
      }
    ],
    "scenariosLabel": "Explorar escenarios de aplicación",
    "scenarios": [
      {
        "title": "Puertos",
        "from": "Patio de contenedores",
        "to": "Muelle",
        "body": "Planificar traslados entre patios y muelles, coordinados con carga y despacho."
      },
      {
        "title": "Minas",
        "from": "Punto de carga",
        "to": "Punto de descarga",
        "body": "Planificar transporte en rutas fijas considerando pendientes, firme y cambios de carga."
      },
      {
        "title": "Centros logísticos",
        "from": "Muelles de almacén",
        "to": "Centro de transferencia",
        "body": "Planificar traslados lentos y parada precisa, coordinados con almacenes y recarga."
      }
    ],
    "route": "Esquema de ruta punto a punto",
    "routeNote": "Área operativa definida · Plan de desarrollo",
    "driverNote": "L2 exige supervisión continua y disponibilidad del conductor para intervenir; depende de la vía y las condiciones operativas.",
    "imageNote": "Diseño del vehículo",
    "noWheel": "Cabina sin volante",
    "futureCabin": "Objetivo de arquitectura de cabina",
    "ctaTitle": "Hablemos de su aplicación de transporte",
    "ctaBody": "Analice sus rutas, condiciones operativas y plataformas de vehículos.",
    "contact": "Consultar una aplicación",
    "planningNote": "Plan para futuros camiones eléctricos. Funciones, condiciones y fechas sujetas a validación y publicación oficial."
  },
  "ar": {
    "hero": "القيادة الذكية",
    "intro": "خارطة تقنية للشاحنات الكهربائية الخفيفة والثقيلة",
    "explore": "استكشف المراحل الثلاث",
    "roadmap": "خارطة الطريق التقنية",
    "roadmapTitle": "من مساعدة السائق إلى النقل الذاتي",
    "roadmapIntro": "ثلاث مراحل مخططة: مساعدة L2، وتشغيل ذاتي ضمن مناطق محددة، وتطوير طويل الأمد لجميع الطرق.",
    "planning": "خارطة تقنية",
    "stage": "المرحلة",
    "longTerm": "تطوير طويل الأمد",
    "stages": [
      {
        "title": "مساعدة قيادة متكاملة L2",
        "subtitle": "تحكم منسق وإشراف مستمر من السائق",
        "body": "يجمع الحل المخطط بين مثبت السرعة المتكيف ACC وتوسيط المسار LCC للمساعدة في السرعة ومسافة التتابع والتوجيه داخل المسار. يشمل التكامل تغيرات الحمولة واستجابة الكبح وخصائص التوجيه في المركبات التجارية.",
        "features": [
          "ضبط السرعة ومسافة التتابع",
          "مساعدة مستمرة لتوسيط المسار",
          "تكامل أنظمة التحكم بالمركبة"
        ]
      },
      {
        "title": "نقل ذاتي ضمن مناطق محددة",
        "subtitle": "نقل بين نقاط ضمن مناطق محددة",
        "body": "تخطيط نقل بين نقاط في الموانئ والمناجم والمواقع اللوجستية، مع تكامل تحديد الموقع وتجنب العوائق والتوقف الدقيق وإدارة المهام.",
        "features": [
          "مناطق ومسارات تشغيل محددة",
          "تنسيق نقاط التحميل والمهام",
          "معالجة الاستثناءات والتوقف الآمن"
        ]
      },
      {
        "title": "قيادة ذاتية على جميع الطرق",
        "subtitle": "توسيع التشغيل وإعادة تصور بنية المقصورة",
        "body": "بحث طويل الأمد للقيادة دون سائق على جميع الطرق، يجمع الإدراك والقرار والتحكم والأنظمة الحرجة الاحتياطية.",
        "features": [
          "الإدراك والقرار في طرق معقدة",
          "احتياطيات أنظمة التنفيذ الحرجة",
          "بنية مقصورة بلا مقود"
        ]
      }
    ],
    "scenariosLabel": "استكشف سيناريوهات التشغيل",
    "scenarios": [
      {
        "title": "الموانئ",
        "from": "ساحة الحاويات",
        "to": "منطقة الرصيف",
        "body": "تخطيط نقل الحاويات بين الساحات والأرصفة بالتنسيق مع التحميل وإدارة المهام."
      },
      {
        "title": "المناجم",
        "from": "نقطة التحميل",
        "to": "نقطة التفريغ",
        "body": "تخطيط النقل على مسارات ثابتة مع مراعاة المنحدرات والطريق وتغير الحمولة."
      },
      {
        "title": "المواقع اللوجستية",
        "from": "أرصفة المستودعات",
        "to": "مركز النقل",
        "body": "تخطيط تنقل بطيء وتوقف دقيق بالتنسيق مع المستودعات والشحن الكهربائي."
      }
    ],
    "route": "رسم توضيحي لمسار بين نقطتين",
    "routeNote": "نطاق تشغيل محدد · خارطة تطوير",
    "driverNote": "يتطلب L2 إشراف السائق المستمر واستعداده للتدخل؛ وتعتمد الوظائف على الطريق وظروف التشغيل.",
    "imageNote": "تصميم المركبة",
    "noWheel": "مقصورة بلا مقود",
    "futureCabin": "هدف بنية المقصورة",
    "ctaTitle": "ناقش تطبيق النقل لديك",
    "ctaBody": "ناقش احتياجات القيادة الذكية وفق المسارات وظروف التشغيل ومنصات المركبات.",
    "contact": "ناقش تطبيقك",
    "planningNote": "خارطة للشاحنات الكهربائية المستقبلية. الوظائف وظروف التشغيل والمواعيد خاضعة للتحقق والإعلان الرسمي."
  },
  "fr": {
    "hero": "Conduite intelligente",
    "intro": "Une feuille de route pour les camions électriques légers et lourds",
    "explore": "Explorer les trois étapes",
    "roadmap": "Feuille de route technologique",
    "roadmapTitle": "De l’aide à la conduite au transport autonome",
    "roadmapIntro": "Trois étapes prévues : assistance L2, autonomie en zones définies et recherche à long terme pour toutes les routes.",
    "planning": "Feuille de route technologique",
    "stage": "Étape",
    "longTerm": "Développement à long terme",
    "stages": [
      {
        "title": "Assistance combinée L2",
        "subtitle": "Commande coordonnée, supervision continue du conducteur",
        "body": "La solution prévue associe régulateur adaptatif ACC et centrage LCC pour assister vitesse, distance et direction dans la voie. L’intégration tient compte des variations de charge ainsi que du freinage et de la direction propres aux véhicules commerciaux.",
        "features": [
          "Contrôle de vitesse et de distance",
          "Centrage continu dans la voie",
          "Intégration des commandes du véhicule"
        ]
      },
      {
        "title": "Autonomie en zones définies",
        "subtitle": "Transport entre points en zones définies",
        "body": "Planifier le transport dans les ports, mines et sites logistiques, avec localisation, gestion des obstacles, arrêt précis et coordination des opérations.",
        "features": [
          "Zones et itinéraires définis",
          "Coordination du chargement et des tâches",
          "Gestion des incidents et arrêt sûr"
        ]
      },
      {
        "title": "Autonomie sur toutes les routes",
        "subtitle": "Élargir le domaine opérationnel, repenser la cabine",
        "body": "Rechercher à long terme une conduite sans conducteur sur toutes les routes, associant perception, décisions, contrôle et redondance des systèmes critiques.",
        "features": [
          "Perception et décision en voies complexes",
          "Redondance des systèmes critiques",
          "Architecture de cabine sans volant"
        ]
      }
    ],
    "scenariosLabel": "Explorer les applications",
    "scenarios": [
      {
        "title": "Ports",
        "from": "Parc à conteneurs",
        "to": "Quai",
        "body": "Planifier les transferts entre parcs et quais, coordonnés avec la manutention et l’exploitation."
      },
      {
        "title": "Mines",
        "from": "Point de chargement",
        "to": "Point de déchargement",
        "body": "Planifier le transport sur des trajets fixes selon les pentes, le revêtement et la charge."
      },
      {
        "title": "Sites logistiques",
        "from": "Quais d’entrepôt",
        "to": "Plateforme de transfert",
        "body": "Planifier les transferts à basse vitesse et l’arrêt précis, coordonnés avec entrepôts et recharge."
      }
    ],
    "route": "Schéma d'un trajet de point à point",
    "routeNote": "Périmètre défini · Développement prévu",
    "driverNote": "Le niveau L2 exige une supervision continue et un conducteur prêt à intervenir ; les fonctions dépendent des conditions routières et opérationnelles.",
    "imageNote": "Design du véhicule",
    "noWheel": "Une cabine sans volant",
    "futureCabin": "Objectif d’architecture de cabine",
    "ctaTitle": "Parlons de votre application de transport",
    "ctaBody": "Étudions vos trajets, conditions d’exploitation et plateformes de véhicules.",
    "contact": "Discuter de votre application",
    "planningNote": "Feuille de route des futurs camions électriques. Fonctions, conditions et calendrier soumis à validation et annonce officielle."
  },
  "pt": {
    "hero": "Condução inteligente",
    "intro": "Roteiro tecnológico para caminhões elétricos leves e pesados",
    "explore": "Explorar as três etapas",
    "roadmap": "Roteiro tecnológico",
    "roadmapTitle": "Da assistência à condução ao transporte autônomo",
    "roadmapIntro": "Três etapas previstas: assistência L2, autonomia em áreas definidas e pesquisa de longo prazo para todas as vias.",
    "planning": "Roteiro tecnológico",
    "stage": "Etapa",
    "longTerm": "Desenvolvimento de longo prazo",
    "stages": [
      {
        "title": "Assistência combinada L2",
        "subtitle": "Controle coordenado e supervisão contínua do motorista",
        "body": "A solução prevista combina ACC e centralização LCC para auxiliar velocidade, distância e direção dentro da faixa. A integração considera variações de carga, resposta de frenagem e características da direção dos veículos comerciais.",
        "features": [
          "Controle de velocidade e distância",
          "Centralização contínua na faixa",
          "Integração do controle do veículo"
        ]
      },
      {
        "title": "Autonomia em áreas definidas",
        "subtitle": "Transporte entre pontos em áreas definidas",
        "body": "Planejar transporte em portos, minas e locais logísticos, integrando localização, resposta a obstáculos, parada precisa e coordenação operacional.",
        "features": [
          "Áreas e rotas operacionais definidas",
          "Coordenação de carga e tarefas",
          "Tratamento de ocorrências e parada segura"
        ]
      },
      {
        "title": "Autonomia em todas as vias",
        "subtitle": "Ampliar a operação e repensar a cabine",
        "body": "Pesquisar a longo prazo a condução sem motorista em todas as vias, combinando percepção, decisões, controle e redundância de sistemas críticos.",
        "features": [
          "Percepção e decisão em vias complexas",
          "Redundância de sistemas críticos",
          "Arquitetura de cabine sem volante"
        ]
      }
    ],
    "scenariosLabel": "Explorar cenários de aplicação",
    "scenarios": [
      {
        "title": "Portos",
        "from": "Pátio de contêineres",
        "to": "Cais",
        "body": "Planejar transferências entre pátios e cais, coordenadas com carga e despacho."
      },
      {
        "title": "Minas",
        "from": "Ponto de carga",
        "to": "Ponto de descarga",
        "body": "Planejar transporte em rotas fixas considerando inclinação, piso e variações de carga."
      },
      {
        "title": "Locais logísticos",
        "from": "Docas do armazém",
        "to": "Centro de transferência",
        "body": "Planejar transferências lentas e parada precisa, coordenadas com armazéns e recarga."
      }
    ],
    "route": "Esquema de rota ponto a ponto",
    "routeNote": "Área operacional definida · Roteiro de desenvolvimento",
    "driverNote": "O L2 exige supervisão contínua e motorista pronto para intervir; as funções dependem das condições da via e da operação.",
    "imageNote": "Design do veículo",
    "noWheel": "Cabine sem volante",
    "futureCabin": "Objetivo de arquitetura da cabine",
    "ctaTitle": "Converse sobre sua aplicação de transporte",
    "ctaBody": "Converse sobre suas rotas, condições operacionais e plataformas de veículos.",
    "contact": "Discutir sua aplicação",
    "planningNote": "Roteiro para futuros caminhões elétricos. Funções, condições e datas sujeitas a validação e publicação oficial."
  },
  "vi": {
    "hero": "Lái xe thông minh",
    "intro": "Lộ trình công nghệ cho xe tải điện hạng nhẹ và hạng nặng",
    "explore": "Khám phá ba giai đoạn",
    "roadmap": "Lộ trình công nghệ",
    "roadmapTitle": "Từ hỗ trợ lái đến vận tải tự hành",
    "roadmapIntro": "Ba giai đoạn dự kiến: hỗ trợ L2, tự hành trong khu vực xác định và nghiên cứu dài hạn cho mọi tuyến đường.",
    "planning": "Lộ trình công nghệ",
    "stage": "Giai đoạn",
    "longTerm": "Phát triển dài hạn",
    "stages": [
      {
        "title": "Hỗ trợ lái kết hợp L2",
        "subtitle": "Điều khiển phối hợp, người lái giám sát liên tục",
        "body": "Giải pháp dự kiến kết hợp ACC và giữ giữa làn LCC để hỗ trợ tốc độ, khoảng cách và đánh lái trong làn. Tích hợp xét đến thay đổi tải trọng, phản ứng phanh và đặc tính lái của xe thương mại.",
        "features": [
          "Điều khiển tốc độ và khoảng cách",
          "Hỗ trợ giữ giữa làn liên tục",
          "Tích hợp điều khiển xe thương mại"
        ]
      },
      {
        "title": "Tự hành trong khu vực xác định",
        "subtitle": "Vận tải giữa các điểm trong khu vực xác định",
        "body": "Định hướng vận tải tại cảng, mỏ và khu logistics, phối hợp định vị, xử lý vật cản, dừng chính xác và điều độ.",
        "features": [
          "Khu vực và tuyến vận hành xác định",
          "Phối hợp điểm bốc dỡ và nhiệm vụ",
          "Xử lý bất thường và dừng an toàn"
        ]
      },
      {
        "title": "Tự hành trên mọi tuyến đường",
        "subtitle": "Mở rộng vận hành, thiết kế lại kiến trúc cabin",
        "body": "Nghiên cứu dài hạn việc vận hành không người lái trên mọi tuyến đường, kết hợp nhận thức, quyết định, điều khiển và dự phòng hệ thống quan trọng.",
        "features": [
          "Nhận thức và quyết định trên đường phức tạp",
          "Dự phòng các hệ thống chấp hành chính",
          "Kiến trúc cabin không vô lăng"
        ]
      }
    ],
    "scenariosLabel": "Khám phá các bối cảnh ứng dụng",
    "scenarios": [
      {
        "title": "Cảng",
        "from": "Bãi container",
        "to": "Khu cầu cảng",
        "body": "Định hướng trung chuyển giữa bãi và cầu cảng, phối hợp bốc dỡ và điều độ."
      },
      {
        "title": "Mỏ",
        "from": "Điểm bốc hàng",
        "to": "Điểm dỡ hàng",
        "body": "Định hướng vận tải trên tuyến cố định theo độ dốc, mặt đường và tải trọng."
      },
      {
        "title": "Khu logistics",
        "from": "Khu bốc dỡ kho",
        "to": "Điểm trung chuyển",
        "body": "Định hướng trung chuyển chậm và dừng chính xác, phối hợp kho và lịch sạc."
      }
    ],
    "route": "Sơ đồ tuyến từ điểm đến điểm",
    "routeNote": "Phạm vi vận hành xác định · Lộ trình phát triển",
    "driverNote": "L2 cần người lái giám sát liên tục và sẵn sàng can thiệp; tính năng phụ thuộc điều kiện đường và vận hành.",
    "imageNote": "Thiết kế xe",
    "noWheel": "Cabin không vô lăng",
    "futureCabin": "Mục tiêu kiến trúc cabin",
    "ctaTitle": "Trao đổi ứng dụng vận tải của bạn",
    "ctaBody": "Trao đổi nhu cầu theo tuyến đường, điều kiện vận hành và nền tảng xe.",
    "contact": "Trao đổi ứng dụng",
    "planningNote": "Lộ trình cho xe tải điện tương lai. Tính năng, điều kiện và thời điểm phụ thuộc kiểm chứng và công bố chính thức."
  }
};
