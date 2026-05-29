// 加微信 / 关注公众号 落地页：H5 经 weixin://dl/business 跳进来（query a=add-wechat | follow-mp）。
// 在小程序内展示二维码，长按可识别添加好友 / 关注公众号（这是 H5 浏览器做不到的）。
// 二维码 URL 来自后端 store 配置（wechatFriendQr / mpOfficialQr）；未接入后端时展示占位引导。

const api = require('../../utils/api.js');

const META = {
  'add-wechat': { title: '加店长微信', tip: '长按下方二维码 → 添加到通讯录', qrKey: 'wechatFriendQr' },
  'follow-mp':  { title: '关注公众号', tip: '长按下方二维码 → 关注公众号',   qrKey: 'mpOfficialQr' },
};

Page({
  data: {
    meta: null,
    qr: '',
    wxid: '',
  },

  onLoad(options) {
    const q = this.parseQuery(options.query || '');
    const meta = META[q.a] || META['add-wechat'];
    wx.setNavigationBarTitle({ title: meta.title });
    this.setData({ meta });
    // 有后端则按 q.t 取该店二维码 / 微信号；无后端展示占位
    api
      .getStore(q.t)
      .then((s) => this.setData({ qr: s && s[meta.qrKey], wxid: s && s.wechatId }))
      .catch(() => {});
  },

  parseQuery(raw) {
    let s = raw;
    try { s = decodeURIComponent(raw); } catch (e) {}
    const out = {};
    s.split('&').forEach((kv) => {
      const i = kv.indexOf('=');
      if (i > 0) out[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1) || '');
    });
    return out;
  },

  onCopyId() {
    if (!this.data.wxid) return;
    wx.setClipboardData({ data: this.data.wxid, success: () => wx.showToast({ title: '已复制', icon: 'none' }) });
  },
});
