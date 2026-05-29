# 微信云开发入门

> 来源: https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html

## 为什么用云开发

- 不用买服务器、不用搞 ICP 备案
- 云函数访问外部 HTTP **不受小程序的「合法域名」限制**（这是关键）
- API key 放在云函数的环境变量里，前端拿不到，安全
- 自带 openid 注入，不用自己管登录态

## 初始化

在 `app.js`：

```javascript
App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库')
      return
    }
    wx.cloud.init({
      env: '你的环境ID',  // 在云开发控制台查
      traceUser: true,
    })
  }
})
```

## 调用云函数

```javascript
wx.cloud.callFunction({
  name: 'generateReview',
  data: { services: [...], highlights: [...], length: 'short' },
}).then(res => {
  console.log(res.result)  // 云函数 return 的内容
}).catch(err => {
  console.error(err)
})
```

## 三大能力

| 能力 | 用法 |
|---|---|
| 云函数 | 跑 Node 代码，调外部 API |
| 云数据库 | 文档型 DB，前端可直读（按权限） |
| 云存储 | 存图片/文件，自带 CDN |

本项目主要用**云函数**。云数据库和云存储默认不用，除非要存生成历史或上传图片。
