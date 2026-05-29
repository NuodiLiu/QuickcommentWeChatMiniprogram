# wx.setClipboardData

> 来源: https://developers.weixin.qq.com/miniprogram/dev/api/device/clipboard/wx.setClipboardData.html

## 签名

```javascript
wx.setClipboardData({
  data: '要复制的文字',
  success() {
    wx.showToast({ title: '已复制', icon: 'success' })
  },
  fail(err) {
    // 兜底：弹个 modal 让用户长按复制
    wx.showModal({ title: '复制失败', content: '请长按下方文字复制' })
  }
})
```

## 配套 wx.getClipboardData

```javascript
wx.getClipboardData({
  success(res) { console.log(res.data) }
})
```

## 注意

- 调用 `setClipboardData` 后，微信会**自动弹一个「内容已复制」的系统提示**（自基础库某版起）。**不要再自己弹** toast，否则用户会看到两个提示。
- iOS 上跨 app 粘贴，部分版本会有「XX 粘贴自微信」的隐私提示，正常现象。
- 数据量没明确限制，但别复制几十 KB 的内容，不然 iOS 可能被截断。
