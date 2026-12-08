import type { Language } from "./LanguageContext";

export type DrivingTechnicalCopy = {
  platformsTitle: string;
  platforms: [{ title: string; uses: string }, { title: string; uses: string }];
  modes: [{ title: string; axis: string; body: string }, { title: string; axis: string; body: string }];
  safetyTitle: string; safetyIntro: string;
  safety: [{ title: string; body: string }, { title: string; body: string }, { title: string; body: string }, { title: string; body: string }];
  researchTitle: string; research: [string, string, string, string];
};

export const drivingTechnicalCopy: Record<Language, DrivingTechnicalCopy> = {
  "zh": {
    "platformsTitle": "未来电动商用车平台",
    "platforms": [
      {
        "title": "电动轻卡",
        "uses": "城市配送 · 园区短驳"
      },
      {
        "title": "电动重卡",
        "uses": "区域物流 · 高速干线"
      }
    ],
    "modes": [
      {
        "title": "自适应巡航",
        "axis": "纵向控制",
        "body": "按设定车速与前车状态调节驱动和制动，辅助保持车距。"
      },
      {
        "title": "车道居中控制",
        "axis": "横向控制",
        "body": "在车道边界清晰时，持续提供车道居中辅助。"
      }
    ],
    "safetyTitle": "主动安全功能规划",
    "safetyIntro": "围绕风险识别、分级告警和必要的车辆干预开展配套功能开发，具体配置按平台与运行工况确定。",
    "safety": [
      {
        "title": "前向碰撞预警与紧急制动",
        "body": "碰撞风险预警与必要时的紧急制动。"
      },
      {
        "title": "车道偏离预警",
        "body": "监测非预期车道偏离并提醒驾驶员。"
      },
      {
        "title": "侧向盲区预警",
        "body": "监测侧向盲区目标并提供风险提醒。"
      },
      {
        "title": "驾驶员状态监测",
        "body": "识别疲劳、分心状态并提醒驾驶员。"
      }
    ],
    "researchTitle": "长期研发重点",
    "research": [
      "复杂道路环境感知与定位",
      "交通行为预测与决策控制",
      "转向、制动与供电冗余研究",
      "场景覆盖与系统验证"
    ]
  },
  "en": {
    "platformsTitle": "Future electric commercial platforms",
    "platforms": [
      {
        "title": "Electric light-duty trucks",
        "uses": "Urban distribution · Site transfers"
      },
      {
        "title": "Electric heavy-duty trucks",
        "uses": "Regional logistics · Highway transport"
      }
    ],
    "modes": [
      {
        "title": "Adaptive cruise control",
        "axis": "Longitudinal control",
        "body": "Regulate speed and following distance through coordinated propulsion and braking."
      },
      {
        "title": "Lane centring control",
        "axis": "Lateral control",
        "body": "Provide continuous steering assistance within clearly detected lane boundaries."
      }
    ],
    "safetyTitle": "Planned active safety functions",
    "safetyIntro": "Develop alongside coordinated L2 assistance, with availability defined by platform and operating conditions.",
    "safety": [
      {
        "title": "Forward collision warning and emergency braking",
        "body": "Collision warnings and conditional emergency braking."
      },
      {
        "title": "Lane departure warning",
        "body": "Alerts for unintended lane departure."
      },
      {
        "title": "Blind-spot warning",
        "body": "Warnings for side objects and turning blind spots."
      },
      {
        "title": "Driver monitoring",
        "body": "Alerts for driver fatigue and distraction."
      }
    ],
    "researchTitle": "Long-term research priorities",
    "research": [
      "Perception and localisation in complex road environments",
      "Traffic prediction, decisions and motion control",
      "Steering, braking and power redundancy",
      "Scenario coverage and system validation"
    ]
  },
  "es": {
    "platformsTitle": "Futuras plataformas comerciales eléctricas",
    "platforms": [
      {
        "title": "Camiones eléctricos ligeros",
        "uses": "Distribución urbana · Traslados internos"
      },
      {
        "title": "Camiones eléctricos pesados",
        "uses": "Logística regional · Transporte por autopista"
      }
    ],
    "modes": [
      {
        "title": "ACC: crucero adaptativo",
        "axis": "Control longitudinal",
        "body": "Regular la velocidad y la distancia mediante el control de tracción y frenado."
      },
      {
        "title": "LCC: centrado de carril",
        "axis": "Control lateral",
        "body": "Asistir la dirección de forma continua cuando se detectan los límites del carril."
      }
    ],
    "safetyTitle": "Funciones de seguridad activa previstas",
    "safetyIntro": "Desarrollo junto con la asistencia L2; disponibilidad definida por plataforma y condiciones operativas.",
    "safety": [
      {
        "title": "Aviso frontal y frenado de emergencia",
        "body": "Avisos de colisión y frenado de emergencia bajo condiciones definidas."
      },
      {
        "title": "Aviso de salida de carril",
        "body": "Alertas de salida involuntaria del carril."
      },
      {
        "title": "Aviso de ángulo muerto",
        "body": "Avisos de objetos laterales y ángulos muertos al girar."
      },
      {
        "title": "Supervisión del conductor",
        "body": "Alertas de fatiga y distracción del conductor."
      }
    ],
    "researchTitle": "Prioridades de investigación",
    "research": [
      "Percepción y localización en vías complejas",
      "Predicción del tráfico, decisión y control",
      "Redundancia de dirección, frenos y energía",
      "Cobertura de escenarios y validación"
    ]
  },
  "ar": {
    "platformsTitle": "منصات تجارية كهربائية مستقبلية",
    "platforms": [
      {
        "title": "شاحنات كهربائية خفيفة",
        "uses": "توزيع حضري · نقل داخل المواقع"
      },
      {
        "title": "شاحنات كهربائية ثقيلة",
        "uses": "لوجستيات إقليمية · نقل على الطرق السريعة"
      }
    ],
    "modes": [
      {
        "title": "ACC مثبت السرعة المتكيف",
        "axis": "تحكم طولي",
        "body": "تنظيم السرعة ومسافة التتابع عبر التحكم المنسق بالدفع والكبح."
      },
      {
        "title": "LCC توسيط المسار",
        "axis": "تحكم جانبي",
        "body": "مساعدة مستمرة في التوجيه عند وضوح حدود المسار."
      }
    ],
    "safetyTitle": "وظائف السلامة النشطة المخططة",
    "safetyIntro": "تُطور بالتوازي مع مساعدة L2، ويُحدد توفرها حسب المنصة وظروف التشغيل.",
    "safety": [
      {
        "title": "تحذير أمامي وكبح طارئ",
        "body": "تحذير من الاصطدام وكبح طارئ عند تحقق شروط التدخل."
      },
      {
        "title": "تحذير مغادرة المسار",
        "body": "تنبيه عند مغادرة المسار دون قصد."
      },
      {
        "title": "تحذير النقاط العمياء",
        "body": "تحذير من الأجسام الجانبية والنقاط العمياء عند الانعطاف."
      },
      {
        "title": "مراقبة السائق",
        "body": "تنبيه عند رصد إرهاق السائق أو تشتته."
      }
    ],
    "researchTitle": "أولويات البحث طويل الأمد",
    "research": [
      "الإدراك وتحديد الموقع في بيئات طرق معقدة",
      "توقع حركة المرور والقرار والتحكم",
      "احتياطيات التوجيه والكبح والطاقة",
      "تغطية السيناريوهات والتحقق من النظام"
    ]
  },
  "fr": {
    "platformsTitle": "Futures plateformes commerciales électriques",
    "platforms": [
      {
        "title": "Camions électriques légers",
        "uses": "Distribution urbaine · Transferts sur site"
      },
      {
        "title": "Camions électriques lourds",
        "uses": "Logistique régionale · Autoroute"
      }
    ],
    "modes": [
      {
        "title": "ACC : régulateur adaptatif",
        "axis": "Contrôle longitudinal",
        "body": "Réguler vitesse et distance par une commande coordonnée de la propulsion et du freinage."
      },
      {
        "title": "LCC : centrage dans la voie",
        "axis": "Contrôle latéral",
        "body": "Assister la direction en continu lorsque les limites de la voie sont détectées."
      }
    ],
    "safetyTitle": "Fonctions de sécurité active prévues",
    "safetyIntro": "Développement parallèle à l'assistance L2, avec disponibilité définie par la plateforme et les conditions d'utilisation.",
    "safety": [
      {
        "title": "Alerte frontale et freinage d'urgence",
        "body": "Alerte de collision et freinage d’urgence sous conditions définies."
      },
      {
        "title": "Alerte de franchissement de ligne",
        "body": "Alerte de sortie involontaire de voie."
      },
      {
        "title": "Alerte d'angle mort",
        "body": "Alerte pour les objets latéraux et les angles morts en virage."
      },
      {
        "title": "Surveillance du conducteur",
        "body": "Alertes de fatigue et de distraction du conducteur."
      }
    ],
    "researchTitle": "Priorités de recherche à long terme",
    "research": [
      "Perception et localisation en milieu routier complexe",
      "Prédiction du trafic, décision et commande",
      "Redondance direction, freinage et alimentation",
      "Couverture des scénarios et validation"
    ]
  },
  "pt": {
    "platformsTitle": "Futuras plataformas comerciais elétricas",
    "platforms": [
      {
        "title": "Caminhões elétricos leves",
        "uses": "Distribuição urbana · Transporte local"
      },
      {
        "title": "Caminhões elétricos pesados",
        "uses": "Logística regional · Rodovias"
      }
    ],
    "modes": [
      {
        "title": "ACC: piloto automático adaptativo",
        "axis": "Controle longitudinal",
        "body": "Regular velocidade e distância com controle coordenado da tração e dos freios."
      },
      {
        "title": "LCC: centralização na faixa",
        "axis": "Controle lateral",
        "body": "Oferecer assistência contínua de direção com limites de faixa detectáveis."
      }
    ],
    "safetyTitle": "Funções de segurança ativa previstas",
    "safetyIntro": "Desenvolver em conjunto com a assistência L2; disponibilidade definida por plataforma e condições operacionais.",
    "safety": [
      {
        "title": "Alerta frontal e frenagem de emergência",
        "body": "Alertas de colisão e frenagem de emergência sob condições definidas."
      },
      {
        "title": "Alerta de saída de faixa",
        "body": "Alertas de saída involuntária de faixa."
      },
      {
        "title": "Alerta de ponto cego",
        "body": "Alertas de objetos laterais e pontos cegos em curvas."
      },
      {
        "title": "Monitoramento do motorista",
        "body": "Alertas de fadiga e distração do motorista."
      }
    ],
    "researchTitle": "Prioridades de pesquisa de longo prazo",
    "research": [
      "Percepção e localização em vias complexas",
      "Previsão do tráfego, decisão e controle",
      "Redundância de direção, freios e energia",
      "Cobertura de cenários e validação"
    ]
  },
  "vi": {
    "platformsTitle": "Nền tảng xe thương mại điện tương lai",
    "platforms": [
      {
        "title": "Xe tải điện hạng nhẹ",
        "uses": "Giao hàng đô thị · Trung chuyển nội khu"
      },
      {
        "title": "Xe tải điện hạng nặng",
        "uses": "Logistics khu vực · Vận tải cao tốc"
      }
    ],
    "modes": [
      {
        "title": "ACC: kiểm soát hành trình thích ứng",
        "axis": "Điều khiển dọc",
        "body": "Điều chỉnh tốc độ và khoảng cách bằng phối hợp truyền động và phanh."
      },
      {
        "title": "LCC: giữ giữa làn",
        "axis": "Điều khiển ngang",
        "body": "Hỗ trợ đánh lái liên tục khi nhận diện rõ ranh giới làn đường."
      }
    ],
    "safetyTitle": "Chức năng an toàn chủ động dự kiến",
    "safetyIntro": "Phát triển cùng hỗ trợ L2; cấu hình được xác định theo nền tảng và điều kiện vận hành.",
    "safety": [
      {
        "title": "Cảnh báo phía trước và phanh khẩn cấp",
        "body": "Cảnh báo va chạm và phanh khẩn cấp khi đủ điều kiện."
      },
      {
        "title": "Cảnh báo lệch làn",
        "body": "Cảnh báo lệch làn ngoài ý muốn."
      },
      {
        "title": "Cảnh báo điểm mù",
        "body": "Cảnh báo vật thể bên hông và điểm mù khi rẽ."
      },
      {
        "title": "Giám sát người lái",
        "body": "Cảnh báo mệt mỏi và mất tập trung."
      }
    ],
    "researchTitle": "Ưu tiên nghiên cứu dài hạn",
    "research": [
      "Nhận thức và định vị trong môi trường đường phức tạp",
      "Dự đoán giao thông, quyết định và điều khiển",
      "Dự phòng lái, phanh và nguồn điện",
      "Phạm vi tình huống và kiểm chứng hệ thống"
    ]
  }
};
