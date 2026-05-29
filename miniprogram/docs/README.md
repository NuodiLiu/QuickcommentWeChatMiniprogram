# 本地文档速查索引

写代码遇到这些 API/概念，**先看本地，再查官网**。本地没有再去 https://developers.weixin.qq.com/miniprogram/dev/framework/。

新查到的常用 API，请补一份摘要到这里，方便下次速查。

## 微信小程序

- [code-structure.md](wechat/code-structure.md) — 小程序代码结构（app.json / page 四件套 / tabBar）
- [cloud-development.md](wechat/cloud-development.md) — 云开发入门（wx.cloud.init、为什么用云开发）
- [cloud-function.md](wechat/cloud-function.md) — 云函数（目录结构、main 入口、调外部 HTTP、环境变量）
- [wx.request.md](wechat/wx.request.md) — 网络请求（合法域名、超时、并发限制）
- [wx.setClipboardData.md](wechat/wx.setClipboardData.md) — 剪贴板复制
- [wx.navigateToMiniProgram.md](wechat/wx.navigateToMiniProgram.md) — 跳转其他小程序

## 第三方

- [deepseek-api.md](deepseek-api.md) — DeepSeek API（v4 系列、chat completion、价格）

## 还没本地化但常用的

- 打开地图: https://developers.weixin.qq.com/miniprogram/dev/api/location/wx.openLocation.html
- 保存图片到相册: https://developers.weixin.qq.com/miniprogram/dev/api/media/image/wx.saveImageToPhotosAlbum.html
- 网络状态监听: https://developers.weixin.qq.com/miniprogram/dev/api/device/network/wx.onNetworkStatusChange.html
- 视频号相关: https://developers.weixin.qq.com/miniprogram/dev/api/open-api/channels/wx.openChannelsActivity.html
- 公众号关注组件 `<official-account>`: https://developers.weixin.qq.com/miniprogram/dev/component/official-account.html
- web-view 组件: https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html
