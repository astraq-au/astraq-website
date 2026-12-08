# 智能驾驶文案依据与车型范围

核对日期：2026-11-30。适用范围：**ASTRAQ 未来电动轻卡和电动重卡的研发路线**。本地内容待审，尚未发布。下列企业资料用于功能定义和行业对照；不构成 ASTRAQ 已配备相关功能的证据。

## 官方资料对照

| 企业／资料 | 官方公开的相关能力 | 本次采用方式 |
|---|---|---|
| [Mercedes-Benz：基于 eActros 600 的 Safety Truck](https://www.daimlertruck.com/en/newsroom/pressrelease/why-this-truck-from-mercedes-benz-can-save-lives-new-safety-truck-based-on-the-eactros-600-53271917) | 该展示车辆的 ADA 3 属于 L2，包含车距、加减速和转向辅助；工作依赖系统条件。 | 电动重卡横纵向协同辅助的参考。保留“展示车”语境，不推广为所有市场、所有配置均提供。 |
| [eActros 600 官方 Bauma 2025 配置单](https://www.mercedes-benz-trucks.com/content/dam/brandhub/global/files/bauma-2025/F.X.-MEILLER-eActros-600-LS-4x2-Sattelzugmaschine--EN.pdf.coredownload.pdf) | 该具体车辆配置列有 Active Drive Assist 3、Active Brake Assist 6、Active Sideguard Assist 2。 | 交叉核对电动重卡车型与具体辅助系统的对应关系。 |
| [FUSO eCanter 产品资料](https://www.mitsubishi-fuso.com/en/product/new-ecanter/) | 介绍 ABA 5 的前向识别、预警与制动，以及 LDWS 车道偏离提醒等功能。 | 电动配送车辆的主动安全参考。由这些条目本身不能推断具备持续车道居中，因此不把这些功能直接等同于 L2。 |
| [Isuzu NRR EV 官方规格](https://isuzucv.com/nseries/nseries_ev_specifications) | 列明全速域 ACC、AEBS、LDWS、前车起步提醒及误加速抑制等。 | 电动配送平台的功能对照；不把预警系统当作连续横向控制。车型分类与配置以该市场官方资料为准。 |
| [Volvo Trucks：Driver Support Systems](https://www.volvotrucks.sg/en-sg/trucks/features/driver-support-systems.html) | Pilot Assist 提供连续车道内转向支持；ACC 调节跟车；还分别介绍碰撞预警、紧急制动及其他安全功能。 | 核对连续转向支持、巡航控制与配套主动安全的功能边界。 |
| [Scania：Truck safety systems and ADAS](https://www.scania.com/group/en/home/products-and-services/trucks/truck-safety.html) | 分别列出自适应巡航、车道保持、AEB、盲区及驾驶员注意力支持；说明可用性随车型、配置和市场变化。 | 采用分层功能结构，避免把所有功能写成统一标配。 |
| [Volvo Autonomous Solutions：FAQ](https://www.volvoautonomoussolutions.com/en-en/faq.html) | 区分矿山／采石场与道路运输的自动驾驶应用及运营方式。 | 第二阶段使用明确的运行区域、线路与作业边界；不外推为所有道路条件下均可无人驾驶。 |
| [Volvo Vera：物流中心至港口的电动运输项目（2019）](https://www.volvoautonomoussolutions.com/en-en/news-and-insights/press-releases/2019/jun/volvo-trucks-presents-an-autonomous-transport-between-a-logistics-centre-and-port.html) | 电动、互联、自动驾驶运输方案，面向重复性短途作业与定义的线路。 | 仅作历史场景案例，不将历史项目描述成当前量产配置或 ASTRAQ 已落地项目。 |

## 页面表述原则

- L2 核心规划为纵向 ACC 与连续横向车道居中协同；“LCC”在页面中是功能名称，不照搬某一厂商的商标。
- 前向碰撞预警／紧急制动、车道偏离预警、盲区预警、驾驶员监测单列为配套安全功能规划。具备其中若干项不自动意味着达到 L2。
- 电动轻卡对应城配与园区短驳；电动重卡对应区域物流与高速干线。具体适用道路、标线和目标识别条件须在平台开发中确定。
- 第二阶段为限定运行设计域内的点对点运输，包含调度、作业对接及安全停车方向；同时考虑续航和补能组织。
- 第三阶段为全道路无人驾驶的长期研究目标。无方向盘是驾驶室架构方向，不能单独作为全道路无人驾驶已实现的证明。
- 不使用未经确认的传感器数量、性能参数、事故率降幅、节能比例、交付时间或量产承诺。

## 当前页面的视觉与文案处理

用户反馈后，已撤下全部生成的道路、港口、矿区、园区及无方向盘内饰图。生成记录和文件保留于 docs/archive 供追溯，不再从网页引用或放在 public 中。

当前车型展示直接使用项目现有 electric1.png（EPM1）与 electric2.png（AT01E）的同构图 WebP 版本，不改外观、不合成运营背景；页面标注为车型设计展示。车型图不能作为已经具备智能驾驶功能的证据。

港口、矿区和仓储照片仅用于说明目标作业环境，均标注为环境参考及摄影来源，不表示 ASTRAQ 已在照片地点测试、运营或合作。来源和许可记录见 intelligent-driving-media.md。

版式改为车型展示、三阶段路线、L2 控制功能与配套安全、限定场景运行条件、长期架构目标。文案明确区分 L2 持续驾驶员监督、限定 ODD 与全道路长期目标，不移用同行企业数据、配置、合作关系或落地成果。
