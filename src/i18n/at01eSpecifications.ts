import type { Language } from "./LanguageContext";

type Localized = Record<Language, string>;

function copy(en: string, zh: string, es: string, ar: string, fr: string, pt: string, vi: string): Localized {
  return { en, zh, es, ar, fr, pt, vi };
}

// Chassis reference: Technical Specification, 4.5T RHD Electric Light Truck, 2026-10-30.
// Website battery capacity and range target follow the vehicle configuration brief.
const specification = {
  drive: "4×2",
  grossMass: 4495,
  batteryCapacity: 100.07,
  targetRange: 350,
  maxDcChargingPower: 120,
  ratedPower: 80,
  peakPower: 160,
  ratedTorque: 180,
  peakTorque: 450,
  motorSpeed: 10000,
  wheelbase: 3365,
  length: 5995,
  width: 2260,
  height: 3010,
  maxSpeed: 100,
  gradeability: 25,
  seating: 3,
  bodyLength: 4280,
  bodyWidth: 2100,
  bodyHeight: 2100,
  motor: "ZSB230B00",
  tyres: "7.00R16LT 8PR",
  frontAxleGrade: 3,
  rearAxleGrade: 5,
} as const;

const labels = {
  drive: copy("Drive configuration", "驱动形式", "Configuración de tracción", "تكوين الدفع", "Configuration de traction", "Configuração de tração", "Cấu hình dẫn động"),
  mass: copy("Maximum permissible gross mass", "最大允许总质量", "Masa máxima autorizada", "الكتلة الإجمالية القصوى المسموح بها", "Masse maximale autorisée", "Peso bruto total máximo permitido", "Khối lượng toàn bộ tối đa cho phép"),
  battery: copy("Traction battery capacity", "动力电池容量", "Capacidad de la batería de tracción", "سعة بطارية الدفع", "Capacité de la batterie de traction", "Capacidade da bateria de tração", "Dung lượng pin kéo"),
  range: copy("Target driving range", "目标续航里程", "Autonomía objetivo", "مدى السير المستهدف", "Autonomie visée", "Autonomia prevista como meta", "Quãng đường mục tiêu"),
  peakPower: copy("Peak motor power", "电机峰值功率", "Potencia máxima del motor", "القدرة القصوى للمحرك", "Puissance maximale du moteur", "Potência máxima do motor", "Công suất cực đại của động cơ"),
  power: copy("Motor power (rated / peak)", "电机功率（额定 / 峰值）", "Potencia del motor (nominal / máxima)", "قدرة المحرك (الاسمية / القصوى)", "Puissance du moteur (nominale / maximale)", "Potência do motor (nominal / máxima)", "Công suất động cơ (định mức / cực đại)"),
  torque: copy("Motor torque (rated / peak)", "电机扭矩（额定 / 峰值）", "Par del motor (nominal / máximo)", "عزم المحرك (الاسمي / الأقصى)", "Couple du moteur (nominal / maximal)", "Torque do motor (nominal / máximo)", "Mô-men xoắn (định mức / cực đại)"),
  dimensions: copy("Dimensions with air deflector (L × W × H)", "外形尺寸（长 × 宽 × 高，含导流罩）", "Dimensiones con deflector (largo × ancho × alto)", "الأبعاد مع عاكس الهواء (الطول × العرض × الارتفاع)", "Dimensions avec déflecteur (L × l × H)", "Dimensões com defletor (C × L × A)", "Kích thước có mui hướng gió (dài × rộng × cao)"),
  wheelbase: copy("Wheelbase", "轴距", "Distancia entre ejes", "قاعدة العجلات", "Empattement", "Distância entre eixos", "Chiều dài cơ sở"),
  speed: copy("Maximum speed", "最高车速", "Velocidad máxima", "السرعة القصوى", "Vitesse maximale", "Velocidade máxima", "Tốc độ tối đa"),
  grade: copy("Maximum gradeability", "最大爬坡度", "Pendiente superable", "أقصى قدرة على صعود المنحدرات", "Pente maximale franchissable", "Capacidade máxima de subida", "Khả năng leo dốc tối đa"),
  cab: copy("Cab", "驾驶室", "Cabina", "الكابينة", "Cabine", "Cabine", "Ca-bin"),
  charging: copy("Charging ports", "充电接口", "Puertos de carga", "منافذ الشحن", "Prises de recharge", "Portas de recarga", "Cổng sạc"),
  acCharging: copy("AC slow charging", "交流慢充", "Carga lenta en CA", "الشحن البطيء بالتيار المتردد", "Recharge lente en courant alternatif", "Recarga lenta em CA", "Sạc chậm AC"),
  dcCharging: copy("DC fast charging", "直流快充", "Carga rápida en CC", "الشحن السريع بالتيار المستمر", "Recharge rapide en courant continu", "Recarga rápida em CC", "Sạc nhanh DC"),
  maxDcChargingPower: copy("Maximum DC charging power", "直流快充最大功率", "Potencia máxima de carga en CC", "القدرة القصوى للشحن بالتيار المستمر", "Puissance maximale de recharge en courant continu", "Potência máxima de recarga em CC", "Công suất sạc DC tối đa"),
  axleGrades: copy("Axle component grades (front / rear)", "车桥部件级别（前 / 后）", "Categorías de los componentes de los ejes (delantero / trasero)", "فئات مكونات المحاور (الأمامي / الخلفي)", "Classes des composants d’essieu (avant / arrière)", "Classes dos componentes dos eixos (dianteiro / traseiro)", "Cấp linh kiện cầu xe (trước / sau)"),
  tyres: copy("Tyres", "轮胎规格", "Neumáticos", "الإطارات", "Pneumatiques", "Pneus", "Lốp"),
  motor: copy("Electric motor", "驱动电机", "Motor eléctrico", "المحرك الكهربائي", "Moteur électrique", "Motor elétrico", "Động cơ điện"),
  cooling: copy("Drive system cooling", "驱动系统冷却", "Refrigeración de la propulsión", "تبريد منظومة الدفع", "Refroidissement du système de traction", "Arrefecimento do sistema de tração", "Làm mát hệ thống dẫn động"),
  steering: copy("Electric power steering", "电动助力转向", "Dirección asistida eléctrica", "التوجيه الكهربائي المعزز", "Direction assistée électrique", "Direção com assistência elétrica", "Trợ lực lái điện"),
  motorSpeed: copy("Maximum motor speed", "电机最高转速", "Régimen máximo del motor", "السرعة القصوى للمحرك", "Régime maximal du moteur", "Rotação máxima do motor", "Tốc độ động cơ tối đa"),
  cargoBox: copy("Enclosed cargo box", "封闭式货箱", "Caja de carga cerrada", "صندوق شحن مغلق", "Caisse fermée", "Baú de carga fechado", "Thùng hàng kín"),
  cargoDimensions: copy("Internal box dimensions (L × W × H)", "货箱内部尺寸（长 × 宽 × 高）", "Dimensiones interiores (largo × ancho × alto)", "الأبعاد الداخلية للصندوق (الطول × العرض × الارتفاع)", "Dimensions intérieures (L × l × H)", "Dimensões internas (C × L × A)", "Kích thước lọt lòng (dài × rộng × cao)"),
  rearDoors: copy("Rear access", "货箱后部", "Acceso trasero", "الوصول الخلفي", "Accès arrière", "Acesso traseiro", "Lối mở phía sau"),
  sideDoors: copy("Side access", "货箱侧部", "Acceso lateral", "الوصول الجانبي", "Accès latéral", "Acesso lateral", "Lối mở bên hông"),
};

export const at01eCopy = {
  overview: copy(
    "The AT01E is a battery-electric light truck for urban delivery fleets and local logistics.",
    "AT01E 是面向城市配送车队和本地物流的纯电轻卡。",
    "El AT01E es un camión ligero eléctrico a batería para flotas de reparto urbano y logística local.",
    "AT01E شاحنة خفيفة كهربائية بالبطارية لأساطيل التوصيل داخل المدن والخدمات اللوجستية المحلية.",
    "L’AT01E est un camion léger électrique à batterie destiné aux flottes de livraison urbaine et à la logistique locale.",
    "O AT01E é um caminhão leve elétrico a bateria para frotas de entregas urbanas e operações de logística local.",
    "AT01E là xe tải nhẹ thuần điện dành cho đội xe giao hàng đô thị và vận tải nội vùng.",
  ),
  reference: copy(
    "Reference configuration. Confirm the final vehicle specification and charging compatibility for your market.",
    "以下为参考配置。实际交付配置与充电兼容性以销售市场确认的信息为准。",
    "Configuración de referencia. Confirme las especificaciones finales y la compatibilidad de carga para su mercado.",
    "هذه مواصفات مرجعية. تحقّق من المواصفات النهائية للمركبة وتوافق الشحن في سوقك.",
    "Configuration de référence. Vérifiez les caractéristiques définitives du véhicule et la compatibilité de recharge sur votre marché.",
    "Configuração de referência. Confirme a especificação final e a compatibilidade de recarga para seu mercado.",
    "Cấu hình tham chiếu. Vui lòng xác nhận thông số xe bàn giao và khả năng tương thích sạc tại thị trường của bạn.",
  ),
  rangeNote: copy(
    "The range target is pending AT01E vehicle testing. Actual range varies with payload, route, speed and temperature.",
    "续航目标以 AT01E 实车测试为准。实际续航受载重、路线、车速和温度影响。",
    "La autonomía objetivo está pendiente de validación mediante pruebas del AT01E. La autonomía real depende de la carga útil, la ruta, la velocidad y la temperatura.",
    "يحتاج مدى السير المستهدف إلى التحقق باختبارات مركبة AT01E. يختلف المدى الفعلي وفقًا للحمولة والمسار والسرعة ودرجة الحرارة.",
    "L’autonomie visée reste à confirmer par des essais sur l’AT01E. L’autonomie réelle varie selon la charge utile, le parcours, la vitesse et la température.",
    "A meta de autonomia depende de validação em testes com o AT01E. A autonomia real varia conforme a carga útil, a rota, a velocidade e a temperatura.",
    "Cần xác nhận quãng đường mục tiêu qua thử nghiệm thực tế AT01E. Quãng đường thực tế thay đổi tùy tải trọng, tuyến đường, tốc độ và nhiệt độ.",
  ),
  safetyHeading: copy("Braking and safety systems", "制动与安全防护", "Sistemas de frenado y seguridad", "أنظمة الكبح والسلامة", "Freinage et systèmes de sécurité", "Sistemas de frenagem e segurança", "Hệ thống phanh và an toàn"),
  safetyIntro: copy("Driver assistance and vehicle protection", "驾驶辅助与车辆防护", "Asistencia a la conducción y protección del vehículo", "مساعدة السائق وحماية المركبة", "Aide à la conduite et protection du véhicule", "Assistência à condução e proteção do veículo", "Hỗ trợ lái và bảo vệ xe"),
  powerIntro: copy(
    "The rear e-axle combines the permanent-magnet synchronous motor, reduction gear and axle in one assembly. Regenerative braking recovers energy during deceleration.",
    "后置集成式电驱桥将永磁同步电机、减速器和车桥集成在一起。减速时，再生制动可回收能量。",
    "El eje eléctrico trasero integra el motor síncrono de imanes permanentes, el reductor y el eje en un solo conjunto. El frenado regenerativo recupera energía al desacelerar.",
    "يدمج المحور الكهربائي الخلفي المحرك المتزامن بمغناطيس دائم وترس التخفيض والمحور في وحدة واحدة، ويستعيد الكبح التجديدي الطاقة أثناء التباطؤ.",
    "L’essieu électrique arrière réunit le moteur synchrone à aimants permanents, le réducteur et l’essieu dans un même ensemble. Le freinage régénératif récupère de l’énergie lors des décélérations.",
    "O eixo elétrico traseiro reúne o motor síncrono de ímãs permanentes, o redutor e o eixo em um só conjunto. A frenagem regenerativa recupera energia durante a desaceleração.",
    "Cầu điện phía sau tích hợp động cơ đồng bộ nam châm vĩnh cửu, bộ giảm tốc và cầu xe trong một cụm. Phanh tái sinh thu hồi năng lượng khi xe giảm tốc.",
  ),
  bodyEyebrow: copy("Cargo body", "货箱配置", "Carrocería de carga", "هيكل الشحن", "Carrosserie de fret", "Carroceria de carga", "Cấu hình thùng hàng"),
  bodyHeading: copy("Enclosed box for urban deliveries", "面向城市配送的封闭式货箱", "Caja cerrada para reparto urbano", "صندوق مغلق للتوصيل داخل المدن", "Caisse fermée pour la livraison urbaine", "Baú fechado para entregas urbanas", "Thùng kín cho giao hàng đô thị"),
  bodyIntro: copy(
    "Rear double doors and a full-opening right side provide two ways to access the load.",
    "货箱采用后部双开门和右侧全开门，方便从车尾或右侧装卸。",
    "Las puertas dobles traseras y la apertura completa del lado derecho permiten acceder a la carga desde dos lados.",
    "يتيح الباب الخلفي المزدوج والفتح الكامل من الجانب الأيمن الوصول إلى الحمولة من جهتين.",
    "Les portes arrière à deux battants et l’ouverture intégrale du côté droit permettent de charger par l’arrière ou le côté.",
    "As portas traseiras duplas e a abertura total do lado direito permitem acessar a carga pela traseira ou pela lateral.",
    "Cửa sau hai cánh và cửa mở toàn bộ bên phải cho phép xếp dỡ hàng từ hai phía.",
  ),
  features: [
    copy("4×2 electric chassis for city delivery and local logistics.", "4×2 纯电底盘，面向城市配送与本地物流。", "Chasis eléctrico 4×2 para reparto urbano y logística local.", "شاسيه كهربائي 4×2 للتوصيل داخل المدن والخدمات اللوجستية المحلية.", "Châssis électrique 4×2 pour la livraison urbaine et la logistique locale.", "Chassi elétrico 4×2 para entregas urbanas e logística local.", "Sát-xi thuần điện 4×2 dành cho giao hàng đô thị và vận tải nội vùng."),
    copy("Right-hand-drive cab with three seats.", "右舵驾驶室，设有三个座位。", "Cabina de tres plazas con volante a la derecha.", "كابينة بثلاثة مقاعد ومقود على اليمين.", "Cabine à trois places avec volant à droite.", "Cabine de três lugares com volante à direita.", "Ca-bin ba chỗ ngồi, tay lái bên phải."),
    copy("Electric drive produces no tailpipe emissions in use.", "纯电驱动，行驶时无尾气排放。", "La propulsión eléctrica no genera emisiones de escape durante el uso.", "لا ينتج الدفع الكهربائي انبعاثات من العادم أثناء التشغيل.", "La propulsion électrique ne rejette pas d’émissions à l’échappement en service.", "A tração elétrica não produz emissões de escapamento durante o uso.", "Hệ dẫn động điện không phát thải khí xả khi vận hành."),
    copy("Rear and right-side cargo doors suit different loading bays.", "后部和右侧均可装卸，适应不同装卸位。", "Las puertas de carga traseras y del lado derecho se adaptan a distintos muelles de carga.", "تتيح أبواب الحمولة الخلفية والجانبية اليمنى التحميل في مساحات مختلفة.", "Les portes arrière et latérales droites s’adaptent à différentes zones de chargement.", "As portas de carga traseiras e do lado direito atendem a diferentes áreas de carga.", "Cửa thùng phía sau và bên phải phù hợp với nhiều vị trí xếp dỡ."),
  ],
};

const safety = [
  {
    id: "aebs",
    title: copy("Emergency braking (AEBS)", "自动紧急制动（AEBS）", "Frenado de emergencia (AEBS)", "الكبح الطارئ (AEBS)", "Freinage d’urgence (AEBS)", "Frenagem de emergência (AEBS)", "Phanh khẩn cấp (AEBS)"),
    description: copy(
      "Can automatically apply braking to help mitigate an imminent forward collision.",
      "当前方存在紧迫碰撞风险时，系统可自动施加制动，帮助减轻碰撞后果。",
      "Puede aplicar el freno automáticamente para ayudar a mitigar una colisión frontal inminente.",
      "يمكن للنظام الكبح تلقائيًا للمساعدة في الحد من أثر اصطدام أمامي وشيك.",
      "Peut déclencher automatiquement le freinage pour aider à atténuer un choc frontal imminent.",
      "Pode acionar os freios automaticamente para ajudar a reduzir a gravidade de uma colisão frontal iminente.",
      "Có thể tự động kích hoạt phanh để giảm mức độ nghiêm trọng của va chạm phía trước sắp xảy ra.",
    ),
  },
  {
    id: "fcws",
    title: copy("Forward collision warning (FCWS)", "前向碰撞预警（FCWS）", "Alerta de colisión frontal (FCWS)", "التحذير من الاصطدام الأمامي (FCWS)", "Alerte de collision frontale (FCWS)", "Alerta de colisão frontal (FCWS)", "Cảnh báo va chạm phía trước (FCWS)"),
    description: copy(
      "Alerts the driver to a potential collision ahead.", "识别到前方潜在碰撞风险时提醒驾驶员。",
      "Avisa al conductor de una posible colisión por delante.", "ينبّه السائق إلى احتمال وقوع اصطدام أمامي.",
      "Avertit le conducteur d’un risque de collision à l’avant.", "Alerta o motorista sobre um possível risco de colisão à frente.",
      "Cảnh báo người lái khi có nguy cơ va chạm phía trước.",
    ),
  },
  {
    id: "ldws",
    title: copy("Lane departure warning (LDWS)", "车道偏离预警（LDWS）", "Alerta de salida de carril (LDWS)", "التحذير من مغادرة المسار (LDWS)", "Alerte de franchissement de ligne (LDWS)", "Alerta de saída de faixa (LDWS)", "Cảnh báo lệch làn đường (LDWS)"),
    description: copy(
      "Warns the driver when the vehicle begins to drift out of its lane.", "车辆出现非预期的车道偏离时发出提醒。",
      "Advierte al conductor si el vehículo empieza a desviarse de su carril.", "يحذّر السائق عندما تبدأ المركبة في الانحراف عن مسارها.",
      "Avertit le conducteur lorsque le véhicule commence à sortir de sa voie.", "Adverte o motorista quando o veículo começa a sair da faixa.",
      "Cảnh báo người lái khi xe có dấu hiệu lệch khỏi làn đường.",
    ),
  },
  {
    id: "esc",
    title: copy("Electronic stability control (ESC)", "电子稳定控制（ESC）", "Control electrónico de estabilidad (ESC)", "التحكم الإلكتروني في الثبات (ESC)", "Contrôle électronique de stabilité (ESC)", "Controle eletrônico de estabilidade (ESC)", "Cân bằng điện tử (ESC)"),
    description: copy(
      "Helps maintain directional stability when the vehicle starts to lose grip.", "车辆出现失稳趋势时，辅助保持行驶稳定。",
      "Ayuda a mantener la estabilidad direccional si el vehículo empieza a perder adherencia.", "يساعد على الحفاظ على ثبات الاتجاه عندما تبدأ المركبة في فقدان التماسك.",
      "Aide à maintenir la stabilité directionnelle lorsque le véhicule commence à perdre de l’adhérence.", "Ajuda a manter a estabilidade direcional quando o veículo começa a perder aderência.",
      "Hỗ trợ giữ ổn định hướng di chuyển khi xe có dấu hiệu mất độ bám.",
    ),
  },
  {
    id: "service-brakes",
    title: copy("Dual-circuit air brakes", "双回路气压制动", "Frenos neumáticos de doble circuito", "مكابح هوائية بدائرتين", "Freins pneumatiques à double circuit", "Freios pneumáticos de circuito duplo", "Phanh khí nén hai mạch"),
    description: copy(
      "The service brakes operate at 1 MPa. Front drum brakes are standard, with front disc brakes optional. Rear brakes are drum type.",
      "行车制动额定工作压力为 1 MPa。前轮标配鼓式制动、可选盘式制动，后轮为鼓式制动。",
      "Los frenos de servicio funcionan a 1 MPa. Los delanteros son de tambor de serie y de disco en opción. Los traseros son de tambor.",
      "تعمل مكابح الخدمة بضغط 1 ميغاباسكال. المكابح الأمامية أسطوانية قياسيًا والقرصية اختيارية، أما الخلفية فأسطوانية.",
      "Les freins de service fonctionnent à 1 MPa. Les freins avant sont à tambour de série et à disque en option. Les freins arrière sont à tambour.",
      "Os freios de serviço operam a 1 MPa. Na dianteira, os freios a tambor são de série e os a disco são opcionais. Na traseira, os freios são a tambor.",
      "Phanh chính có áp suất làm việc 1 MPa. Phanh trước tang trống là tiêu chuẩn, phanh đĩa là tùy chọn. Phanh sau dùng tang trống.",
    ),
  },
  {
    id: "parking-brake",
    title: copy("Pneumatic parking brake", "气压驻车制动", "Freno de estacionamiento neumático", "مكبح توقف هوائي", "Frein de stationnement pneumatique", "Freio de estacionamento pneumático", "Phanh đỗ khí nén"),
    description: copy(
      "The brake system uses a 1.5 kW electric air compressor.", "制动系统配备 1.5 kW 电动空气压缩机。",
      "El sistema de frenos utiliza un compresor de aire eléctrico de 1,5 kW.", "تستخدم منظومة الكبح ضاغط هواء كهربائيًا بقدرة 1٫5 كيلوواط.",
      "Le système de freinage utilise un compresseur d’air électrique de 1,5 kW.", "O sistema de frenagem usa um compressor de ar elétrico de 1,5 kW.",
      "Hệ thống phanh sử dụng máy nén khí điện 1,5 kW.",
    ),
  },
];

export function getAt01eSpecifications(language: Language) {
  const numeric = new Intl.NumberFormat(language);
  const measure = (value: number, unit: string) => `${numeric.format(value)} ${unit}`;
  const dimensions = (values: number[]) => `${values.map(value => numeric.format(value)).join(" × ")} mm`;
  const ltr = (value: string) => `\u2066${value}\u2069`;
  const row = (label: Localized, value: string) => ({ label: label[language], value });
  const sameRow = (label: Localized, value: string) => row(label, ltr(value));
  const metric = (label: Localized, value: number, unit: string) => ({ label: label[language], value: numeric.format(value), unit });
  const {
    drive, grossMass, batteryCapacity, targetRange, maxDcChargingPower,
    ratedPower, peakPower, ratedTorque, peakTorque, motorSpeed,
    wheelbase, length, width, height, maxSpeed, gradeability, seating,
    bodyLength, bodyWidth, bodyHeight, motor, tyres, frontAxleGrade, rearAxleGrade,
  } = specification;

  const cab = copy(`${seating} seats, right-hand drive`, `右舵，${seating} 座`, `${seating} plazas, volante a la derecha`, `${seating} مقاعد، المقود على اليمين`, `${seating} places, conduite à droite`, `${seating} lugares, volante à direita`, `${seating} chỗ ngồi, tay lái bên phải`);
  const ports = copy("Two GB/T ports, one on each side", "双 GB/T 充电口，左右各一个", "Dos puertos GB/T, uno a cada lado", "منفذا شحن GB/T، واحد في كل جانب", "Deux prises GB/T, une de chaque côté", "Duas portas GB/T, uma de cada lado", "Hai cổng GB/T, mỗi bên một cổng");
  const standard = copy("Standard", "标配", "De serie", "قياسي", "De série", "De série", "Tiêu chuẩn");
  const liquidCooling = copy("ATS liquid cooling", "ATS 液冷", "Refrigeración líquida ATS", "تبريد سائل بنظام ATS", "Refroidissement liquide ATS", "Arrefecimento líquido ATS", "Làm mát bằng chất lỏng ATS");
  const motorNote = copy("Permanent-magnet synchronous motor", "永磁同步电机", "Motor síncrono de imanes permanentes", "محرك متزامن بمغناطيس دائم", "Moteur synchrone à aimants permanents", "Motor síncrono de ímãs permanentes", "Động cơ đồng bộ nam châm vĩnh cửu");
  const box = copy("Corrugated or flat steel panels", "瓦楞板或铁平板", "Paneles de acero corrugados o planos", "ألواح فولاذية مموجة أو مسطحة", "Panneaux en acier ondulés ou plats", "Painéis de aço ondulados ou planos", "Tấm thép gân sóng hoặc thép phẳng");
  const rearDoors = copy("Double doors", "后部双开门", "Puertas dobles", "بابان متقابلان", "Portes à deux battants", "Portas duplas", "Cửa hai cánh");
  const sideDoors = copy("Full-opening right side", "右侧全开门", "Apertura completa del lado derecho", "فتح كامل للجانب الأيمن", "Ouverture intégrale à droite", "Abertura total do lado direito", "Cửa mở toàn bộ bên phải");
  const axleNote = copy(
    "The axle components have capacity in reserve. Retain the current axle grades based on expected loading. Permissible gross mass is specified separately.",
    "前后桥部件均有承载余量。建议根据实际载荷需求保留现有车桥级别。车辆最大允许总质量单独列示。",
    "Los componentes de los ejes tienen capacidad de reserva. Se recomienda conservar sus categorías según la carga prevista. La masa máxima autorizada se indica por separado.",
    "لمكونات المحاور سعة تحميل احتياطية. يُوصى بالإبقاء على الفئات الحالية وفقًا للأحمال الفعلية المتوقعة. وترد الكتلة الإجمالية المسموح بها بصورة منفصلة.",
    "Les composants d’essieu disposent d’une réserve de capacité. Le maintien des classes actuelles est recommandé en fonction des charges prévues. La masse maximale autorisée est indiquée séparément.",
    "Os componentes dos eixos têm capacidade de reserva. Recomenda-se manter as classes atuais conforme a carga prevista. O peso bruto total permitido é indicado separadamente.",
    "Các linh kiện cầu xe có dự phòng tải. Khuyến nghị giữ cấp cầu hiện tại theo nhu cầu tải thực tế. Khối lượng toàn bộ tối đa cho phép được ghi riêng.",
  );

  return {
    highlights: [
      { label: labels.drive[language], value: drive, unit: "" },
      metric(labels.mass, grossMass, "kg"),
      metric(labels.battery, batteryCapacity, "kWh"),
      metric(labels.peakPower, peakPower, "kW"),
    ],
    rows: [
      sameRow(labels.drive, drive),
      sameRow(labels.mass, measure(grossMass, "kg")),
      sameRow(labels.dimensions, dimensions([length, width, height])),
      sameRow(labels.wheelbase, measure(wheelbase, "mm")),
      row(labels.cab, cab[language]),
      sameRow(labels.battery, measure(batteryCapacity, "kWh")),
      sameRow(labels.range, measure(targetRange, "km")),
      sameRow(labels.power, `${measure(ratedPower, "kW")} / ${measure(peakPower, "kW")}`),
      sameRow(labels.torque, `${measure(ratedTorque, "N·m")} / ${measure(peakTorque, "N·m")}`),
      sameRow(labels.speed, measure(maxSpeed, "km/h")),
      sameRow(labels.grade, `≥${numeric.format(gradeability)}%`),
      row(labels.acCharging, standard[language]),
      row(labels.dcCharging, standard[language]),
      sameRow(labels.maxDcChargingPower, measure(maxDcChargingPower, "kW")),
      row(labels.charging, ports[language]),
      sameRow(labels.tyres, tyres),
    ],
    power: [
      { ...sameRow(labels.motor, motor), note: motorNote[language] },
      row(labels.cooling, liquidCooling[language]),
      sameRow(labels.steering, "EPS"),
      sameRow(labels.motorSpeed, measure(motorSpeed, "r/min")),
      { ...sameRow(labels.axleGrades, `${measure(frontAxleGrade, "t")} / ${measure(rearAxleGrade, "t")}`), note: axleNote[language] },
    ],
    safety: safety.map(({ id, title, description }) => ({ id, title: title[language], description: description[language] })),
    body: [
      row(labels.cargoBox, box[language]),
      sameRow(labels.cargoDimensions, dimensions([bodyLength, bodyWidth, bodyHeight])),
      row(labels.rearDoors, rearDoors[language]),
      row(labels.sideDoors, sideDoors[language]),
    ],
  };
}
