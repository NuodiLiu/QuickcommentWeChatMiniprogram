# 云函数

> 来源: https://developers.weixin.qq.com/miniprogram/dev/wxcloud/guide/functions/getting-started.html

## 目录结构

```
cloudfunctions/
└── generateReview/
    ├── index.js
    ├── package.json
    └── node_modules/
```

`project.config.json` 里要有：
```json
{
  "cloudfunctionRoot": "cloudfunctions/"
}
```

## 入口签名

```javascript
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  // event：小程序传来的 data + 微信注入的 openid/appid
  // context：执行上下文
  return { ok: true, data: 'xxx' }
}
```

获取调用方身份：
```javascript
const { OPENID, APPID, UNIONID } = cloud.getWXContext()
```

## 调外部 HTTP（DeepSeek）

`package.json`:
```json
{
  "name": "generateReview",
  "dependencies": {
    "wx-server-sdk": "latest",
    "axios": "^1.6.0"
  }
}
```

`index.js`:
```javascript
const cloud = require('wx-server-sdk')
const axios = require('axios')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const { messages } = event
  try {
    const res = await axios.post(
      'https://api.deepseek.com/chat/completions',
      {
        model: 'deepseek-v4-flash',
        messages,
        temperature: 0.8,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    )
    return { ok: true, content: res.data.choices[0].message.content }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}
```

## 环境变量

云开发控制台 → 云函数 → 选中函数 → 配置 → 环境变量。

代码里用 `process.env.XXX` 读。**绝对不要把 key 写进 index.js 提交**。

## 部署

开发者工具里：右键云函数目录 → 「上传并部署」→ 「云端安装依赖」。

## 本地调试

右键云函数目录 → 「本地调试」→ 控制面板勾「本地调试」→ 小程序模拟器调用时会路由到本地实例。
