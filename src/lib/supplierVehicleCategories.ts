import type { SupplyGroup } from './supplierCategories';

export const vehicleCategories: SupplyGroup[] = [
  {
    id: 'd-engine', zh: '柴油发动机及附件', en: 'Diesel engine & accessories', model: 'AT01D',
    branches: [
      {
        id: 'engine', zh: '发动机本体', en: 'Engine assembly',
        items: [
          ['complete', '柴油发动机总成', 'Complete diesel engines', '柴油机'],
          ['block', '缸体及缸盖', 'Cylinder blocks & heads'],
          ['rotating', '曲轴、连杆及活塞', 'Crankshafts, conrods & pistons', 'connecting rods'],
          ['lubrication', '机油泵及机油滤清器', 'Oil pumps & filters', '机滤'],
        ],
      },
      {
        id: 'fuel', zh: '燃油供给及喷射', en: 'Fuel supply & injection',
        items: [
          ['tank', '柴油箱及固定支架', 'Diesel tanks & mounts', '油箱'],
          ['filtration', '燃油滤清器及油水分离器', 'Fuel filters & water separators', '柴滤'],
          ['injection', '高压油泵及喷油器', 'High-pressure fuel pumps & injectors', '共轨 common rail'],
          ['lines', '燃油管路及接头', 'Fuel lines & fittings'],
        ],
      },
      {
        id: 'intake', zh: '进气及增压', en: 'Air intake & turbocharging',
        items: [
          ['cleaner', '空气滤清器及进气管', 'Air cleaners & intake ducts', '空滤 air filter'],
          ['turbo', '涡轮增压器', 'Turbochargers'],
          ['intercooler', '中冷器及增压管路', 'Intercoolers & charge air hoses'],
        ],
      },
      {
        id: 'cooling', zh: '发动机冷却', en: 'Engine cooling',
        items: [
          ['radiator', '发动机散热器', 'Engine radiators', '冷却水箱'],
          ['fan', '冷却风扇及风扇离合器', 'Cooling fans & fan clutches'],
          ['pump', '冷却水泵及节温器', 'Water pumps & thermostats'],
        ],
      },
      {
        id: 'emissions', zh: '排气及尾气后处理', en: 'Exhaust & aftertreatment',
        items: [
          ['exhaust', '排气管及消声器', 'Exhaust pipes & silencers', 'muffler'],
          ['filter', '柴油颗粒捕集器', 'Diesel particulate filters', 'DPF'],
          ['catalyst', '选择性催化还原装置', 'SCR catalytic converters', 'selective catalytic reduction'],
          ['urea', '尿素罐及喷射系统', 'AdBlue tanks & dosing systems', 'DEF 柴油尾气处理液'],
          ['sensors', '氮氧化物及排温传感器', 'NOx & exhaust temperature sensors'],
        ],
      },
    ],
  },
  {
    id: 'd-transmission', zh: '变速箱及传动系统', en: 'Transmission & driveline', model: 'AT01D',
    branches: [
      {
        id: 'amt', zh: '机械式自动变速箱', en: 'Automated manual transmission',
        items: [
          ['gearbox', '12 挡 AMT 变速箱总成', '12-speed AMT gearboxes'],
          ['gears', '变速箱齿轮及轴', 'Gearbox gears & shafts'],
          ['actuator', '选换挡执行器', 'Gear selection & shift actuators'],
          ['controller', '变速箱控制器', 'Transmission control units', 'TCU'],
        ],
      },
      {
        id: 'clutch', zh: '离合器及飞轮', en: 'Clutch & flywheel',
        items: [
          ['clutch', '离合器压盘及从动盘', 'Clutch pressure plates & driven discs'],
          ['release', '离合器执行器及分离轴承', 'Clutch actuators & release bearings'],
          ['flywheel', '飞轮及齿圈', 'Flywheels & ring gears'],
        ],
      },
      {
        id: 'shafts', zh: '传动轴及连接件', en: 'Propeller shafts & couplings',
        items: [
          ['main', '主传动轴总成', 'Main propeller shafts', '尾轴 tailshaft driveshaft'],
          ['interaxle', '桥间传动轴', 'Inter-axle propeller shafts'],
          ['joints', '万向节及传动轴法兰', 'Universal joints & shaft flanges', '十字轴 U-joint'],
        ],
      },
    ],
  },
  {
    id: 'd-axles', zh: '车桥及悬架', en: 'Axles & suspension', model: 'AT01D',
    branches: [
      {
        id: 'steer', zh: '双前桥转向', en: 'Twin-steer front axles',
        items: [
          ['axle', '转向前桥总成', 'Steer axle assemblies'],
          ['hydraulic', '液压助力泵与油管', 'Power steering pumps & hoses', 'HPS'],
          ['linkage', '双前桥转向联动杆系', 'Twin-steer linkages', '转向拉杆'],
        ],
      },
      {
        id: 'drive', zh: '双后桥驱动', en: 'Tandem drive axles',
        items: [
          ['tandem', '中后驱动桥总成', 'Tandem drive axle assemblies'],
          ['differential', '主减速器及轮间差速器', 'Final drives & axle differentials'],
          ['divider', '轴间差速器', 'Inter-axle differentials', '功率分配器 power divider'],
          ['shafts', '驱动桥半轴', 'Drive axle shafts'],
        ],
      },
      {
        id: 'suspension', zh: '重载悬架', en: 'Heavy-duty suspension',
        items: [
          ['springs', '重载钢板弹簧', 'Heavy-duty leaf springs', '板簧'],
          ['equaliser', '平衡轴及平衡梁', 'Equaliser shafts & walking beams'],
          ['rods', '推力杆及衬套', 'Torque rods & bushes'],
        ],
      },
    ],
  },
  {
    id: 'd-mixer', zh: '混凝土搅拌车上装', en: 'Concrete mixer body', model: 'AT01D',
    branches: [
      {
        id: 'drum', zh: '搅拌筒及支承', en: 'Mixer drum & supports',
        items: [
          ['body', '搅拌车上装总成', 'Complete mixer bodies', '搅拌罐车 concrete agitator'],
          ['drum', '搅拌筒及螺旋叶片', 'Mixer drums & spiral blades', '搅拌罐 barrel'],
          ['frame', '副车架及前后支座', 'Subframes & drum pedestals'],
          ['rollers', '托轮及滚道', 'Drum support rollers & tracks'],
        ],
      },
      {
        id: 'hydraulics', zh: '取力及液压驱动', en: 'Power take-off & hydraulics',
        items: [
          ['pto', '取力器及取力传动轴', 'Power take-offs & PTO shafts'],
          ['pump', '搅拌筒液压泵及马达', 'Drum hydraulic pumps & motors'],
          ['reducer', '搅拌筒减速机', 'Drum reduction gearboxes', '减速器'],
          ['cooler', '液压油箱及油冷器', 'Hydraulic reservoirs & oil coolers'],
        ],
      },
      {
        id: 'discharge', zh: '进料及卸料', en: 'Loading & discharge',
        items: [
          ['hopper', '进料斗及出料斗', 'Loading & discharge hoppers'],
          ['chute', '卸料槽及延长槽', 'Discharge chutes & extensions', '溜槽'],
          ['lift', '卸料槽升降及回转机构', 'Chute lift & swivel mechanisms'],
        ],
      },
      {
        id: 'wash', zh: '供水及清洗', en: 'Water supply & washdown',
        items: [
          ['tank', '上装储水箱及支架', 'Mixer water tanks & mounts'],
          ['metering', '供水泵及水量计', 'Water supply pumps & meters'],
          ['washdown', '清洗软管及喷嘴', 'Washdown hoses & nozzles'],
        ],
      },
      {
        id: 'controls', zh: '上装操控及检修', en: 'Mixer controls & access',
        items: [
          ['controls', '搅拌筒操纵装置', 'Drum controls', '正反转'],
          ['speed', '筒体转速传感器', 'Drum speed sensors'],
          ['platform', '检修平台、爬梯及护栏', 'Access platforms, ladders & rails'],
        ],
      },
    ],
  },
  {
    id: 'e-battery', zh: '动力电池系统', en: 'Traction battery', model: 'AT01E',
    branches: [
      {
        id: 'pack', zh: '电芯及电池包', en: 'Cells & battery packs',
        items: [
          ['cells', '动力电芯', 'Traction battery cells'],
          ['modules', '电池模组', 'Battery modules'],
          ['pack', '动力电池包总成', 'Complete traction battery packs', 'PACK'],
        ],
      },
      {
        id: 'bms', zh: '电池管理系统', en: 'Battery management system',
        items: [
          ['controller', '电池管理控制器', 'Battery management controllers', 'BMS BMU'],
          ['monitoring', '电芯电压及温度采集模块', 'Cell voltage & temperature monitors', 'CMU'],
          ['harness', '电池采样线束', 'Battery sensing harnesses'],
          ['current', '电池电流传感器', 'Battery current sensors'],
        ],
      },
      {
        id: 'housing', zh: '电池箱及防护', en: 'Pack enclosure & protection',
        items: [
          ['enclosure', '电池托盘及上盖', 'Battery trays & covers', '电池壳体'],
          ['mount', '电池安装支架及护板', 'Battery mounts & underbody guards'],
          ['seals', '电池箱密封件及透气阀', 'Battery enclosure seals & vents'],
          ['barrier', '电芯隔热及绝缘材料', 'Cell thermal barriers & insulation'],
        ],
      },
    ],
  },
  {
    id: 'e-drive', zh: '电驱动及整车控制', en: 'Electric drive & control', model: 'AT01E',
    branches: [
      {
        id: 'motor', zh: '永磁同步电机', en: 'Permanent magnet motor',
        items: [
          ['motor', '永磁同步驱动电机', 'Permanent magnet synchronous motors', 'PMSM'],
          ['rotor', '定子及转子总成', 'Stator & rotor assemblies'],
          ['resolver', '旋转变压器及转速传感器', 'Resolvers & motor speed sensors', '旋变'],
        ],
      },
      {
        id: 'axle', zh: '电驱后桥', en: 'Rear e-axle',
        items: [
          ['assembly', '集成式电驱桥总成', 'Integrated electric drive axles', '电桥 eAxle'],
          ['reduction', '电驱桥减速器及齿轮', 'E-axle reduction units & gears'],
          ['differential', '电驱桥差速器及半轴', 'E-axle differentials & axle shafts'],
        ],
      },
      {
        id: 'control', zh: '电机及整车控制', en: 'Motor & vehicle control',
        items: [
          ['inverter', '电机控制器及逆变器', 'Motor controllers & traction inverters', 'MCU 电控'],
          ['power', '逆变器功率模块', 'Inverter power modules'],
          ['vcu', '整车控制器', 'Vehicle control units', 'VCU 能量回收 regenerative braking'],
        ],
      },
      {
        id: 'steering', zh: '电动助力转向', en: 'Electric power steering',
        items: [
          ['assembly', '电动助力转向总成', 'Electric power steering assemblies', 'EPS'],
          ['motor', '转向助力电机及控制器', 'Steering assist motors & controllers'],
          ['sensor', '转向扭矩及转角传感器', 'Steering torque & angle sensors'],
        ],
      },
    ],
  },
  {
    id: 'e-high-voltage', zh: '高压配电及充电', en: 'High voltage & charging', model: 'AT01E',
    branches: [
      {
        id: 'distribution', zh: '高压配电及转换', en: 'Power distribution & conversion',
        items: [
          ['pdu', '高压配电盒', 'High-voltage distribution units', 'PDU 高压配电箱'],
          ['converter', '直流变换器', 'DC/DC converters', 'DCDC DC-DC'],
          ['contactors', '高压接触器及预充电阻', 'HV contactors & pre-charge resistors', '高压继电器'],
          ['fuses', '高压熔断器及维修开关', 'HV fuses & service disconnects', 'MSD'],
        ],
      },
      {
        id: 'connections', zh: '高压连接及监测', en: 'HV connections & monitoring',
        items: [
          ['harness', '高压线束及屏蔽电缆', 'HV harnesses & screened cables'],
          ['connectors', '高压连接器及互锁件', 'HV connectors & interlocks', 'HVIL'],
          ['busbars', '高压母排及软连接', 'Busbars & flexible links', '铜排'],
          ['insulation', '绝缘监测装置', 'Insulation monitoring devices', 'IMD'],
        ],
      },
      {
        id: 'charging', zh: '车端直流快充', en: 'Vehicle DC fast charging',
        items: [
          ['inlet', '直流充电插座', 'DC charging inlets', '充电口 充电接口 GB/T'],
          ['lock', '充电口盖及电子锁', 'Charge port covers & electronic locks'],
          ['controller', '充电通信控制器', 'Charging communication controllers', 'EVCC'],
          ['harness', '充电线束及温度传感器', 'Charge port harnesses & temperature sensors'],
        ],
      },
    ],
  },
  {
    id: 'e-thermal', zh: '三电热管理', en: 'EV thermal management', model: 'AT01E',
    branches: [
      {
        id: 'battery', zh: '电池温控', en: 'Battery temperature control',
        items: [
          ['plate', '电池液冷板', 'Battery cold plates'],
          ['interface', '导热垫及导热胶', 'Thermal pads & adhesives'],
          ['cooler', '电池冷却机组', 'Battery cooling units', 'chiller'],
        ],
      },
      {
        id: 'drive', zh: '电驱及电控散热', en: 'Motor & inverter cooling',
        items: [
          ['module', '电驱液冷散热模块', 'Electric drive cooling modules', 'ATS'],
          ['jacket', '电机冷却水套', 'Motor cooling jackets'],
          ['plate', '逆变器液冷板', 'Inverter cold plates'],
        ],
      },
      {
        id: 'circulation', zh: '冷却液循环', en: 'Coolant circulation',
        items: [
          ['pump', '电子水泵', 'Electric coolant pumps'],
          ['valves', '电控水阀及温度传感器', 'Electric coolant valves & temperature sensors'],
          ['pipes', '液冷管路及快插接头', 'Coolant hoses & quick connectors'],
        ],
      },
    ],
  },
  {
    id: 'e-cargo', zh: '厢式上装', en: 'Box body', model: 'AT01E',
    branches: [
      {
        id: 'body', zh: '货厢总成及骨架', en: 'Cargo body & frame',
        items: [
          ['box', '封闭式货厢总成', 'Complete enclosed box bodies', '厢式货箱 dry freight van body'],
          ['frame', '货厢骨架及立柱', 'Body frames & corner posts'],
          ['mount', '货厢副车架及连接件', 'Body subframes & mounting hardware'],
        ],
      },
      {
        id: 'panels', zh: '厢板及地板', en: 'Body panels & flooring',
        items: [
          ['corrugated', '瓦楞钢厢板', 'Corrugated steel panels'],
          ['flat', '平面钢厢板', 'Flat steel panels'],
          ['floor', '防滑货厢地板', 'Non-slip cargo flooring'],
        ],
      },
      {
        id: 'doors', zh: '后门及侧门', en: 'Rear & side doors',
        items: [
          ['rear', '后部双开门总成', 'Twin rear doors'],
          ['side', '右侧全开门总成', 'Full-opening right-side doors'],
          ['hardware', '门锁杆、锁扣及铰链', 'Locking bars, latches & hinges'],
          ['seals', '厢门密封条', 'Cargo door seals'],
        ],
      },
      {
        id: 'fittings', zh: '装卸及货物固定', en: 'Access & load restraint',
        items: [
          ['steps', '货厢踏步及扶手', 'Cargo steps & grab handles'],
          ['rails', '货物固定导轨及系固环', 'Load restraint tracks & tie-down rings'],
          ['lighting', '货厢照明灯及门控开关', 'Cargo lights & door switches'],
        ],
      },
    ],
  },
];
