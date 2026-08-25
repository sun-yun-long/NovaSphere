export interface SpacecraftData {
  id: string;
  name: string;
  nameEn: string;
  operator: string;
  launchDate: string;
  status: 'ACTIVE' | 'COMPLETED' | 'INTERSTELLAR';
  type: 'Interstellar Probe' | 'Space Telescope' | 'Space Station' | 'Solar Orbiter' | 'Planetary Explorer';
  distanceDescription: string;
  color: string;
  orbitType: 'heliocentric' | 'earth-orbit' | 'lagrange' | 'hyperbolic' | 'saturn-orbit';
  orbitRadius: number; // rendering scale distance
  inclinationDeg: number;
  speedMultiplier: number;
  description: string;
  keyAchievements: string[];
  specs: {
    mass: string;
    powerSource: string;
    primaryInstrument: string;
    maxSpeedKmS: string;
  };
}

export const SPACECRAFTS: SpacecraftData[] = [
  {
    id: 'voyager-1',
    name: '旅行者 1 号',
    nameEn: 'Voyager 1',
    operator: 'NASA / JPL',
    launchDate: '1977-09-05',
    status: 'INTERSTELLAR',
    type: 'Interstellar Probe',
    distanceDescription: '距地球 > 240 亿公里 (163+ AU)',
    color: '#00f0ff',
    orbitType: 'hyperbolic',
    orbitRadius: 390,
    inclinationDeg: 35.5,
    speedMultiplier: 0.08,
    description: '人类历史上飞行距离最远的人造航天器。2012 年正式穿越日球层顶进入星际空间，携带着记录地球文明的镀金唱片，正在深邃的星际介质中航行。',
    keyAchievements: [
      '首次近距离拍摄木星光环及木卫一火山喷发',
      '发现土星大气的精细环系结构',
      '人类首个离开太阳风层顶进入恒星际空间的探测器',
      '拍摄著名的地球绝影《暗淡蓝点》(Pale Blue Dot)'
    ],
    specs: {
      mass: '825.5 kg',
      powerSource: '放射性同位素热电机 (RTG)',
      primaryInstrument: '等离子体波检测仪 (PWS) / 宇宙射线子系统',
      maxSpeedKmS: '17.0 km/s (约 61,200 km/h)'
    }
  },
  {
    id: 'jwst',
    name: '詹姆斯·韦伯太空望远镜',
    nameEn: 'James Webb Space Telescope (JWST)',
    operator: 'NASA / ESA / CSA',
    launchDate: '2021-12-25',
    status: 'ACTIVE',
    type: 'Space Telescope',
    distanceDescription: '日地第二拉格朗日点 L2 (距地 150 万公里)',
    color: '#ffb703',
    orbitType: 'lagrange',
    orbitRadius: 86,
    inclinationDeg: 12.0,
    speedMultiplier: 0.95,
    description: '人类有史以来建造的最强大红外太空望远镜。拥有 6.5 米直径的镀金铍反射镜和五层网球场大小的隔热罩，能够观测宇宙大爆炸后最早诞生的第一代星系与恒星。',
    keyAchievements: [
      '捕捉到 134 亿年前早期宇宙第一批星系的清晰图像',
      '直接检测到系外行星大气中的水蒸气、二氧化碳与甲烷分子',
      '前所未有高分辨率重现“创生之柱”星云恒星诞生过程'
    ],
    specs: {
      mass: '6,161 kg',
      powerSource: '太阳能帆板 (2 kW)',
      primaryInstrument: '近红外相机 (NIRCam) / 中红外设备 (MIRI)',
      maxSpeedKmS: '0.2 - 1.0 km/s (晕轮轨道维持速度)'
    }
  },
  {
    id: 'iss',
    name: '国际空间站',
    nameEn: 'International Space Station (ISS)',
    operator: 'NASA / Roscosmos / ESA / JAXA / CSA',
    launchDate: '1998-11-20 (首舱)',
    status: 'ACTIVE',
    type: 'Space Station',
    distanceDescription: '近地轨道 LEO (海拔 ~420 km)',
    color: '#00ff88',
    orbitType: 'earth-orbit',
    orbitRadius: 82.8,
    inclinationDeg: 51.6,
    speedMultiplier: 3.5,
    description: '人类在太空建立的长期微重力科学实验平台。自 2000 年 11 月以来保持持续载人驻留，开展了数千项生物学、物理学、材料学与天文学前沿实验。',
    keyAchievements: [
      '人类在太空持续有人驻留超 24 年',
      '突破长期太空微重力环境对人体生理影响的关键科学研究',
      '完成超 260 次太空出舱行走 (EVA) 与组装维护'
    ],
    specs: {
      mass: '450,000 kg (450 吨)',
      powerSource: '超大双翼太阳能电池阵列 (120 kW)',
      primaryInstrument: '命运号/哥伦布号/希望号实验舱 / 阿尔法磁谱仪 (AMS-02)',
      maxSpeedKmS: '7.66 km/s (约 27,600 km/h，92分钟绕地一圈)'
    }
  },
  {
    id: 'parker',
    name: '帕克太阳探测器',
    nameEn: 'Parker Solar Probe',
    operator: 'NASA',
    launchDate: '2018-08-12',
    status: 'ACTIVE',
    type: 'Solar Orbiter',
    distanceDescription: '近日点极限掠日轨道 (< 0.046 AU)',
    color: '#ff3b30',
    orbitType: 'heliocentric',
    orbitRadius: 16,
    inclinationDeg: 3.4,
    speedMultiplier: 2.2,
    description: '人类首个“触摸太阳”的航天器。借助 11.4 厘米厚碳复合隔热罩抵御近 1,400 °C 高温，以人类人造天体最高纪录极速飞掠日冕层，揭开太阳风起源之谜。',
    keyAchievements: [
      '人造物体飞行最高速度纪录刷新者 (> 635,000 km/h)',
      '历史上距离太阳表面最近的人造航天器 (进入阿尔芬临界表面)',
      '首次直接探测到太阳磁场“之字形倒转” (Switchbacks)'
    ],
    specs: {
      mass: '685 kg',
      powerSource: '液冷高温光伏太阳能电池阵',
      primaryInstrument: '电磁场调查仪 (FIELDS) / 太阳风电子阿尔法探针 (SWEAP)',
      maxSpeedKmS: '176 - 192 km/s (近日点极速)'
    }
  },
  {
    id: 'cassini',
    name: '卡西尼-惠更斯号',
    nameEn: 'Cassini-Huygens',
    operator: 'NASA / ESA / ASI',
    launchDate: '1997-10-15',
    status: 'COMPLETED',
    type: 'Planetary Explorer',
    distanceDescription: '土星轨道系统 (任务圆满完成)',
    color: '#e2c589',
    orbitType: 'saturn-orbit',
    orbitRadius: 205.8,
    inclinationDeg: 26.7,
    speedMultiplier: 1.1,
    description: '人类探索土星系统最伟大的旗舰任务。环绕土星运行 13 年，成功释放惠更斯号着陆土卫六泰坦，最后执行“大结局”悲壮冲入土星大气层销毁。',
    keyAchievements: [
      '惠更斯号成功着陆土卫六并传回首张泰坦地表液态甲烷湖泊图像',
      '在土卫二（Enceladus）南极冰缝中发现液态水冰间歇泉',
      '完成土星环间 22 次穿越，揭示土星内环物质沉降之谜'
    ],
    specs: {
      mass: '5,712 kg',
      powerSource: '3 台 GPHS-RTG 同位素电机 (885 W)',
      primaryInstrument: '成像科学子系统 (ISS) / 雷达辐射计 / 离子中性质谱仪',
      maxSpeedKmS: '34.0 km/s (轨道极限速度)'
    }
  }
];
