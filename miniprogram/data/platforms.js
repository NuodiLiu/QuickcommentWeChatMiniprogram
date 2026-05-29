// 第三方平台跳转配置（小程序内 jump 页使用）
//
// kind（动作分类，贯穿 H5 + 小程序）：
//   - 'text-scheme':    纯文字 + 直跳（H5 在系统浏览器里走 deeplink；小程序内降级为复制店名）
//   - 'image-publish':  带图/视频发布（小程序里存图到相册 + 复制文案 + 引导）
//   - 'wechat-action':  微信生态内（跳其他小程序 / 视频号 / 关注公众号 / 加微信）
//   - 'pure-jump':      无内容直跳（关注 / 团购）
//
// strategy（仅小程序 jump 页使用的执行策略，由 jump.js 分发）：
//   - 'miniprogram': wx.navigateToMiniProgram（需 appid，可选 path）
//   - 'channels':    wx.openChannelsUserProfile（需 finderUserName）
//   - 'fallback':    弹窗 + 复制店名
//
// 没有 appid / finderUserName 的项会自动走 fallback。

const MEITUAN_APPID = 'wxde8ac0a21135c07d';

module.exports = [
  {
    title: '01 点评打卡',
    items: [
      { id: 'douyin-review',   name: '抖音点评',   icon: '🎵', kind: 'text-scheme', strategy: 'fallback', tip: '请打开抖音 App 搜索店铺并发布点评' },
      { id: 'meituan-review',  name: '美团点评',   icon: '🥡', kind: 'text-scheme', strategy: 'miniprogram', appid: MEITUAN_APPID, path: '', tip: '请在美团小程序或 App 搜索店铺' },
      { id: 'dianping-review', name: '大众点评',   icon: '🍽️', kind: 'text-scheme', strategy: 'miniprogram', appid: '', path: '', tip: '请在大众点评 App 搜索店铺' },
      { id: 'amap-review',     name: '高德点评',   icon: '🗺️', kind: 'text-scheme', strategy: 'miniprogram', appid: '', path: '', tip: '请在高德地图 App 搜索店铺' },
    ],
  },
  {
    title: '02 发笔记',
    items: [
      { id: 'douyin-publish',   name: '发抖音',       icon: '🎬', kind: 'image-publish', strategy: 'fallback', tip: '请打开抖音 App 发布视频' },
      { id: 'xhs-publish',      name: '发小红书种草', icon: '📕', kind: 'image-publish', strategy: 'miniprogram', appid: '', path: '', tip: '请在小红书 App 发布笔记' },
      { id: 'dianping-publish', name: '发大众点评',   icon: '✍️', kind: 'image-publish', strategy: 'miniprogram', appid: '', path: '', tip: '请在大众点评 App 发布' },
      { id: 'channels-publish', name: '发微信视频号', icon: '📺', kind: 'image-publish', strategy: 'channels', finderUserName: '', tip: '请在微信视频号发布' },
    ],
  },
  {
    title: '03 微信沟通',
    items: [
      { id: 'add-wechat', name: '加微信',   icon: '💬', kind: 'wechat-action',  strategy: 'fallback', tip: '请扫描下方店家微信二维码（待补充）' },
      { id: 'moments',    name: '发朋友圈', icon: '🌈', kind: 'image-publish',  strategy: 'fallback', tip: '请复制文案后在朋友圈发布' },
    ],
  },
  {
    title: '04 商家团购',
    items: [
      { id: 'meituan-group',  name: '美团团购',     icon: '🥡', kind: 'pure-jump', strategy: 'miniprogram', appid: MEITUAN_APPID, path: '', tip: '请在美团小程序或 App 搜索店铺' },
      { id: 'douyin-group',   name: '抖音团购',     icon: '🎵', kind: 'pure-jump', strategy: 'fallback' },
      { id: 'dianping-group', name: '大众点评团购', icon: '🍽️', kind: 'pure-jump', strategy: 'miniprogram', appid: '', path: '' },
      { id: 'amap-group',     name: '高德团购',     icon: '🗺️', kind: 'pure-jump', strategy: 'miniprogram', appid: '', path: '' },
    ],
  },
  {
    title: '05 关注账号',
    items: [
      { id: 'follow-douyin',   name: '关注抖音',   icon: '🎵', kind: 'pure-jump',    strategy: 'fallback', tip: '请打开抖音 App 搜索并关注本店账号' },
      { id: 'follow-xhs',      name: '关注小红书', icon: '📕', kind: 'pure-jump',    strategy: 'fallback', tip: '请打开小红书 App 搜索并关注本店账号' },
      { id: 'follow-mp',       name: '关注公众号', icon: '📣', kind: 'wechat-action', strategy: 'fallback', tip: '请扫描下方公众号二维码（待补充）' },
      { id: 'follow-kuaishou', name: '关注快手',   icon: '⚡', kind: 'pure-jump',    strategy: 'fallback', tip: '请打开快手 App 搜索并关注本店账号' },
    ],
  },
];
