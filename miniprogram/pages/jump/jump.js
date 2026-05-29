const shop = require('../../data/shop.js');
const platforms = require('../../data/platforms.js');

Page({
  data: {
    shop,
    groups: platforms,
  },

  onOpenLocation() {
    if (shop.latitude == null || shop.longitude == null) {
      wx.showModal({
        title: shop.name,
        content: shop.address,
        confirmText: '复制地址',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({ data: shop.address });
          }
        },
      });
      return;
    }
    wx.openLocation({
      latitude: shop.latitude,
      longitude: shop.longitude,
      name: shop.name,
      address: shop.address,
      scale: 18,
    });
  },

  onPlatformTap(e) {
    const item = e.currentTarget.dataset.item;
    if (!item) return;

    if (item.strategy === 'miniprogram' && item.appid) {
      wx.navigateToMiniProgram({
        appId: item.appid,
        path: item.path || '',
        envVersion: 'release',
        fail: (err) => {
          console.warn('navigateToMiniProgram failed', item.id, err);
          this.showFallback(item);
        },
      });
      return;
    }

    if (item.strategy === 'channels' && item.finderUserName) {
      if (typeof wx.openChannelsUserProfile === 'function') {
        wx.openChannelsUserProfile({
          finderUserName: item.finderUserName,
          fail: () => this.showFallback(item),
        });
        return;
      }
    }

    this.showFallback(item);
  },

  showFallback(item) {
    const tip = item.tip || `请打开对应 App，搜索 "${shop.name}"`;
    wx.showModal({
      title: item.name,
      content: tip,
      confirmText: '复制店名',
      cancelText: '关闭',
      success: (res) => {
        if (res.confirm) {
          wx.setClipboardData({ data: shop.name });
        }
      },
    });
  },
});
