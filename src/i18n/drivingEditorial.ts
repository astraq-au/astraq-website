import type { Language } from "./LanguageContext";

type EditorialCopy = {
  modelNote: string; overview: [string, string, string]; coreTitle: string;
  environmentNote: string; oddTitle: string; oddBody: string; cabinBody: string;
  researchDetails: [string, string, string, string];
};

export const drivingEditorialCopy: Record<Language, EditorialCopy> = {
  "zh": {
    "modelNote": "车型设计展示 · 功能研发规划",
    "overview": [
      "驾驶员持续监督",
      "港口、矿区与园区",
      "全道路长期研发"
    ],
    "coreTitle": "核心控制功能",
    "environmentNote": "作业环境参考",
    "oddTitle": "运行边界与作业条件",
    "oddBody": "明确路线、速度、天气与场站规则；异常时安全停车并联动调度。",
    "cabinBody": "研究驾驶室与自动驾驶、冗余执行及应急处置系统的协同。",
    "researchDetails": [
      "融合道路、车辆与周边目标信息，建立稳定的环境认知。",
      "结合交通参与者行为预测，形成可执行的行驶决策。",
      "研究关键系统冗余、故障诊断与降级处置。",
      "逐步扩大场景覆盖，以系统测试与整车验证支撑边界扩展。"
    ]
  },
  "en": {
    "modelNote": "Vehicle design · Driving automation roadmap",
    "overview": [
      "Continuous driver supervision",
      "Ports, mines and logistics sites",
      "Long-term research for all roads"
    ],
    "coreTitle": "Core control functions",
    "environmentNote": "Operating environment reference",
    "oddTitle": "Operating boundaries and site conditions",
    "oddBody": "Define routes, speeds, weather limits and site rules; plan safe stopping and dispatch coordination for exceptions.",
    "cabinBody": "Study cabin integration with autonomous control, redundant actuation and emergency response.",
    "researchDetails": [
      "Combine road, vehicle and surrounding-object information into robust environmental perception.",
      "Connect traffic-behaviour prediction with executable driving decisions.",
      "Study critical-system redundancy, fault diagnosis and degraded operation.",
      "Extend scenario coverage through system testing and whole-vehicle validation."
    ]
  },
  "es": {
    "modelNote": "Diseño del vehículo · Plan de desarrollo",
    "overview": [
      "Supervisión continua del conductor",
      "Puertos, minas y centros logísticos",
      "Investigación para todas las vías"
    ],
    "coreTitle": "Funciones principales de control",
    "environmentNote": "Entorno operativo de referencia",
    "oddTitle": "Límites operativos y condiciones del centro",
    "oddBody": "Definir rutas, velocidades, clima y reglas; prever parada segura y coordinación con el centro de control ante incidencias.",
    "cabinBody": "Estudiar la integración de cabina, control autónomo, actuación redundante y respuesta a emergencias.",
    "researchDetails": [
      "Integrar información de la vía, el vehículo y su entorno.",
      "Vincular predicción del tráfico con decisiones ejecutables.",
      "Estudiar redundancia, diagnóstico y funcionamiento degradado.",
      "Ampliar escenarios mediante pruebas del sistema y del vehículo."
    ]
  },
  "ar": {
    "modelNote": "تصميم المركبة · خارطة تطوير الوظائف",
    "overview": [
      "إشراف مستمر من السائق",
      "الموانئ والمناجم والمواقع اللوجستية",
      "أبحاث طويلة الأمد لجميع الطرق"
    ],
    "coreTitle": "وظائف التحكم الأساسية",
    "environmentNote": "بيئة تشغيل مرجعية",
    "oddTitle": "حدود التشغيل وظروف الموقع",
    "oddBody": "تحديد المسارات والسرعات والطقس وقواعد الموقع، مع توقف آمن وتنسيق تشغيلي عند الحالات الاستثنائية.",
    "cabinBody": "دراسة تكامل المقصورة مع التحكم الذاتي والتنفيذ الاحتياطي والاستجابة للطوارئ.",
    "researchDetails": [
      "دمج معلومات الطريق والمركبة والأجسام المحيطة.",
      "ربط توقع سلوك المرور بقرارات قيادة قابلة للتنفيذ.",
      "دراسة الاحتياطيات وتشخيص الأعطال والتشغيل المتدهور.",
      "توسيع السيناريوهات باختبارات النظام والتحقق من المركبة."
    ]
  },
  "fr": {
    "modelNote": "Design du véhicule · Feuille de route",
    "overview": [
      "Supervision continue du conducteur",
      "Ports, mines et sites logistiques",
      "Recherche pour toutes les routes"
    ],
    "coreTitle": "Fonctions de commande essentielles",
    "environmentNote": "Environnement opérationnel de référence",
    "oddTitle": "Limites opérationnelles et conditions du site",
    "oddBody": "Définir trajets, vitesses, météo et règles du site ; prévoir arrêt sûr et coordination de l’exploitation en cas d’incident.",
    "cabinBody": "Étudier l’intégration de la cabine, du contrôle autonome, des actionneurs redondants et de la réponse d’urgence.",
    "researchDetails": [
      "Fusionner les informations de la route, du véhicule et de l’environnement.",
      "Relier prévision du trafic et décisions exécutables.",
      "Étudier redondance, diagnostic et fonctionnement dégradé.",
      "Élargir les scénarios par essais système et validation du véhicule."
    ]
  },
  "pt": {
    "modelNote": "Design do veículo · Plano de desenvolvimento",
    "overview": [
      "Supervisão contínua do motorista",
      "Portos, minas e locais logísticos",
      "Pesquisa para todas as vias"
    ],
    "coreTitle": "Funções principais de controle",
    "environmentNote": "Ambiente operacional de referência",
    "oddTitle": "Limites operacionais e condições do local",
    "oddBody": "Definir rotas, velocidades, clima e regras; prever parada segura e coordenação operacional em situações excepcionais.",
    "cabinBody": "Estudar a integração da cabine com controle autônomo, atuação redundante e resposta a emergências.",
    "researchDetails": [
      "Integrar informações da via, veículo e objetos próximos.",
      "Conectar previsão de tráfego a decisões executáveis.",
      "Estudar redundância, diagnóstico e operação degradada.",
      "Ampliar cenários com testes do sistema e validação do veículo."
    ]
  },
  "vi": {
    "modelNote": "Thiết kế xe · Lộ trình phát triển",
    "overview": [
      "Người lái giám sát liên tục",
      "Cảng, mỏ và khu logistics",
      "Nghiên cứu dài hạn cho mọi tuyến đường"
    ],
    "coreTitle": "Chức năng điều khiển chính",
    "environmentNote": "Môi trường vận hành tham khảo",
    "oddTitle": "Giới hạn và điều kiện vận hành",
    "oddBody": "Xác định tuyến, tốc độ, thời tiết và quy tắc; dự kiến dừng an toàn và phối hợp điều độ khi có bất thường.",
    "cabinBody": "Nghiên cứu phối hợp cabin với điều khiển tự hành, chấp hành dự phòng và ứng phó khẩn cấp.",
    "researchDetails": [
      "Kết hợp thông tin đường, xe và đối tượng xung quanh.",
      "Liên kết dự đoán giao thông với quyết định thực thi.",
      "Nghiên cứu dự phòng, chẩn đoán lỗi và vận hành suy giảm.",
      "Mở rộng tình huống qua thử nghiệm hệ thống và kiểm chứng xe."
    ]
  }
};
