import { AT01D_MEDIA } from "../lib/at01dMedia";
import type { Language } from "./LanguageContext";

function copy(en: string, zh: string, es: string, ar: string, fr: string, pt: string, vi: string): Record<Language, string> {
  return { en, zh, es, ar, fr, pt, vi };
}

export const at01dCopy = {
  intro: copy(
    "This chassis can be fitted with a concrete agitator, hooklift, water cart or tipper body.",
    "底盘可选装混凝土搅拌筒、拉臂钩、洒水罐或自卸货箱。",
    "El mismo chasis diésel Euro 6 admite una hormigonera, un equipo de gancho, una cisterna de riego o una caja basculante.",
    "يمكن تجهيز شاسيه الديزل نفسه بمعيار يورو 6 بخلاطة خرسانة أو رافعة خطافية أو صهريج رش مياه أو صندوق قلّاب.",
    "Le même châssis diesel Euro 6 peut recevoir une toupie à béton, un bras à crochet, une citerne d’arrosage ou une benne basculante.",
    "O mesmo chassi a diesel Euro 6 pode receber betoneira, sistema de gancho, tanque de água para aspersão ou caçamba basculante.",
    "Cùng một sát xi diesel Euro 6 có thể lắp bồn trộn bê tông, tay nâng móc, bồn tưới nước hoặc thùng ben.",
  ),
  options: copy("Body options", "上装方案", "Carrocerías", "خيارات التجهيز", "Carrosseries", "Implementos", "Kiểu thùng xe"),
  heading: copy(
    "One chassis, four body options", "同一款底盘，四种上装",
    "Un chasis, cuatro carrocerías", "شاسيه واحد بأربعة تجهيزات", "Un châssis, quatre carrosseries",
    "Um chassi, quatro implementos", "Một sát xi, bốn loại thùng xe",
  ),
  imageNote: copy(
    "The body configurations shown are for illustration only and may include optional equipment.",
    "上装图片仅供参考，图中车辆可能配有选装设备。",
    "Las carrocerías se muestran a modo de ejemplo y pueden incluir equipamiento opcional.",
    "الصور للتوضيح فقط، وقد تشمل تجهيزات المركبات المعروضة معدات اختيارية.",
    "Les carrosseries sont présentées à titre indicatif et peuvent inclure des équipements en option.",
    "Os implementos apresentados são meramente ilustrativos e podem incluir equipamentos opcionais.",
    "Hình ảnh các loại thùng xe chỉ mang tính minh hoạ và có thể bao gồm thiết bị tuỳ chọn.",
  ),
  chassisNote: copy(
    "Dimensions and kerb weight are for the cab and chassis before a body is fitted. The finished vehicle’s dimensions and payload depend on the body selected.",
    "底盘尺寸和整备质量包含驾驶室，不含上装。整车尺寸和载质量取决于所选上装。",
    "Las dimensiones y la masa en vacío corresponden al chasis con cabina sin carrocería. Las dimensiones y la carga útil finales dependen de la carrocería elegida.",
    "الأبعاد والوزن الفارغ للشاسيه مع الكابينة قبل تركيب التجهيز. تعتمد أبعاد المركبة النهائية وحمولتها على التجهيز المختار.",
    "Les dimensions et le poids à vide concernent le châssis-cabine nu. Les dimensions finales et la charge utile dépendent de la carrosserie choisie.",
    "As dimensões e o peso em ordem de marcha referem-se ao chassi com cabine sem implemento. As dimensões finais e a carga útil dependem do implemento escolhido.",
    "Kích thước và khối lượng không tải tính cho sát xi có cabin trước khi lắp thùng. Kích thước và tải trọng của xe hoàn thiện phụ thuộc vào loại thùng.",
  ),
  pdf: copy(
    "AT01D chassis specifications (PDF)", "AT01D 底盘参数（PDF）", "Especificaciones del chasis AT01D (PDF)", "مواصفات شاسيه AT01D (PDF)",
    "Caractéristiques du châssis AT01D (PDF)", "Especificações do chassi AT01D (PDF)", "Thông số sát xi AT01D (PDF)",
  ),
  enlarge: copy("Enlarge image", "放大查看", "Ampliar imagen", "تكبير الصورة", "Agrandir l’image", "Ampliar imagem", "Phóng to ảnh"),
  close: copy("Close", "关闭", "Cerrar", "إغلاق", "Fermer", "Fechar", "Đóng"),
  previous: copy("Previous image", "上一张", "Imagen anterior", "الصورة السابقة", "Image précédente", "Imagem anterior", "Ảnh trước"),
  next: copy("Next image", "下一张", "Imagen siguiente", "الصورة التالية", "Image suivante", "Próxima imagem", "Ảnh sau"),
};

export const at01dBodies = [
  {
    image: AT01D_MEDIA.mixerScene,
    name: copy("Concrete agitator", "混凝土搅拌车", "Hormigonera", "خلاطة خرسانة", "Camion malaxeur", "Betoneira", "Xe trộn bê tông"),
    description: copy(
      "The rotating bowl keeps concrete mixed in transit. The rear chute directs it to the pour.",
      "搅拌筒在运输途中保持混凝土均匀，到达工地后通过车尾卸料槽出料。",
      "El tambor mantiene el hormigón premezclado en movimiento desde la planta hasta la obra.",
      "تحافظ الأسطوانة الدوارة على تحريك الخرسانة الجاهزة من محطة الخلط إلى موقع الصب.",
      "La toupie maintient le béton prêt à l’emploi en mouvement de la centrale au chantier.",
      "O tambor mantém o concreto usinado em movimento da central até o local de concretagem.",
      "Bồn quay liên tục để đảo đều bê tông tươi trên đường từ trạm trộn đến điểm đổ.",
    ),
  },
  {
    image: AT01D_MEDIA.hookliftScene,
    name: copy("Hooklift", "拉臂钩车", "Portacontenedores de gancho", "رافعة خطافية", "Bras à crochet", "Sistema de gancho", "Xe nâng thùng bằng móc"),
    description: copy(
      "A hydraulic hook arm loads and unloads removable bins for construction waste and recycling.",
      "液压拉臂钩可自行装卸料箱，适用于建筑废料和可回收物的转运。",
      "El brazo hidráulico carga y descarga contenedores desmontables de escombros y materiales reciclables.",
      "يحمّل الذراع الهيدروليكي حاويات مخلفات البناء والمواد القابلة للتدوير وينزلها.",
      "Le bras hydraulique charge et dépose les bennes amovibles pour les déchets de chantier et le recyclage.",
      "O braço hidráulico carrega e descarrega caçambas removíveis para entulho e materiais recicláveis.",
      "Tay móc thủy lực nâng hạ thùng rời để vận chuyển phế thải xây dựng và vật liệu tái chế.",
    ),
  },
  {
    image: AT01D_MEDIA.waterCartScene,
    name: copy("Water cart", "洒水车", "Cisterna de riego", "صهريج رش مياه", "Citerne d’arrosage", "Caminhão-pipa", "Xe tưới nước"),
    description: copy(
      "A pump feeds the rear spray bar to control dust on unsealed haul roads and construction sites.",
      "水泵将罐内的水送至车尾喷杆，为砂石运输道路和施工场地洒水降尘。",
      "La cisterna, la bomba y la barra de riego permiten controlar el polvo en caminos y obras.",
      "يساعد خزان المياه والمضخة وقضيب الرش على الحد من الغبار على الطرق وفي مواقع البناء.",
      "La citerne, la pompe et la rampe d’arrosage permettent de limiter la poussière sur les pistes et les chantiers.",
      "O tanque, a bomba e a barra de aspersão ajudam a controlar a poeira em vias e canteiros de obras.",
      "Bồn chứa, máy bơm và giàn phun giúp tưới đường và giảm bụi tại công trường.",
    ),
  },
  {
    image: AT01D_MEDIA.tipperScene,
    name: copy("Tipper", "自卸车", "Volquete", "شاحنة قلّابة", "Benne basculante", "Basculante", "Xe ben"),
    description: copy(
      "A hydraulic hoist raises the front of the body to tip road base, gravel or soil through the tailgate.",
      "液压油缸举升货箱前端，将路基材料、碎石或土方从车尾卸下。",
      "El sistema hidráulico eleva la caja para descargar arena, grava o tierra por la parte trasera.",
      "يرفع النظام الهيدروليكي الصندوق لتفريغ الرمل أو الحصى أو التربة من الخلف.",
      "Un vérin hydraulique bascule la benne pour décharger le sable, le gravier ou la terre par l’arrière.",
      "O sistema hidráulico inclina a caçamba para descarregar areia, cascalho ou terra pela traseira.",
      "Hệ thống thủy lực nâng thùng để đổ cát, sỏi hoặc đất về phía sau xe.",
    ),
  },
];
