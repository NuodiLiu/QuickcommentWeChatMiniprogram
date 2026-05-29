# wx.request

> 来源: https://developers.weixin.qq.com/miniprogram/dev/api/network/request/wx.request.html

> ⚠️ 本项目优先用 `wx.cloud.callFunction` 走云函数。`wx.request` 仅在不得已直连第三方时使用，注意要去后台配合法域名。

## 签名

```javascript
wx.request({
  url: 'https://example.com/api',
  method: 'POST',
  data: { ... },
  header: { 'content-type': 'application/json' },
  timeout: 10000,
  success(res) { console.log(res.data, res.statusCode) },
  fail(err) { console.error(err) },
})
```

返回 `RequestTask`，可以 `.abort()`。

## 关键限制

| 项 | 限制 |
|---|---|
| 协议 | 仅 HTTPS（HTTP 不行） |
| 域名 | 必须在 mp 后台 → 开发管理 → 服务器域名 → request 合法域名里 |
| 域名格式 | 只能英文/数字/`.`/`-`/`_`；不支持 IP、localhost |
| 证书 | 必须正规 CA 签发；自签证书不行 |
| 默认超时 | 60s（建议自己设 10–15s） |
| 同时并发 | 最多 10 个 |
| 默认 Content-Type | `application/json` |

## Promise 风格

不支持 await 直接，要这样：
```javascript
const res = await new Promise((resolve, reject) => {
  wx.request({ url, success: resolve, fail: reject })
})
```
或者写个工具函数封装。
