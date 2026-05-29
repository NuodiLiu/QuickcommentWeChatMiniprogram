// 微信云函数：给小程序下发门店配置（视频号 finderUserName / 加微信&公众号二维码等）。
// 小程序用 wx.cloud.callFunction 调用，不需要阿里云、不需要配 request 合法域名。
// 现返回单 demo；接入阿里云后可改为按 event.t 读 Tablestore 或代理 FC。
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const DEMO_STORE = {
  name: '宠派·宠医集爱宠物医院（东浦店）',
  shortName: '宠派·宠医集爱（东浦店）',
  slogan: '感谢光临 🐾 花 10 秒帮毛孩子的医院点个好评吧～',
  address: '厦门市思明区东浦一里23-4号',
  mpAppid: 'wxf6dfd0621a84a35b',
  // 视频号 ID（真实值由商家在视频号助手获取后填入）
  channelsFinderUserName: '',
  // 二维码图片 URL（商家上传后填入）+ 微信号
  wechatFriendQr: '',
  mpOfficialQr: '',
  wechatId: '',
};

exports.main = async (event) => {
  // TODO: 按 event.t 从云数据库 / 阿里云读对应门店；现返回单 demo
  return { ok: true, store: DEMO_STORE };
};
