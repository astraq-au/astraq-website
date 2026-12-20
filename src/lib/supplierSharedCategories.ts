import type { SupplyGroup } from './supplierCategories';

// Procurement categories describe supplier capabilities, not standard vehicle fitment.
export const sharedCategories: SupplyGroup[] = [
  {
    id: 'common-chassis', zh: '车架、悬架与转向', en: 'Frame, suspension & steering',
    branches: [
      {
        id: 'frame', zh: '车架与安装件', en: 'Frame & mounts',
        items: [
          ['rails', '车架纵梁与横梁', 'Chassis rails & crossmembers', '大梁'],
          ['brackets', '底盘支架与连接板', 'Chassis brackets & mounting plates'],
          ['guards', '侧防护与后下部防护装置', 'Side guards & rear underrun protection', '防撞梁'],
          ['mudguards', '挡泥板与挡泥皮', 'Mudguards & mudflaps'],
        ],
      },
      {
        id: 'suspension', zh: '悬架与减振', en: 'Suspension & damping',
        items: [
          ['leaf-springs', '钢板弹簧与吊耳', 'Leaf springs & shackles', '板簧'],
          ['dampers', '减振器与缓冲块', 'Shock absorbers & bump stops', '减震器'],
          ['anti-roll', '横向稳定杆与连杆', 'Anti-roll bars & links', '防倾杆 sway bar'],
          ['bushes', '悬架衬套与销轴', 'Suspension bushes & pins'],
        ],
      },
      {
        id: 'steering', zh: '转向机构', en: 'Steering gear & linkages',
        items: [
          ['column', '方向盘与转向柱', 'Steering wheels & columns', '右舵 RHD'],
          ['gear', '转向器总成', 'Steering gear assemblies', '方向机 steering box'],
          ['rods', '转向拉杆与球头', 'Steering rods & ball joints', 'tie rod drag link'],
          ['knuckles', '转向节与主销', 'Steering knuckles & kingpins'],
        ],
      },
    ],
  },
  {
    id: 'common-brakes', zh: '制动与车轮', en: 'Brakes & wheels',
    branches: [
      {
        id: 'friction', zh: '车轮制动器', en: 'Wheel brakes',
        items: [
          ['discs', '制动盘与卡钳', 'Brake discs & callipers', '刹车盘 calipers rotors'],
          ['drums', '制动鼓与制动蹄', 'Brake drums & shoes', '刹车鼓'],
          ['linings', '制动片与摩擦衬片', 'Brake pads & linings', '刹车片'],
          ['parking', '驻车制动机构', 'Parking brake mechanisms', '手刹 handbrake'],
        ],
      },
      {
        id: 'actuation', zh: '制动管路与执行件', en: 'Brake circuits & actuators',
        items: [
          ['pneumatic', '气制动阀与制动气室', 'Air brake valves & chambers', '气刹'],
          ['air-supply', '储气筒与空气干燥器', 'Air reservoirs & dryers', '储气罐'],
          ['hydraulic', '制动主缸与轮缸', 'Brake master & wheel cylinders', '总泵 分泵 液压制动'],
          ['pipes', '制动软管、硬管与接头', 'Brake hoses, pipes & fittings'],
        ],
      },
      {
        id: 'stability', zh: '制动与稳定性控制', en: 'Brake & stability control',
        items: [
          ['abs', '防抱死制动系统', 'Anti-lock braking systems', 'ABS'],
          ['esc', '车身电子稳定系统', 'Electronic stability control', 'ESC ESP'],
          ['wheel-speed', '轮速传感器与齿圈', 'Wheel speed sensors & tone rings', 'ABS'],
        ],
      },
      {
        id: 'wheels', zh: '轮胎与轮端', en: 'Tyres & wheel ends',
        items: [
          ['tyres', '商用车轮胎', 'Commercial vehicle tyres', '重卡胎 轻卡胎 tires'],
          ['rims', '车轮与轮辋', 'Wheels & rims', '钢圈 铝圈'],
          ['hubs', '轮毂与轮毂轴承', 'Wheel hubs & bearings'],
          ['tpms', '胎压监测系统与气门嘴', 'Tyre pressure monitors & valves', 'TPMS'],
        ],
      },
    ],
  },
  {
    id: 'common-cab', zh: '驾驶室与内外饰', en: 'Cab, interior & exterior',
    branches: [
      {
        id: 'shell', zh: '驾驶室结构', en: 'Cab structure',
        items: [
          ['shell', '驾驶室白车身与覆盖件', 'Cab shells & body panels', '钣金 BIW'],
          ['mounts', '驾驶室悬置与翻转机构', 'Cab mounts & tilt mechanisms'],
          ['doors', '车门、铰链与门锁', 'Doors, hinges & locks'],
          ['steps', '登车踏板与扶手', 'Access steps & grab handles'],
        ],
      },
      {
        id: 'visibility', zh: '车窗与视野', en: 'Glazing & visibility',
        items: [
          ['glass', '风挡与车窗玻璃', 'Windscreens & window glass', '挡风玻璃 windshield'],
          ['windows', '玻璃升降器与密封条', 'Window regulators & seals'],
          ['mirrors', '后视镜与补盲镜', 'Rear-view & blind spot mirrors', '倒车镜'],
          ['wipers', '雨刮与洗涤系统', 'Wipers & washers', '雨刷'],
        ],
      },
      {
        id: 'trim', zh: '座椅与内外饰件', en: 'Seating & trim',
        items: [
          ['seats', '座椅总成与滑轨', 'Seats & runners'],
          ['belts', '安全带与锁扣', 'Seat belts & buckles'],
          ['dash', '仪表台与中控台', 'Dashboards & centre consoles', '右舵 RHD'],
          ['interior', '内饰板、顶棚与地垫', 'Trim panels, headlinings & floor mats'],
          ['exterior', '保险杠、格栅与导流罩', 'Bumpers, grilles & air deflectors'],
        ],
      },
      {
        id: 'hvac', zh: '空调与通风', en: 'Cab climate control',
        items: [
          ['hvac', '冷暖空调与除霜总成', 'Cab heating, cooling & demisting units', 'HVAC 暖风'],
          ['refrigeration', '空调压缩机与换热器', 'A/C compressors & heat exchangers', '冷凝器 蒸发器'],
          ['ventilation', '鼓风机、风道与空调滤芯', 'Blowers, air ducts & cabin filters'],
        ],
      },
    ],
  },
  {
    id: 'common-electrical', zh: '低压电气与照明', en: 'Low-voltage electrics & lighting',
    branches: [
      {
        id: 'distribution', zh: '低压供配电', en: 'Low-voltage power distribution',
        items: [
          ['battery', '低压蓄电池', 'Low-voltage auxiliary batteries', '小电瓶 12V 24V'],
          ['power-box', '配电盒与保险丝盒', 'Power distribution & fuse boxes'],
          ['protection', '继电器与熔断器', 'Relays & fuses', '保险丝'],
          ['isolators', '电源总开关', 'Battery isolator switches'],
        ],
      },
      {
        id: 'wiring', zh: '线束与连接件', en: 'Wiring & connections',
        items: [
          ['harnesses', '驾驶室与底盘低压线束', 'Cab & chassis wiring harnesses', '线缆 loom'],
          ['connectors', '低压连接器与端子', 'Low-voltage connectors & terminals', '接插件'],
          ['protection', '线束护套与固定夹', 'Cable sleeving & clips', '波纹管 扎带'],
        ],
      },
      {
        id: 'lighting', zh: '车灯与反光标识', en: 'Lamps & reflectors',
        items: [
          ['front', '前照灯与日间行车灯', 'Headlamps & daytime running lights', '大灯 LED DRL'],
          ['rear', '尾灯、制动灯与转向灯', 'Tail lamps, stop lamps & indicators', '后组合灯'],
          ['markers', '示廓灯、侧标志灯与反光条', 'Clearance lamps, side markers & reflective tape'],
          ['work', '驾驶室照明与工作灯', 'Cab lights & work lamps'],
        ],
      },
      {
        id: 'switches', zh: '开关与声响信号', en: 'Switches & audible signals',
        items: [
          ['switches', '组合开关与面板开关', 'Column stalks & panel switches'],
          ['horns', '喇叭与倒车蜂鸣器', 'Horns & reversing alarms'],
        ],
      },
    ],
  },
  {
    id: 'common-electronics', zh: '车载电子与驾驶辅助', en: 'Vehicle electronics & driver assistance',
    branches: [
      {
        id: 'controls', zh: '车身控制与通信', en: 'Body control & communications',
        items: [
          ['bcm', '车身控制器', 'Body control modules', 'BCM'],
          ['gateway', '车载网关与总线模块', 'Vehicle gateways & bus modules', 'CAN LIN J1939'],
          ['sensors', '压力、温度与位置传感器', 'Pressure, temperature & position sensors'],
        ],
      },
      {
        id: 'displays', zh: '仪表与人机交互', en: 'Instruments & interfaces',
        items: [
          ['cluster', '组合仪表与显示屏', 'Instrument clusters & displays', '液晶仪表'],
          ['infotainment', '车载多媒体与音响', 'Infotainment & audio systems', '车机'],
          ['controls', '方向盘按键与操作面板', 'Steering wheel controls & keypads', 'HMI'],
        ],
      },
      {
        id: 'adas', zh: '感知与驾驶辅助', en: 'Sensors & driver assistance',
        items: [
          ['cameras', '车载摄像头与影像系统', 'Vehicle cameras & vision systems', 'ADAS 环视 倒车影像'],
          ['radar', '毫米波雷达与超声波传感器', 'Millimetre-wave radar & ultrasonic sensors', 'ADAS'],
          ['collision', '前碰撞预警与自动紧急制动', 'Forward collision warning & emergency braking', 'ADAS FCW AEB AEBS'],
          ['lane', '车道偏离预警系统', 'Lane departure warning systems', 'ADAS LDW LDWS'],
        ],
      },
      {
        id: 'telematics', zh: '车联网与定位', en: 'Telematics & tracking',
        items: [
          ['terminal', '车联网终端与数据记录仪', 'Telematics units & data loggers', 'T-Box TBOX 行车记录仪'],
          ['positioning', '卫星定位模块与天线', 'Satellite positioning modules & antennas', 'GPS GNSS 北斗'],
          ['fleet', '车队管理与远程诊断系统', 'Fleet management & remote diagnostics', '车队监控 FMS'],
        ],
      },
    ],
  },
  {
    id: 'common-materials', zh: '生产材料与标准件', en: 'Production materials & hardware',
    branches: [
      {
        id: 'metals', zh: '金属材料与毛坯', en: 'Metals & blanks',
        items: [
          ['steel', '钢板、钢管与型钢', 'Steel sheet, tube & sections', '高强钢 不锈钢'],
          ['non-ferrous', '铝合金与铜材', 'Aluminium alloys & copper products', '有色金属'],
          ['castings', '铸件与锻件', 'Castings & forgings'],
          ['pressings', '冲压件与机加工件', 'Stampings & machined parts', 'CNC'],
        ],
      },
      {
        id: 'polymers', zh: '橡塑与复合材料', en: 'Rubber, plastics & composites',
        items: [
          ['rubber', '橡胶件与密封件', 'Rubber components & seals', '密封圈 O-ring'],
          ['plastics', '工程塑料与注塑件', 'Engineering plastics & moulded parts'],
          ['composites', '复合材料与玻璃钢件', 'Composites & fibreglass parts', 'FRP'],
          ['insulation', '隔音、隔热与阻尼材料', 'Acoustic insulation, heat barriers & damping materials', 'NVH'],
        ],
      },
      {
        id: 'hardware', zh: '紧固件与通用件', en: 'Fasteners & general hardware',
        items: [
          ['fasteners', '螺栓、螺母与垫圈', 'Bolts, nuts & washers', '螺丝 高强度紧固件'],
          ['rivets', '铆钉、卡扣与卡箍', 'Rivets, clips & clamps'],
          ['bearings', '通用轴承与轴套', 'General bearings & bushes'],
          ['springs', '弹簧、挡圈与定位销', 'Springs, circlips & locating pins'],
        ],
      },
      {
        id: 'chemicals', zh: '涂装与装配材料', en: 'Coatings & assembly materials',
        items: [
          ['coatings', '车用涂料与防腐材料', 'Automotive paints & corrosion protection', '油漆 电泳'],
          ['adhesives', '结构胶、密封胶与胶带', 'Adhesives, sealants & tapes'],
          ['fluids', '装车油液与润滑脂', 'Factory-fill fluids & greases', '润滑油 制动液 冷却液'],
        ],
      },
    ],
  },
];

export const indirectCategories: SupplyGroup[] = [
  {
    id: 'service-engineering', zh: '整车研发与工程服务', en: 'Vehicle development & engineering',
    branches: [
      {
        id: 'design', zh: '整车设计', en: 'Vehicle design',
        items: [
          ['integration', '整车布置与系统集成', 'Vehicle packaging & systems integration'],
          ['rhd', '右舵驾驶室与人机工程设计', 'Right-hand drive cab design & ergonomics', 'RHD'],
          ['interfaces', '底盘与上装接口设计', 'Chassis & body interface design', '车身改装'],
        ],
      },
      {
        id: 'simulation', zh: '仿真与标定', en: 'Simulation & calibration',
        items: [
          ['structures', '结构强度与疲劳分析', 'Structural & fatigue analysis', 'CAE FEA 有限元'],
          ['dynamics', '整车动力学与能耗仿真', 'Vehicle dynamics & energy use simulation'],
          ['software', '嵌入式软件开发与标定', 'Embedded software development & calibration', 'ECU HIL'],
        ],
      },
      {
        id: 'prototype', zh: '试制与样件', en: 'Prototyping',
        items: [
          ['samples', '快速成型与样件制作', 'Rapid prototyping & sample parts', '3D打印'],
          ['pilots', '样车试制与试装', 'Prototype vehicle builds & trial assembly'],
          ['instrumentation', '试验车辆改装与数据采集', 'Test vehicle instrumentation & data acquisition', 'DAQ'],
        ],
      },
    ],
  },
  {
    id: 'service-validation', zh: '试验、合规与质量', en: 'Testing, compliance & quality',
    branches: [
      {
        id: 'australia', zh: '澳大利亚车辆合规', en: 'Australian vehicle compliance',
        items: [
          ['adr', '澳大利亚设计规则符合性评估', 'Australian Design Rules assessments', 'ADR 澳洲法规'],
          ['approvals', '车型批准申请与技术文件支持', 'Vehicle type approval & documentation support', 'ROVER 认证 homologation'],
          ['modifications', '车辆改装工程评估', 'Vehicle modification engineering assessments', 'VSB 6 重型车辆'],
        ],
      },
      {
        id: 'vehicle', zh: '整车试验', en: 'Vehicle testing',
        items: [
          ['road', '道路耐久与操稳试验', 'Road durability & handling tests'],
          ['brakes', '制动与主动安全试验', 'Braking & active safety tests', 'ADAS'],
          ['emissions', '排放、噪声与能耗试验', 'Emissions, noise & energy consumption tests'],
          ['electrical', '电气安全与电磁兼容试验', 'Electrical safety & electromagnetic compatibility tests', 'EMC 高压'],
        ],
      },
      {
        id: 'quality', zh: '检测与质量管理', en: 'Inspection & quality management',
        items: [
          ['materials', '材料分析与失效分析', 'Materials & failure analysis', '金相'],
          ['ndt', '无损检测与焊缝检验', 'Non-destructive testing & weld inspection', 'NDT'],
          ['metrology', '尺寸检测与量具校准', 'Dimensional inspection & gauge calibration', '计量 CMM'],
          ['audit', '供应商审核与过程质量评估', 'Supplier audits & process assessments', '质量体系 PPAP APQP'],
        ],
      },
    ],
  },
  {
    id: 'service-production', zh: '生产设备与工装', en: 'Production equipment & tooling',
    branches: [
      {
        id: 'equipment', zh: '加工与装配设备', en: 'Fabrication & assembly equipment',
        items: [
          ['machining', '切割、成型与机加工设备', 'Cutting, forming & machining equipment', '机床 CNC'],
          ['welding', '焊接设备与机器人工作站', 'Welding equipment & robotic cells'],
          ['coating', '表面处理与喷涂设备', 'Surface treatment & painting equipment'],
          ['assembly', '装配线与拧紧设备', 'Assembly lines & fastening systems', '扭矩'],
        ],
      },
      {
        id: 'tools', zh: '模具与工夹具', en: 'Dies, moulds & fixtures',
        items: [
          ['dies', '冲压模具与注塑模具', 'Press dies & injection moulds'],
          ['fixtures', '焊接夹具与装配工装', 'Welding jigs & assembly fixtures'],
          ['gauges', '检具与专用量具', 'Checking fixtures & custom gauges'],
        ],
      },
      {
        id: 'automation', zh: '自动化与下线检测', en: 'Automation & end-of-line testing',
        items: [
          ['automation', '产线控制与自动化集成', 'Line controls & automation integration', 'PLC'],
          ['handling', '输送线与物料搬运设备', 'Conveyors & material handling equipment', '叉车 AGV'],
          ['test-benches', '试验台架与下线检测设备', 'Test benches & end-of-line testers', 'EOL'],
          ['traceability', '打码与追溯设备', 'Marking & traceability equipment', '条码 RFID'],
        ],
      },
    ],
  },
  {
    id: 'service-workshop', zh: '车间设备与维保耗材', en: 'Workshop equipment & MRO',
    branches: [
      {
        id: 'workshop', zh: '维修设备', en: 'Workshop equipment',
        items: [
          ['lifts', '车辆举升与支撑设备', 'Vehicle hoists, jacks & stands'],
          ['wheel', '轮胎拆装与四轮定位设备', 'Tyre changers & wheel alignment equipment'],
          ['diagnostics', '故障诊断仪与电气检测仪', 'Diagnostic scanners & electrical testers', 'OBD'],
          ['special-tools', '手动工具与绝缘专用工具', 'Hand tools & insulated tools', '高压维修'],
        ],
      },
      {
        id: 'consumables', zh: '车间耗材', en: 'Workshop consumables',
        items: [
          ['abrasives', '刀具、磨料与焊材', 'Cutting tools, abrasives & welding supplies'],
          ['cleaning', '工业清洗剂与吸附材料', 'Industrial cleaners & spill control supplies'],
          ['ppe', '个人防护用品与工作服', 'Personal protective equipment & workwear', 'PPE 劳保'],
        ],
      },
      {
        id: 'maintenance', zh: '设备维保', en: 'Equipment maintenance',
        items: [
          ['spares', '设备备件与工业润滑剂', 'Machinery spares & industrial lubricants'],
          ['repair', '机械与电气设备检修', 'Mechanical & electrical equipment servicing'],
          ['hire', '工具与设备租赁', 'Tool & equipment hire', 'rental'],
        ],
      },
    ],
  },
  {
    id: 'service-logistics', zh: '包装、仓储与物流', en: 'Packaging, warehousing & logistics',
    branches: [
      {
        id: 'packaging', zh: '包装与装载', en: 'Packaging & loading',
        items: [
          ['packaging', '出口包装与防护材料', 'Export packaging & protective materials', '木箱 防锈'],
          ['racks', '周转箱、托盘与专用料架', 'Returnable bins, pallets & stillages'],
          ['restraints', '装箱、绑扎与货物固定', 'Container packing & load restraint', '加固'],
        ],
      },
      {
        id: 'freight', zh: '运输与通关', en: 'Freight & customs',
        items: [
          ['shipping', '滚装船与集装箱海运', 'RoRo & container shipping', '海运货代 roll-on roll-off'],
          ['road', '整车运输与零部件配送', 'Vehicle transport & parts delivery', '公路运输'],
          ['air', '空运与国际快递', 'Air freight & international courier services'],
          ['customs', '澳洲清关与生物安全服务', 'Australian customs brokerage & biosecurity services', '报关 检疫'],
          ['dangerous-goods', '危险品与电池运输', 'Dangerous goods & battery transport', 'DG 锂电池'],
        ],
      },
      {
        id: 'storage', zh: '仓储与分拨', en: 'Storage & distribution',
        items: [
          ['warehousing', '零部件仓储与库存管理', 'Parts warehousing & inventory management', '3PL'],
          ['yards', '整车堆场与港口作业', 'Vehicle storage yards & port handling'],
          ['fulfilment', '分拣、配套与订单履行', 'Picking, kitting & order fulfilment'],
        ],
      },
    ],
  },
  {
    id: 'service-aftersales', zh: '交付与售后服务', en: 'Delivery & after-sales support',
    branches: [
      {
        id: 'delivery', zh: '交付准备', en: 'Delivery preparation',
        items: [
          ['pdi', '交车前检查与整备', 'Pre-delivery inspection & preparation', 'PDI'],
          ['accessories', '附件安装与车辆调试', 'Accessory fitment & commissioning'],
          ['training', '驾驶员培训与交车指导', 'Driver training & vehicle handover'],
        ],
      },
      {
        id: 'repair', zh: '车辆维修与救援', en: 'Vehicle servicing & recovery',
        items: [
          ['mechanical', '商用车保养与机械维修', 'Commercial vehicle servicing & mechanical repairs', '重卡维修 轻卡维修'],
          ['electric', '电动车高压系统检修', 'Electric vehicle high-voltage servicing', 'EV 三电维修'],
          ['mobile', '上门维修与道路救援', 'Mobile repairs & roadside assistance', '拖车 towing'],
          ['collision', '事故修复与钣金喷漆', 'Collision repairs & refinishing', 'panel beating'],
        ],
      },
      {
        id: 'support', zh: '售后技术支持', en: 'Technical support',
        items: [
          ['manuals', '维修手册与备件目录编制', 'Workshop manuals & parts catalogues', 'EPC'],
          ['technicians', '维修技师培训', 'Service technician training'],
          ['warranty', '保修处理与旧件返修', 'Warranty support & component repairs', '索赔'],
        ],
      },
    ],
  },
  {
    id: 'service-it', zh: '信息技术与数字化', en: 'IT & digital systems',
    branches: [
      {
        id: 'business', zh: '业务管理系统', en: 'Business systems',
        items: [
          ['erp', '企业资源与供应商管理系统', 'Enterprise resource planning & supplier management', 'ERP SRM'],
          ['operations', '生产、质量与仓储管理系统', 'Manufacturing, quality & warehouse systems', 'MES QMS WMS'],
          ['crm', '客户与经销商管理系统', 'Customer & dealer management systems', 'CRM DMS'],
        ],
      },
      {
        id: 'engineering', zh: '工程软件', en: 'Engineering software',
        items: [
          ['design', '设计、仿真与制图软件', 'Design, simulation & drafting software', 'CAD CAE'],
          ['plm', '产品数据与生命周期管理', 'Product data & lifecycle management', 'PDM PLM'],
        ],
      },
      {
        id: 'infrastructure', zh: 'IT 基础设施与运维', en: 'IT infrastructure & support',
        items: [
          ['devices', '计算机、网络与通信设备', 'Computers, networking & communications equipment'],
          ['cloud', '云服务、托管与数据备份', 'Cloud services, hosting & backups'],
          ['support', '信息安全与 IT 运维', 'Cyber security & IT support'],
          ['integration', '网站开发与系统集成', 'Web development & systems integration', 'API'],
        ],
      },
    ],
  },
  {
    id: 'service-facilities', zh: '设施与商务服务', en: 'Facilities & business services',
    branches: [
      {
        id: 'facilities', zh: '场地与设施', en: 'Sites & facilities',
        items: [
          ['fitout', '厂房、车间与办公室装修', 'Factory, workshop & office fit-outs'],
          ['utilities', '供配电、通风与压缩空气系统', 'Electrical, ventilation & compressed air systems'],
          ['property', '物业维护、保洁与安保', 'Property maintenance, cleaning & security'],
        ],
      },
      {
        id: 'environment', zh: '安全与环境服务', en: 'Safety & environmental services',
        items: [
          ['safety', '工作场所安全评估与培训', 'Workplace safety assessments & training', 'WHS EHS'],
          ['fire', '消防设施与应急设备维护', 'Fire protection & emergency equipment servicing'],
          ['waste', '工业废物处理与回收', 'Industrial waste management & recycling', '废油 电池回收'],
        ],
      },
      {
        id: 'business', zh: '行政与商务支持', en: 'Office & business support',
        items: [
          ['office', '办公家具与办公用品', 'Office furniture & supplies'],
          ['translation', '技术翻译与本地化', 'Technical translation & localisation'],
          ['events', '展会搭建与活动执行', 'Exhibition stands & event services'],
          ['print', '标识、印刷与宣传物料', 'Signage, printing & promotional materials'],
        ],
      },
    ],
  },
];
