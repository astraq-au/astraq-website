type ArticleTranslation = {
  title: string;
  summary: string;
  lead: string;
  sections: { heading?: string; paragraphs: string[] }[];
  captions: string[];
};

type ArticleLocale = "en" | "zh";

export type Article = {
  id: string;
  publishedOn: string;
  content: Record<ArticleLocale, ArticleTranslation>;
  images: string[];
  videoSrc?: string;
  coverImageIndex?: number;
  imageDimensions?: { width: number; height: number }[];
};

const dateFormatters = {
  en: new Intl.DateTimeFormat("en-AU", { dateStyle: "long", timeZone: "UTC" }),
  zh: new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" }),
};

export function formatPublicationDate(
  publishedOn: string,
  locale: ArticleLocale
) {
  return dateFormatters[locale].format(new Date(publishedOn));
}

export const articles: Article[] = [
  {
    id: "5",
    publishedOn: "2026-12-24",
    content: {
      en: {
        title: "ASTRAQ holds first heavy truck training session",
        summary:
          "Chief executive Lawrence explained how local road conditions influence the trucks Australian fleets buy.",
        lead: "ASTRAQ chief executive Lawrence led the company’s first heavy truck training session on 24 December. Staff joined in person and online to discuss what Australian fleet operators look for when buying a truck.",
        sections: [
          {
            paragraphs: [
              "Lawrence traced the growth of road freight in Australia and outlined how leading truck manufacturers support operators through their dealer and service networks.",
              "He used examples of trucks hitting low bridges in Melbourne to explain why a fleet’s regular routes matter as much as the loads it carries. A single low bridge can rule out an otherwise suitable truck.",
            ],
          },
          {
            paragraphs: [
              "Staff shared what they had learnt. Low bridges and the risk of wildlife strikes on remote roads illustrated how local conditions shape a fleet’s choice of equipment.",
            ],
          },
        ],
        captions: [
          "ASTRAQ staff take notes during the company’s first heavy truck training session.",
          "Colleagues join the session by video link.",
          "Staff follow the presentation in the office.",
        ],
      },
      zh: {
        title: "ASTRAQ 首场重卡知识培训聚焦澳大利亚市场",
        summary:
          "Lawrence 以墨尔本的桥梁限高为例，讲解车队如何根据运输路线选车。",
        lead: "12月24日，ASTRAQ 举办首场重卡知识培训。公司首席执行官 Lawrence 担任主讲，员工通过线上线下两种方式参加，共同探讨澳大利亚车队的用车需求。",
        sections: [
          {
            paragraphs: [
              "Lawrence 从澳大利亚公路货运的发展谈起，介绍了当地重卡市场的竞争格局，以及主要厂商在各地的经销和售后服务网络。",
              "谈到车队如何选车时，Lawrence 以墨尔本发生的货车撞桥事故为例，讲解了运输路线对车辆选型的影响。即使车辆的载重能力符合要求，沿途一座桥的限高也可能左右车队的选择。",
            ],
          },
          {
            paragraphs: [
              "培训结束前，员工们分享了各自的收获。从城市道路的限高到偏远地区夜间行车的防护需求，这些本地案例让团队更直观地了解了不同运输环境对重卡配置的影响。",
            ],
          },
        ],
        captions: [
          "ASTRAQ 首场重卡知识培训现场",
          "员工通过视频连线参加培训",
          "现场员工听取澳大利亚重卡市场介绍",
        ],
      },
    },
    images: [
      "/images/news/5/astraq-heavy-truck-training.jpg",
      "/images/news/5/hybrid-training.jpg",
      "/images/news/5/training-room.jpg",
    ],
    imageDimensions: [
      { width: 2275, height: 1279 },
      { width: 690, height: 388 },
      { width: 2275, height: 1279 },
    ],
  },
  {
    id: "4",
    publishedOn: "2026-12-18",
    content: {
      en: {
        title: "ASTRAQ hosts Christmas concert at Melbourne office",
        summary:
          "Staff, their families and friends shared a meal as a live band played against the Melbourne skyline.",
        lead: "ASTRAQ hosted a Christmas concert at its Melbourne office on 18 December, bringing staff, their families and friends together for an evening of live music.",
        sections: [
          {
            heading: "A stage overlooking Melbourne",
            paragraphs: [
              "A professional band set up by the floor-to-ceiling windows, with the Melbourne skyline behind them. Guitars, bass and keyboard accompanied the singer as guests gathered around a long table.",
              "Over food and drinks, colleagues and their guests caught up and shared favourite moments from the year.",
            ],
          },
          {
            heading: "Family and friends meet the team",
            paragraphs: [
              "Family and friends had a chance to visit the office and meet their loved ones’ colleagues. Members of the ASTRAQ team also joined the band for a group photo.",
              "ASTRAQ thanks staff, their families and friends for their support throughout the year and wishes everyone a merry Christmas and a happy New Year.",
            ],
          },
        ],
        captions: [
          "The band performs by the windows at ASTRAQ’s Melbourne office.",
          "Staff and their guests share a meal during the concert.",
          "ASTRAQ team members pose with the band at the Christmas concert in Melbourne.",
        ],
      },
      zh: {
        title: "ASTRAQ 邀亲友共赏圣诞音乐会",
        summary:
          "专业乐队走进 ASTRAQ 墨尔本办公室，员工与亲友在乐声中共迎圣诞。",
        lead: "12月18日，ASTRAQ 在墨尔本办公室举办圣诞音乐会，邀请专业乐队现场演出。公司员工与家人、朋友欢聚一堂，共迎圣诞佳节。",
        sections: [
          {
            heading: "落地窗前的音乐会",
            paragraphs: [
              "乐队把话筒和乐器摆在办公室的落地窗前，身后是墨尔本的城市天际线。伴着吉他、贝斯和键盘的旋律，歌声在办公区里响起。",
              "长桌上摆满了各式餐点和饮品。员工和亲友围坐在一起，边听音乐边聊起这一年里难忘的事。",
            ],
          },
          {
            heading: "亲友走进办公室",
            paragraphs: [
              "借着这次相聚，家人和朋友有机会走进员工平日工作的地方，认识他们的同事。演出现场，ASTRAQ 团队还与乐队合影留念。",
              "圣诞和新年将至，ASTRAQ 感谢全体员工一年来的辛勤付出，感谢家人和朋友的理解与支持，祝大家圣诞快乐、新年平安！",
            ],
          },
        ],
        captions: [
          "乐队在 ASTRAQ 墨尔本办公室演出",
          "员工与亲友围坐在长桌旁分享美食",
          "ASTRAQ 团队与乐队在圣诞音乐会现场合影",
        ],
      },
    },
    images: [
      "/images/news/4/astraq-christmas-concert.jpg",
      "/images/news/4/christmas-gathering.jpg?v=5690ff75",
      "/images/news/4/concert-memories.jpg",
    ],
    imageDimensions: [
      { width: 2273, height: 1280 },
      { width: 2273, height: 1280 },
      { width: 1706, height: 1280 },
    ],
  },
  {
    id: "2",
    publishedOn: "2026-12-05",
    content: {
      en: {
        title: "Jinhua delegation visits ASTRAQ headquarters",
        summary:
          "ASTRAQ outlined its plans for heavy trucks, electric commercial vehicles and charging facilities in Australia.",
        lead: "A delegation from the Jinhua Overseas Chinese Chamber of Commerce visited ASTRAQ headquarters on 5 December to hear about the company’s plans for the Australian market.",
        sections: [
          {
            heading: "Trucks for Australian operators",
            paragraphs: [
              "Delegates toured the office and met the ASTRAQ team. Staff explained how the needs of freight operators, construction companies and concrete suppliers shape the design of the company’s trucks.",
              "Australia is ASTRAQ’s first market. The company takes local road and site conditions into account when deciding which vehicle specifications suit each type of work.",
            ],
          },
          {
            heading: "Charging electric fleets",
            paragraphs: [
              "As ASTRAQ expands its heavy truck business in Australia, it plans to develop electric commercial vehicles. The team showed delegates a concept for a truck charging station and outlined longer-term plans for solar power and energy storage.",
            ],
          },
          {
            heading: "Local service and spare parts",
            paragraphs: [
              "ASTRAQ also outlined its priorities for supporting operators once their trucks are on the road. These include providing local after-sales service and making spare parts available in Australia.",
              "The company hopes to stay in touch with chamber members and share its experience as its Australian business grows.",
            ],
          },
        ],
        captions: [
          "ASTRAQ welcomes the Jinhua delegation to its headquarters.",
          "Delegates watch a presentation on ASTRAQ’s heavy trucks.",
          "ASTRAQ shows delegates a concept design for a truck charging station.",
          "Chamber members hear about ASTRAQ’s operations in Australia.",
          "Members of the Jinhua Overseas Chinese Chamber of Commerce pose with the ASTRAQ team.",
        ],
      },
      zh: {
        title: "金华市侨商会代表团到访 ASTRAQ 总部",
        summary:
          "双方就澳大利亚商用车市场需求、售后服务和充电设施规划交换意见。",
        lead: "12月5日，金华市侨商会代表团到访 ASTRAQ 总部，参观了公司办公区，了解公司在澳大利亚的重卡业务及电动商用车发展规划。",
        sections: [
          {
            heading: "不同工况下的用车需求",
            paragraphs: [
              "据介绍，澳大利亚是 ASTRAQ 开拓的首个市场。物流运输、工程建设和混凝土运输对车辆的要求各有不同。公司在开发车型时，会结合当地道路条件和作业环境确定车辆配置。",
            ],
          },
          {
            heading: "介绍重卡充电站方案",
            paragraphs: [
              "交流中，ASTRAQ 团队向代表团展示了重卡充电站示意图。公司计划在拓展澳大利亚重卡业务的同时，逐步开发电动商用车，并根据车队日常用电需求，规划光伏发电、储能和充电设施。",
            ],
          },
          {
            heading: "完善本地售后服务",
            paragraphs: [
              "除了车辆配置和能源补给，双方还就车辆投入运营后的服务保障进行了交流。ASTRAQ 将逐步完善在澳大利亚的售后服务和零部件供应。",
              "ASTRAQ 希望与金华市侨商会保持联系，继续分享公司在澳大利亚的业务进展和市场经验。",
            ],
          },
        ],
        captions: [
          "ASTRAQ 团队在公司总部接待金华市侨商会代表团",
          "代表团成员观看 ASTRAQ 重卡产品介绍",
          "ASTRAQ 团队向代表团展示重卡充电站示意图",
          "代表团成员听取 ASTRAQ 澳大利亚业务介绍",
          "金华市侨商会代表团与 ASTRAQ 团队合影",
        ],
      },
    },
    images: [
      "/images/news/2/astraq-headquarters-presentation.webp",
      "/images/news/2/astraq-business-overview.webp",
      "/images/news/2/astraq-energy-planning-discussion.webp",
      "/images/news/2/astraq-delegation-meeting.webp",
      "/images/news/2/jinhua-delegation-group.webp",
    ],
    coverImageIndex: 2,
    imageDimensions: [
      {
        width: 2047,
        height: 1151,
      },
      {
        width: 2047,
        height: 1151,
      },
      {
        width: 2048,
        height: 1536,
      },
      {
        width: 1707,
        height: 1280,
      },
      {
        width: 1707,
        height: 1280,
      },
    ],
  },
  {
    id: "3",
    publishedOn: "2026-11-20",
    content: {
      en: {
        title: "Inside ASTRAQ’s truck cab assembly line",
        summary:
          "Assembly line footage shows a technician fitting the door trim, then cuts to a driver’s view of the dashboard.",
        lead: "Technicians are fitting doors and interior trim to ASTRAQ’s heavy-duty truck cabs. Footage from the assembly line shows how the armrest and trim fit together on the door panel.",
        sections: [
          {
            heading: "Fitting the armrest and trim",
            paragraphs: [
              "A technician tightens the fasteners, positions the armrest and presses the trim into place by hand, working along the edges so they sit flush against the door panel.",
              "The interior door handle and window switches sit close to the armrest, within easy reach of the driver.",
            ],
          },
          {
            heading: "The view from the driver’s seat",
            paragraphs: [
              "The camera moves inside the cab for a closer look at the steering wheel, instrument cluster and dashboard switches.",
              "Drivers use the windscreen, side windows and exterior mirrors to check the road and the space around the truck when turning or manoeuvring on a work site.",
            ],
          },
        ],
        captions: [
          "A technician presses the trim into place on the cab door.",
        ],
      },
      zh: {
        title: "走进 ASTRAQ 重卡驾驶室内饰装配现场",
        summary:
          "视频记录了车门扶手和饰件的安装过程，也展示了驾驶区的布局。",
        lead: "ASTRAQ 重卡驾驶室内饰装配正在进行。在装配线上，工作人员正将扶手和饰件逐一装到车门内侧，仔细检查饰件边缘与门板是否贴合。",
        sections: [
          {
            heading: "安装车门扶手和饰件",
            paragraphs: [
              "装配人员用工具拧紧紧固件，接着将扶手和饰件对准安装位置，再沿着饰件边缘分段按压，使其与门板贴合。",
              "车门内把手和车窗开关设在扶手附近，方便驾驶员开门和升降车窗。",
            ],
          },
          {
            heading: "驾驶区布局与视野",
            paragraphs: [
              "镜头随后转向驾驶室内，可以看到方向盘、仪表盘和中控台上的开关。",
              "转弯或低速进出作业场地时，驾驶员可以透过前风窗和侧窗观察路况，并借助外后视镜查看车身周边的情况。",
            ],
          },
        ],
        captions: ["ASTRAQ 重卡车门内饰装配过程及驾驶室内景"],
      },
    },
    videoSrc: "/videos/news/3/astraq-cab-assembly.mp4?v=cb18268b",
    images: ["/images/news/3/astraq-cab-assembly.webp"],
    imageDimensions: [{ width: 1280, height: 532 }],
  },
  {
    id: "1",
    publishedOn: "2026-11-13",
    content: {
      en: {
        title: "ASTRAQ completes chassis for first truck prototypes",
        summary:
          "Technicians checked the axle mountings, air reservoir brackets and brake line connections during assembly.",
        lead: "ASTRAQ has completed chassis assembly for its first heavy-duty truck prototypes. The work included fitting the axles and connecting the air reservoirs to the brake air lines.",
        sections: [
          {
            heading: "Checking the axle mountings",
            paragraphs: [
              "Technicians checked the position of each axle and made sure the mountings were secure. The axles and suspension transfer forces from the road to the chassis frame, helping the truck stay stable as loads and road conditions change.",
            ],
          },
          {
            heading: "Connecting the brake air lines",
            paragraphs: [
              "The air reservoirs store compressed air for the brakes. Technicians mounted the reservoirs on the frame, ran the air lines along it and checked the brackets and connections.",
            ],
          },
        ],
        captions: [
          "A technician works on the chassis of an ASTRAQ truck prototype.",
          "An axle spans the chassis frame on the assembly line.",
          "The air reservoirs mounted on the frame store compressed air for the brakes.",
        ],
      },
      zh: {
        title: "ASTRAQ 完成首批重卡样车底盘装配",
        summary:
          "装配人员核对了车桥安装位置，并检查了储气筒支架和制动管路接头。",
        lead: "ASTRAQ 首批重卡样车已完成底盘装配。装配人员安装了车桥总成和储气筒，并完成了制动供气管路的布置和连接。",
        sections: [
          {
            heading: "核对车桥安装位置",
            paragraphs: [
              "装配人员逐一核对了车桥的安装位置，并检查了各连接部位是否牢固。车辆行驶时，路面作用力经车桥和悬架传递至车架。三者按设计要求配合，有助于车辆在载荷变化和路面起伏时保持稳定。",
            ],
          },
          {
            heading: "连接制动供气管路",
            paragraphs: [
              "储气筒用于储存气压制动系统所需的压缩空气。装配人员将储气筒固定在车架上，沿车架布置供气管路，并检查了储气筒支架和管路接头。",
            ],
          },
        ],
        captions: [
          "ASTRAQ 首批重卡样车底盘装配现场",
          "重卡样车的车架与车桥总成",
          "固定在车架上的储气筒",
        ],
      },
    },
    images: [
      "/images/news/1/astraq-chassis-01.png",
      "/images/news/1/astraq-chassis-02.png",
      "/images/news/1/astraq-chassis-03.png",
    ],
  },
];
