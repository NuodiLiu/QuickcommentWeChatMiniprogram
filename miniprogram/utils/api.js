// 小程序取门店配置：走微信云函数 getStore（wx.cloud.callFunction）。
// 优点：不需要阿里云、不需要在 mp 后台配 request 合法域名、微信云开发已就绪。
// 接入阿里云后，可让 getStore 云函数内部去读 Tablestore / 代理 FC，小程序侧无需改动。
function getStore(token) {
  return new Promise((resolve, reject) => {
    if (!wx.cloud) return reject(new Error('云能力不可用'));
    wx.cloud.callFunction({
      name: 'getStore',
      data: { t: token || '' },
      success: (r) => {
        const d = r && r.result;
        if (d && d.ok) resolve(d.store);
        else reject(new Error('门店配置获取失败'));
      },
      fail: reject,
    });
  });
}

module.exports = { getStore };
