type ArticleTranslation = {
  title: string;
  summary: string;
  lead: string;
  sections: { heading: string; paragraphs: string[] }[];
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
    id: "2",
    publishedOn: "2026-12-05",
    content: {
      en: {
        title:
          "Jinhua Overseas Chinese Chamber of Commerce visits ASTRAQ headquarters",
        summary:
          "The delegation visited ASTRAQ on 5 December to learn about the company’s business and future development plans.",
        lead: "On 5 December 2026, a delegation from the Jinhua Overseas Chinese Chamber of Commerce visited ASTRAQ headquarters. The visit included a tour of the office and a presentation on the company’s business, product direction and future development plans.",
        sections: [
          {
            heading: "Introducing ASTRAQ’s business",
            paragraphs: [
              "The ASTRAQ team introduced the company’s focus on commercial vehicles and supporting energy solutions, with Australia as its initial market. The presentation covered the transport needs behind its product development, including freight, construction and concrete transport.",
              "ASTRAQ is developing its business around the practical requirements of vehicle operators. Alongside vehicle specifications and suitability for local conditions, its priorities include after-sales support, spare parts and local service capability.",
            ],
          },
          {
            heading: "Sharing future development plans",
            paragraphs: [
              "ASTRAQ shared its plans to build its heavy-truck business in Australia and progressively develop electric commercial vehicles and supporting energy infrastructure. Solar, energy storage and charging are part of this longer-term direction.",
              "The company’s approach brings vehicle development together with the energy supply and service support that customers need in daily operation. The visit gave the delegation an overview of how these areas fit into ASTRAQ’s development plans.",
            ],
          },
          {
            heading: "Building connections through exchange",
            paragraphs: [
              "The visit provided an opportunity for the delegation to learn more about ASTRAQ and for the company to engage with members of the overseas Chinese business community. ASTRAQ looks forward to continued dialogue as it develops its business in Australia.",
            ],
          },
        ],
        captions: [
          "The ASTRAQ team presents the company’s business and development plans to the delegation.",
          "Delegates learn about ASTRAQ’s commercial vehicle products and business direction.",
          "The delegation learns about ASTRAQ’s commercial vehicle and supporting energy plans.",
          "The delegation attends a presentation at ASTRAQ headquarters.",
          "Members of the Jinhua Overseas Chinese Chamber of Commerce delegation and the ASTRAQ team.",
        ],
      },
      zh: {
        title: "金华市侨商会代表团到访 ASTRAQ 总部",
        summary:
          "12月5日，金华市侨商会代表团到访 ASTRAQ 总部，了解公司业务布局与未来发展规划。",
        lead: "2026年12月5日，金华市侨商会代表团到访 ASTRAQ 公司总部，参观办公环境，了解公司业务布局、产品发展方向及未来规划。ASTRAQ 团队向来访嘉宾介绍了公司的发展思路，并围绕商用车业务及配套能源方向进行交流。",
        sections: [
          {
            heading: "介绍商用车业务布局",
            paragraphs: [
              "参观期间，ASTRAQ 团队介绍了公司的品牌定位与业务方向。ASTRAQ 以澳大利亚市场为起点，围绕商用车产品及配套能源解决方案推进业务，关注物流运输、工程建设和混凝土运输等实际应用需求。",
              "在产品与服务方面，公司结合当地运输工况和客户使用需求，推进车辆产品开发与市场导入，同时逐步完善售后支持、零部件保障和本地服务能力。现场介绍帮助来访嘉宾了解 ASTRAQ 将车辆产品与客户日常运营需求相结合的发展思路。",
            ],
          },
          {
            heading: "交流未来发展规划",
            paragraphs: [
              "面向未来，ASTRAQ 计划持续推进澳大利亚重卡业务，并结合市场需求，逐步发展电动商用车及配套能源基础设施。光伏、储能与充电业务是公司中长期规划的重要方向。",
              "公司希望在车辆产品开发的同时，统筹考虑能源补给和服务支持，为客户的日常运营提供更完整的配套。此次交流让代表团进一步了解了 ASTRAQ 各项业务之间的联系，以及公司的阶段性工作重点和长期发展方向。",
            ],
          },
          {
            heading: "通过参访增进了解",
            paragraphs: [
              "此次到访为金华市侨商会代表团了解 ASTRAQ 提供了面对面交流的机会，也让公司与侨商群体建立了更多联系。ASTRAQ 期待在推进澳大利亚业务的过程中，继续加强沟通，分享企业发展进展与市场经验。",
            ],
          },
        ],
        captions: [
          "ASTRAQ 团队向金华市侨商会代表团介绍公司业务与发展规划",
          "代表团了解 ASTRAQ 商用车产品与业务布局",
          "代表团在 ASTRAQ 总部了解商用车及配套能源规划",
          "来访嘉宾在 ASTRAQ 总部听取公司介绍",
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
        title:
          "ASTRAQ continues fitting interior trim to its heavy-duty truck cabs",
        summary:
          "Footage from the assembly line shows how technicians fit the armrest and trim to the cab door.",
        lead: "Cab assembly is under way for ASTRAQ’s heavy-duty trucks. On the assembly line, technicians are fitting the doors and interior trim. The way they secure, align and press each part into place shapes how the cab feels to drivers in everyday use.",
        sections: [
          {
            heading: "Fitting the door armrest and trim",
            paragraphs: [
              "The cab is a driver’s daily workspace. Wearing gloves, technicians tighten the fasteners, position the armrest and trim by hand, then press each section into place against the door panel. They pay particular attention to the edges of the trim and the surfaces drivers touch.",
              "The armrest supports the driver’s arm, and the interior door handle and window controls sit within easy reach on the same panel. Fitting each part in the right position brings these everyday controls together.",
            ],
          },
          {
            heading: "Visibility and everyday use",
            paragraphs: [
              "The windscreen, side windows and exterior mirrors give drivers a view of the road and the area around the truck. Drivers rely on these sightlines when turning, manoeuvring at low speed and entering or leaving work sites.",
              "For drivers working in freight and construction, opening the door, adjusting the window and resting an arm on the door panel are familiar parts of a shift. These everyday movements guide how ASTRAQ fits and positions the cab interior.",
              "As assembly continues, ASTRAQ will refine the cab around the day-to-day needs of drivers on the road and on site.",
            ],
          },
        ],
        captions: [
          "A technician fits the armrest to the door panel of an ASTRAQ truck cab.",
        ],
      },
      zh: {
        title: "ASTRAQ 有序推进重卡驾驶室内饰装配",
        summary:
          "从扶手定位到饰件压合，视频记录了重卡驾驶室车门内饰的装配过程。",
        lead: "ASTRAQ 重卡驾驶室装配工作正有序推进。在装配现场，工作人员围绕车门及驾驶室内饰部件开展作业，从工具紧固到饰件定位、压合，逐步完善驾驶室内部细节，将装配工艺与驾驶员的日常使用需求相结合。",
        sections: [
          {
            heading: "车门扶手与饰件的装配",
            paragraphs: [
              "驾驶室是驾驶员日常工作的空间，部件安装的细致程度，关系到每一次接触和操作的体验。装配过程中，工作人员佩戴手套，使用工具完成相关紧固，并通过手工定位与分步压合，使扶手及饰件与门板贴合。对安装位置、部件边缘和接触表面的细致处理，体现了 ASTRAQ 对装配细节的重视。",
              "这些装配细节，也对应着驾驶员每天都会使用的功能。门内扶手为手臂提供支撑，内开门把手与车窗控制区域集中布置在车门内侧，便于日常操作。将各部件准确安装到位，是实现这些使用功能的基础，也让驾驶室内部形成完整、协调的操作环境。",
            ],
          },
          {
            heading: "驾驶视野与日常操作",
            paragraphs: [
              "在驾驶视野方面，前风窗、侧窗与多组外后视镜共同为驾驶员观察道路及车身周边提供条件。对于转弯、低速通行和进出作业场地等场景，周边环境的观察是日常驾驶的重要环节。驾驶室的实用性，也体现在这些与实际作业密切相关的布局之中。",
              "对于承担运输与工程任务的重卡，驾驶室需要兼顾操作便利与日常使用。从扶手和门板的装配，到门窗操作区域的完善，ASTRAQ 关注驾驶员在工作中反复接触的细节，让产品的实用价值落实到具体部件与使用环节。",
              "随着驾驶室装配工作的推进，ASTRAQ 将继续围绕实际运输与工程作业需求完善产品细节，为驾驶员打造便于操作、适合日常工作的驾驶空间。",
            ],
          },
        ],
        captions: ["装配人员将驾驶室扶手压合到车门内板上"],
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
        title:
          "ASTRAQ completes chassis assembly for its first heavy-duty truck prototypes",
        summary:
          "ASTRAQ has begun assembling its first heavy-duty truck prototypes and has completed the chassis assembly stage.",
        lead: "ASTRAQ has begun assembling its first heavy-duty truck prototypes and has completed the chassis assembly stage. The axle assemblies and air reservoirs are in place, and the brake air lines have been routed and connected.",
        sections: [
          {
            heading: "Axle installation and vehicle stability",
            paragraphs: [
              "The axles and suspension transmit forces from the road to the chassis frame. During assembly, technicians checked axle positions and the security of the mountings. Correct fitment helps the axles, suspension and frame work together as designed, supporting vehicle stability as loads and road conditions change.",
            ],
          },
          {
            heading: "Brake air supply and vehicle safety",
            paragraphs: [
              "Air reservoirs mounted to the chassis frame store compressed air for the braking system. Technicians routed the air lines along the frame and checked the reservoir brackets and line connections during installation. Correct installation of these components supports a reliable air supply for braking.",
            ],
          },
        ],
        captions: [
          "Heavy-duty truck chassis at the assembly station",
          "Chassis frame and axle assembly",
          "Air reservoirs mounted on the chassis frame",
        ],
      },
      zh: {
        title: "ASTRAQ 首批重卡样车完成底盘装配",
        summary: "ASTRAQ 首批重卡样车已进入组装阶段，现已完成底盘装配。",
        lead: "ASTRAQ 首批重卡样车已进入组装阶段，现已完成底盘装配。车桥总成和储气筒已安装到位，相关制动供气管路也已完成布置和连接。",
        sections: [
          {
            heading: "车桥装配与行驶稳定性",
            paragraphs: [
              "车辆行驶时，来自路面的作用力经车桥和悬架传递至车架。装配人员核对车桥的安装位置，并检查连接部位的固定状态。车桥、悬架与车架按设计配合，有助于车辆在载荷变化和路面起伏时保持稳定。",
            ],
          },
          {
            heading: "制动供气与行车安全",
            paragraphs: [
              "储气筒通过支架固定在车架上，用于储存气压制动系统所需的压缩空气。装配人员沿车架布置供气管路，并检查储气筒支架和管路接头。供气部件的正确安装是制动系统可靠供气的基础。",
            ],
          },
        ],
        captions: [
          "重卡底盘装配工位",
          "车架与车桥装配细节",
          "安装在车架上的储气筒",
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
