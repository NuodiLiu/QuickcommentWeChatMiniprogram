// 视频号落地页：H5 经 weixin://dl/business 带 query (t=storeToken, a=channels-publish) 跳进来。
// 视频号只能在微信内打开，所以这一步必须在小程序里完成（openChannelsUserProfile）。
// 小程序不生成文案、不存图——内容由 H5 负责。
const api = require('../../utils/api.js');

Page({
  data: {
    finder: '',
    status: 'loading', // loading | ready | noconfig
  },

  onLoad(options) {
    const q = this.parseQuery(options.query || '');
    this.storeToken = q.t || '';
    api
      .getStore(this.storeToken)
      .then((s) => {
        const finder = s && s.channelsFinderUserName;
        if (finder) {
          this.setData({ finder, status: 'ready' });
          this.openChannels(finder);
        } else {
          this.setData({ status: 'noconfig' });
        }
      })
      .catch(() => this.setData({ status: 'noconfig' }));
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

  openChannels(finder) {
    if (typeof wx.openChannelsUserProfile === 'function') {
      wx.openChannelsUserProfile({ finderUserName: finder, fail: () => this.setData({ status: 'noconfig' }) });
    } else {
      this.setData({ status: 'noconfig' });
    }
  },

  onRetry() {
    if (this.data.finder) this.openChannels(this.data.finder);
  },
});
