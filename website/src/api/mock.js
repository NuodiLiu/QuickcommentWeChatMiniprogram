// 本地 mock：VITE_USE_MOCK=1 时启用，H5 零后端即可跑通完整流程。

const SERVICES = [
  '猫咪诊疗', '狗狗诊疗', '猫咪体检', '狗狗体检', '猫咪疫苗', '狗狗疫苗',
  '狂犬疫苗', '抗体检查', '狗狗驱虫', '血常规', '生化', '皮肤病检查',
  'X光检查', '猫咪绝育', '狗狗绝育', '腹腔镜微创绝育', '髌骨脱位手术',
  '猫咪超声波洁牙', '狗狗洗澡', '猫咪寄养',
];

const HIGHLIGHTS = [
  '医术专业', '手术医生很专业', '微创专家', '护士热情细心', '暖心医护',
  '收费透明', '无隐形开支', '性价比高', '住院期间照顾的特别好', '护理很仔细',
  '干净整洁', '环境很好', '没有异味', '分区诊疗空间', '避免宠物交叉感染',
  '一站式服务', '全天候24小时监护', '宠物医保定点医院', '靠谱之选', '温柔呵护',
];

const STORE = {
  name: '宠派·宠医集爱宠物医院（东浦店）',
  shortName: '宠派·宠医集爱（东浦店）',
  slogan: '感谢光临 🐾 花 10 秒帮毛孩子的医院点个好评吧～',
  address: '厦门市思明区东浦一里23-4号',
  lat: null,
  lng: null,
  mpAppid: 'wxf6dfd0621a84a35b',
  // 各平台 ID（demo 值，scheme 结构正确，真机指向 demo 数据）
  shopuuid: 'demoShopUuid123',
  mtPoiId: '123456789',
  amapPoiid: 'B00190YPLY',
  dyPoiId: '7012345678901234567',
  dySecUid: 'MS4wLjABAAAAdemoSecUid',
  kwaiUid: '3xdemokwaiuid',
  xhsUserId: '5a1b2c3d4e5f6a7b8c9d0e1f',
  channelsFinderUserName: 'v2_demofinder@finder',
  mpOfficialQr: '',
  wechatFriendQr: '',
  qywxContactUrl: '',
  services: SERVICES,
  highlights: HIGHLIGHTS,
  // 该店启用的动作（演示：未开通高德、快手）。null = 全部启用。
  enabledActions: [
    'douyin-review', 'meituan-review', 'dianping-review',
    'xhs-publish', 'douyin-publish', 'dianping-publish', 'channels-publish', 'moments',
    'meituan-group', 'douyin-group', 'dianping-group',
    'follow-douyin', 'follow-xhs', 'follow-mp',
    'add-wechat',
  ],
};

const SAMPLES = {
  评价: [
    '带猫咪来做绝育，全程下来体验挺好的。医生很专业，术前把注意事项讲得很清楚，收费也透明，明细都给看了。术后护士还细心叮嘱护理，环境干净没异味，整体很放心，会再来。',
    '第一次带狗狗来看皮肤病，挂号到面诊都很顺。医生态度好，检查仔细，没有乱开项目，价格实在。分区诊疗避免交叉感染这点很加分，给宠派·宠医集爱宠物医院（东浦店）点赞。',
  ],
  笔记: [
    '🐾铲屎官必看｜带毛孩子做体检的真实记录\n\n这次来宠派·宠医集爱（东浦店）给猫主子做全面体检～\n✅ 医生超专业，问诊很耐心\n✅ 收费透明，明细全公开\n✅ 环境干净分区，不怕交叉感染\n\n护士姐姐也很温柔，主子全程没那么紧张🥹 有需要的姐妹可以冲！#宠物体检 #养猫日常',
  ],
  朋友圈: [
    '带主子来体检啦🐱 医生专业、收费透明，环境也干净，放心~ #宠派·宠医集爱',
  ],
};

// demo 用宠物相关占位图；真实产品里图片来自商家上传的图库（后端 imagePool 下发）
const IMAGES = [
  'https://loremflickr.com/600/800/cat?lock=11',
  'https://loremflickr.com/600/800/dog?lock=22',
  'https://loremflickr.com/600/800/puppy?lock=33',
];

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getStore(/* token */) {
  await delay(120);
  return { store: STORE };
}

export async function genWork({ contentType = '评价' }) {
  await delay(700);
  const pool = SAMPLES[contentType] || SAMPLES['评价'];
  const text = pool[Math.floor(Math.random() * pool.length)];
  const images = contentType === '评价' ? [] : IMAGES;
  return { ok: true, workId: 'mock-' + Date.now(), text, images };
}

export async function randomWork({ contentType = '笔记' }) {
  return genWork({ contentType });
}
