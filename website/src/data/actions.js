// H5 端动作注册表（与小程序 data/platforms.js 平行；两套构建无法互相 import）
//
// kind:
//   - 'text-scheme'   纯文字 + 直跳：H5 生成文案 → 复制 → 系统浏览器内 deeplink 到商家页
//   - 'image-publish' 带图/视频发布：跳进自家小程序（存图到相册 + 复制 + 引导发布）
//   - 'wechat-action' 微信生态内：跳进自家小程序（加微信 / 关注公众号）
//   - 'pure-jump'     无内容直跳：deeplink 到关注/团购页
//
// scheme.tpl 里的 {v} 由 store 配置的 scheme.key 字段填充；key 对应字段为空 → 自动降级为复制店名。
// ul 为可选的 iOS Universal Link（微信内也可用），优先级高于 scheme。

export const ACTIONS = [
  // ===== Tab1 内容型：点评打卡（纯文字，生成后复制 + 直跳商家页）=====
  {
    id: 'douyin-review', name: '抖音点评', icon: '🎵', tab: 'content', section: '点评打卡',
    kind: 'text-scheme', needsGen: true, needsImage: false, contentType: '评价',
    scheme: { tpl: 'snssdk1128://poi/detail/?id={v}', key: 'dyPoiId' },
  },
  {
    id: 'meituan-review', name: '美团点评', icon: '🥡', tab: 'content', section: '点评打卡',
    kind: 'text-scheme', needsGen: true, needsImage: false, contentType: '评价',
    scheme: { tpl: 'imeituan://www.meituan.com/food/poi/detail?id={v}', key: 'mtPoiId' },
  },
  {
    id: 'dianping-review', name: '大众点评', icon: '🍽️', tab: 'content', section: '点评打卡',
    kind: 'text-scheme', needsGen: true, needsImage: false, contentType: '评价',
    scheme: { tpl: 'dianping://shopinfo?shopuuid={v}', key: 'shopuuid' },
  },
  {
    id: 'amap-review', name: '高德点评', icon: '🗺️', tab: 'content', section: '点评打卡',
    kind: 'text-scheme', needsGen: true, needsImage: false, contentType: '评价',
    scheme: { tpl: 'amapuri://poi/detail?poiid={v}', key: 'amapPoiid' },
  },

  // ===== Tab1 内容型：发笔记种草 =====
  // 发布类由 H5 直接唤起 App（系统浏览器）：生成文案+复制+展示配图（长按可存图）。
  {
    id: 'xhs-publish', name: '发小红书种草', icon: '📕', tab: 'content', section: '发笔记种草',
    kind: 'text-scheme', needsGen: true, needsImage: true, contentType: '笔记',
    scheme: { tpl: 'xhsdiscover://' },
    ul: 'https://oia.xiaohongshu.com/oia',
  },
  {
    id: 'douyin-publish', name: '发抖音', icon: '🎬', tab: 'content', section: '发笔记种草',
    kind: 'text-scheme', needsGen: true, needsImage: true, contentType: '笔记',
    scheme: { tpl: 'snssdk1128://mediapicker?source_type=0&media_type=2&max_duration=60&min_duration=3&max_count=1' },
  },
  {
    id: 'dianping-publish', name: '发大众点评', icon: '✍️', tab: 'content', section: '发笔记种草',
    kind: 'text-scheme', needsGen: true, needsImage: true, contentType: '笔记',
    scheme: { tpl: 'dianping://shopinfo?shopuuid={v}', key: 'shopuuid' },
  },
  {
    id: 'moments', name: '发朋友圈', icon: '🌈', tab: 'content', section: '发笔记种草',
    kind: 'copy-guide', needsGen: true, needsImage: true, contentType: '朋友圈',
    guide: '文案已复制，配图可长按保存，去微信发朋友圈吧',
  },
  // 视频号只能在微信内：跳自家小程序用 openChannelsUserProfile 打开
  {
    id: 'channels-publish', name: '发微信视频号', icon: '📺', tab: 'content', section: '发笔记种草',
    kind: 'wechat-action', needsGen: false, needsImage: false,
    mpPath: 'pages/post/post',
  },

  // ===== Tab2 纯跳转：商家团购 =====
  {
    id: 'meituan-group', name: '美团团购', icon: '🥡', tab: 'jump', section: '商家团购',
    kind: 'pure-jump',
    scheme: { tpl: 'imeituan://www.meituan.com/food/poi/detail?id={v}', key: 'mtPoiId' },
  },
  {
    id: 'douyin-group', name: '抖音团购', icon: '🎵', tab: 'jump', section: '商家团购',
    kind: 'pure-jump',
    scheme: { tpl: 'snssdk1128://poi/detail/?id={v}', key: 'dyPoiId' },
  },
  {
    id: 'dianping-group', name: '大众点评团购', icon: '🍽️', tab: 'jump', section: '商家团购',
    kind: 'pure-jump',
    scheme: { tpl: 'dianping://shopinfo?shopuuid={v}', key: 'shopuuid' },
  },
  {
    id: 'amap-group', name: '高德团购', icon: '🗺️', tab: 'jump', section: '商家团购',
    kind: 'pure-jump',
    scheme: { tpl: 'amapuri://poi/detail?poiid={v}', key: 'amapPoiid' },
  },

  // ===== Tab2 纯跳转：关注账号 =====
  {
    id: 'follow-douyin', name: '关注抖音', icon: '🎵', tab: 'jump', section: '关注账号',
    kind: 'pure-jump',
    scheme: { tpl: 'snssdk1128://user/profile?sec_uid={v}', key: 'dySecUid' },
  },
  {
    id: 'follow-xhs', name: '关注小红书', icon: '📕', tab: 'jump', section: '关注账号',
    kind: 'pure-jump',
    scheme: { tpl: 'xhsdiscover://user/{v}', key: 'xhsUserId' },
  },
  {
    id: 'follow-kuaishou', name: '关注快手', icon: '⚡', tab: 'jump', section: '关注账号',
    kind: 'pure-jump',
    scheme: { tpl: 'kwai://profile/{v}', key: 'kwaiUid' },
  },
  {
    id: 'follow-mp', name: '关注公众号', icon: '📣', tab: 'jump', section: '关注账号',
    kind: 'wechat-action', mpPath: 'pages/addwechat/addwechat',
  },

  // ===== Tab2：加微信 =====
  {
    id: 'add-wechat', name: '加微信', icon: '💬', tab: 'jump', section: '微信沟通',
    kind: 'wechat-action', mpPath: 'pages/addwechat/addwechat',
  },
];

// enabled: 店铺启用的 action id 数组；null/undefined = 全部启用。
export function actionsByTab(tab, enabled) {
  const allow = Array.isArray(enabled) ? new Set(enabled) : null;
  const groups = {};
  for (const a of ACTIONS) {
    if (a.tab !== tab) continue;
    if (allow && !allow.has(a.id)) continue;
    (groups[a.section] = groups[a.section] || []).push(a);
  }
  return Object.entries(groups).map(([section, items]) => ({ section, items }));
}

export function getAction(id) {
  return ACTIONS.find((a) => a.id === id);
}
