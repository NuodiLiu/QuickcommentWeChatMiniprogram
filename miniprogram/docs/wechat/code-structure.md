# 微信小程序代码结构

> 来源: https://developers.weixin.qq.com/miniprogram/dev/framework/quickstart/code.html

## 四种文件类型

| 类型 | 后缀 | 作用 |
|---|---|---|
| JSON 配置 | .json | 静态配置 |
| WXML 模板 | .wxml | 页面结构（类 HTML） |
| WXSS 样式 | .wxss | 页面样式（类 CSS，用 `rpx` 自适应） |
| JS 脚本 | .js | 逻辑 |

## 全局配置 app.json

```json
{
  "pages": [
    "pages/generate/generate",
    "pages/jump/jump"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#fff",
    "navigationBarTitleText": "宠派·快速点评",
    "navigationBarTextStyle": "black"
  },
  "tabBar": {
    "color": "#999",
    "selectedColor": "#07c160",
    "list": [
      {
        "pagePath": "pages/generate/generate",
        "text": "AI 生成",
        "iconPath": "images/tab-generate.png",
        "selectedIconPath": "images/tab-generate-active.png"
      },
      {
        "pagePath": "pages/jump/jump",
        "text": "去打卡",
        "iconPath": "images/tab-jump.png",
        "selectedIconPath": "images/tab-jump-active.png"
      }
    ]
  }
}
```

## 页面四件套

```
pages/generate/
├── generate.wxml   # 结构
├── generate.wxss   # 样式
├── generate.js     # 逻辑
└── generate.json   # 单页配置（可空 {}）
```

## 数据绑定

```xml
<view class="container">
  <text>{{title}}</text>
  <button bindtap="onTap">点我</button>
  <view wx:if="{{loading}}">加载中</view>
  <view wx:for="{{list}}" wx:key="id">{{item.name}}</view>
</view>
```

```javascript
Page({
  data: { title: 'Hello', loading: false, list: [] },
  onTap() {
    this.setData({ title: 'World' })
  }
})
```

## 关键 tip

- **`rpx`**：750rpx = 屏幕宽度。写样式都用 rpx，不要写 px。
- **`wx:key`**：循环渲染必须给 key，否则 setData 会重新渲染整列。
- **`setData` 是异步的，且开销不小**：一次合并多个字段、不要循环里调。
