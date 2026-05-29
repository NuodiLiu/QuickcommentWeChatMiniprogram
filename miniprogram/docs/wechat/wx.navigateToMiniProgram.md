# wx.navigateToMiniProgram

> 来源: https://developers.weixin.qq.com/miniprogram/dev/api/navigate/wx.navigateToMiniProgram.html

## 签名

```javascript
wx.navigateToMiniProgram({
  appId: '目标小程序的 appid',
  path: 'pages/index/index?foo=bar',  // 可选
  extraData: { from: '宠派' },          // 可选，对方在 onLaunch / onShow 拿
  envVersion: 'release',                // 'develop' | 'trial' | 'release'
  success() {},
  fail(err) {
    // 常见原因：白名单未配 / 对方已下架 / appid 拼错
  },
})
```

## 必须配置的白名单

mp.weixin.qq.com 后台 → 设置 → 第三方设置 → 跳转其他小程序 → 加目标 appid。

**不加白名单一定 fail**。

## 限制

- 必须由用户主动触发（点击事件里调），不能 onLoad 自动跳。
- 同一小程序最多跳 10 个不同的目标小程序（白名单上限）。
- 体验版/开发版只能跳到对方的体验版/开发版。
- 对方小程序如果设置了「不允许被打开」，跳了也是 fail。

## 本项目的目标小程序候选

需要拿到对应 appid 才能跳：

| 平台 | 是否有官方小程序 | appid |
|---|---|---|
| 美团 | 是（"美团"） | 待确认 |
| 大众点评 | 是 | 待确认 |
| 抖音 | ❌ 抖音没有官方微信小程序（抖音是字节系，跳不了） | — |
| 高德 | 是（"高德地图"） | 待确认 |
| 小红书 | 是 | 待确认 |
| 快手 | ❌ 快手也是头条/字节生态外，且没有微信小程序 | — |

抖音/快手只能走「展示二维码 + 引导用户去 App 搜店名」方案。
