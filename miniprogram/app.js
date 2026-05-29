App({
  globalData: {
    cloudEnv: 'cloud1-d4gnzaz5e8fb2d864',
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    if (!this.globalData.cloudEnv) {
      console.warn('云开发环境 ID 未配置：在 app.js globalData.cloudEnv 填入');
      return;
    }
    wx.cloud.init({
      env: this.globalData.cloudEnv,
      traceUser: true,
    });
  },
});
