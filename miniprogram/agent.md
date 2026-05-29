# Agent.md — 项目开发指南

> 任何 AI agent 或开发者写代码前，**先读这份文档**。读完再动手。

---

## 1. 项目一句话

一个**多商家 SaaS 评价获客中转工具**：顾客碰一碰 NFC / 扫码 → 打开 **H5 中转页（系统浏览器）** → 一键去抖音/美团/大众点评/高德/小红书/快手 写评价、发种草、关注、领团购，或加商家微信。一店一码（URL 带 store token，后端按 token 下发该店配置）。

> ⚠️ **架构已升级（取代本文下方部分旧结论）**：
> - 主入口是 **H5（`website/`，React+Vite）**，不是小程序。系统浏览器里自定义 scheme（`dianping://`、`snssdk1128://` 等）可直跳商家页——**§6 旧的"不要依赖 scheme"结论仅适用于"微信内"，系统浏览器内 scheme 是主链路**。
> - **小程序只负责"非微信不可"的动作**，不生成文案：视频号（`pages/post` → `openChannelsUserProfile`）、加微信 / 关注公众号（`pages/addwechat` → 二维码 / official-account）。其余（点评/团购/关注/发小红书发抖音等）H5 在系统浏览器内用 scheme 直接搞定。
> - 单店 → **多商家**：每店配置由后端（阿里云 FC，`server/`）按 store token 下发。
> - H5 用 **rem/vw**（不用 rpx）；小程序内仍一律 **rpx**。
> - 动作四分类 `kind`：`text-scheme` / `image-publish` / `wechat-action` / `pure-jump`，见 `data/platforms.js`（小程序）与 `website/src/data/actions.js`（H5）。

---

## 2. 必读官方文档（写代码前必查）

主入口：**https://developers.weixin.qq.com/miniprogram/dev/framework/**

本地速查（已抓取，写代码遇到这些 API 优先看 `docs/`，不需要再查官网）：

- [docs/README.md](docs/README.md) — 本地文档索引
- [docs/wechat/code-structure.md](docs/wechat/code-structure.md) — app.json / page 结构 / tabBar 配置
- [docs/wechat/cloud-development.md](docs/wechat/cloud-development.md) — 云开发初始化
- [docs/wechat/cloud-function.md](docs/wechat/cloud-function.md) — 云函数怎么写、怎么调外部 HTTP
- [docs/wechat/wx.request.md](docs/wechat/wx.request.md) — 网络请求（合法域名、超时、并发上限）
- [docs/wechat/wx.setClipboardData.md](docs/wechat/wx.setClipboardData.md) — 剪贴板复制
- [docs/wechat/wx.navigateToMiniProgram.md](docs/wechat/wx.navigateToMiniProgram.md) — 跳转其他小程序
- [docs/deepseek-api.md](docs/deepseek-api.md) — DeepSeek API 速查

**遇到本地没收录的 API**：去 https://developers.weixin.qq.com/miniprogram/dev/api/ 查，并把常用的那篇也补到 `docs/wechat/` 里供下次速查。

---

## 3. 技术栈（已确认，不要改）

| 维度 | 选择 | 理由 |
|---|---|---|
| H5 主入口 | **React + Vite**（`website/`，静态部署 OSS+CDN） | 中转页跑在系统浏览器，能直跳第三方 App scheme |
| 小程序 | 微信小程序原生（WXML / WXSS / JS） | 承接微信生态动作 + 带图发布；不引入 Taro / uni-app |
| H5 后端 | **阿里云 FC**（函数计算 Web 函数，`server/`） | 多商家配置下发 + 文案生成；按量、预留=0，成本优先 |
| 小程序后端 | **微信云开发**（generateReview 云函数） | 小程序内文案生成沿用，API key 不暴露 |
| LLM | **DeepSeek v4-flash** | 国内直连、便宜、中文好 |
| 数据 | 小程序内静态 JSON；多商家配置走 FC + Tablestore | 一店一码，按 token 下发 |
| 店铺范围 | **多商家 SaaS（一店一码）** | URL 带 store token，后端按 token 下发该店配置 |

---

## 4. 开发原则（必须遵守）

> 这是一个简单项目。Overengineering 是这个项目唯一的失败模式。

1. **样式一律用 `rpx`，禁止 hardcode `px`**。要适配不同设备（iPhone SE → iPad、横竖屏）。详见 §12 设备适配。
2. **不为不存在的需求设计抽象**。三个相似的 page 不要拆 base class。
3. **数据直接是 JS/JSON 模块**，不要 ORM、不要 schema validator、不要 state machine。
4. **能 setData 就 setData**，不要引入 redux 类全局状态。
5. **失败兜底要有，但不写"防御性"过度逻辑**。比如 LLM 接口失败 → toast 提示重试；不要写指数退避重试 + 队列 + 熔断。
6. **不要写注释解释 WHAT**，命名清楚就行。只写 WHY 注释（且少写）。
7. **不要新建 README/CHANGELOG/CONTRIBUTING**，除非用户要求。本文档（agent.md）就是唯一的项目文档。
8. **不要装可有可无的 npm 依赖**。云函数里需要 axios？可以，但 lodash 之类一律不要。
9. **不要为「以后扩展」预留参数/字段**。删起来比加起来贵，先不加。

---

## 5. 用户需求（功能拆解）

### 5.1 进入路径

- 顾客碰一碰 NFC / 扫码 → 打开 **H5 中转页（系统浏览器）**，URL 形如 `https://h5.<域名>/?t=<storeToken>`。
- H5 两个 Tab：**写评价·发种草**（内容型）/ **关注·团购·加微信**（纯跳转型）。
- 微信生态动作经 `weixin://dl/business` 跳进小程序：`pages/post`（视频号）、`pages/addwechat`（加微信 / 关注公众号）。
- 小程序无 tabBar；`pages/jump` 为微信内跳转 hub（直接打开小程序时的首页）。`pages/generate` 已停用（生成移到 H5），文件可删。

### 5.2 Tab 1：AI 生成点评

页面元素（从上到下）：

1. **内容类型 tabs**：评价 / 笔记 / 朋友圈（默认"评价"）
2. **选择医生/护士**：单选，默认"默认"，右侧箭头可进二级页（**先做默认，二级页后做**）
3. **选择服务/产品/套餐**：多选，chip 形式（数据见 `data/services.js`）
4. **选择宣传点**：多选，chip 形式（数据见 `data/highlights.js`）
5. **选择字数要求**：单选（随机/短/中/长），默认"随机"
6. **生成按钮** → 调云函数 → 出结果卡片
7. **结果卡片**：展示文案 + 「复制」按钮（`wx.setClipboardData`） + 「重新生成」

### 5.3 Tab 2：第三方平台跳转

5 个分组（每组若干按钮，宫格布局）：

| 分组 | 按钮 |
|---|---|
| 01 点评打卡 | 抖音点评、美团点评、大众点评、高德点评 |
| 02 发笔记 | 发抖音、发小红书种草、发大众点评、发微信视频号 |
| 03 微信沟通 | +加微信、发朋友圈 |
| 04 商家团购 | 美团团购、抖音团购、大众点评团购、高德团购 |
| 05 关注账号 | +关注抖音、+关注微信公众号、+关注快手 |

**店铺信息卡片**置顶：店名、地址（点击调 `wx.openLocation` 打开地图）。

---

## 6. 第三方跳转能力调研（重要，决定 Tab 2 怎么实现）

> 📌 **本节描述的是"微信小程序内"的边界，仍然成立。** 但产品主入口已改为 **H5（系统浏览器）**：在系统浏览器里 `dianping://`、`snssdk1128://`、`imeituan://`、`amapuri://`、`kwai://`、`xhsdiscover://` 等 scheme 可直跳商家页（见 `website/src/data/actions.js`）。下表的"不可行"仅指**微信内**；H5 主链路不受此限。小程序只承接微信生态动作与带图发布（`pages/post`、`pages/addwechat`）。

微信对小程序跳出 App 限制非常严，必须知道边界。已按微信官方文档在线核对：

- 打开 App：`<button open-type="launchApp">`，文档：<https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/launchApp.html>
- button 的 `launchApp` 能力，文档：<https://developers.weixin.qq.com/miniprogram/dev/component/button.html>
- 跳转其他小程序：`wx.navigateToMiniProgram`，文档：<https://developers.weixin.qq.com/miniprogram/dev/api/navigate/wx.navigateToMiniProgram.html>

| 跳转目标 | 可行方案 | 不可行 |
|---|---|---|
| 抖音/美团/大众点评/高德 App 本体 | **不能任意拉起**；只能展示二维码/复制店名或链接，引导用户手动打开 App | ❌ 不存在可直接打开任意第三方 App 的 `wx.openApp` 类 API |
| 从小程序“打开 App” | 仅限 `<button open-type="launchApp">`，且小程序必须是从 App 打开的特定场景（典型为场景值 1069）才有能力；本质是“跳回来源 App” | ❌ 店内扫码进入本小程序后，不能用它去打开抖音/美团/大众点评/高德 |
| 跳到具体「评价页」 | 若目标平台有微信小程序入口，可尝试跳目标小程序的具体 path；否则只能复制店名/展示二维码 | ❌ 不要依赖 `dianping://`、`snssdk1128://` 这类 App scheme，微信内不可作为稳定主链路 |
| 跳其他微信小程序（如美团/大众点评/高德的小程序） | `wx.navigateToMiniProgram` + 目标 appid/path 或 shortLink；必须用户点击触发，且用户会看到确认弹窗 | ❌ 跳不到 App 本体；也不能保证直达“发布评价页”，取决于目标小程序开放的 path |
| 微信公众号 | 关注：用「关注公众号」组件 `<official-account>`（仅 web-view 内可用，且需公众号绑定）；或弹出公众号二维码长按识别 | ❌ 不能在小程序里直接打开公众号文章列表 |
| 微信视频号 | 用 `wx.openChannelsActivity` / `wx.openChannelsLive` / `wx.openChannelsUserProfile` | — |
| 加微信好友 | 展示个人微信二维码图片，引导长按识别 | ❌ 不能直接 add friend |
| 发朋友圈 | 复制文案 + 保存图片到相册（`wx.saveImageToPhotosAlbum`），引导用户手动发 | ❌ 不能直接调起朋友圈编辑器 |
| 跳自己的 H5 | `<web-view>`，但要在小程序后台配置「业务域名」+ 域名 ICP 备案 | ❌ 跳别人家域名 |

### 默认实现策略（按可行性排序）

每个第三方按钮统一走"**降级三级方案**"：
1. **首选**：能跳微信小程序 → `wx.navigateToMiniProgram`（要求拿到目标 appid/path 或 shortLink，并由用户点击触发）
2. **次选**：展示二维码图片（让用户长按识别） + 复制店名/链接到剪贴板
3. **兜底**：弹个 modal 告诉用户「请打开 XX App 搜索『宠派·宠医集爱宠物医院（东浦店）』」并复制店名

`launchApp` 不作为本项目主策略：它只适合“某个 App 先通过微信 OpenSDK 打开本小程序，然后小程序按钮跳回该 App”的闭环；不适合店内扫码后拉起第三方平台 App。

**实现层面**：把每个平台的跳转策略写在 `data/platforms.js` 里，每个平台一个对象 `{ id, name, icon, strategy: 'miniprogram' | 'channels' | 'qrcode' | 'fallback', payload }`，UI 层统一一个 handler 根据 strategy 分发。

---

## 7. 推荐文件结构

```
仓库根/
├── website/                       # ★ H5 中转主入口（React + Vite，部署到 OSS+CDN）
│   └── src/
│       ├── data/actions.js        # H5 动作注册表（kind + schemeTemplate + handoff）
│       ├── lib/{env,deeplink,handoff,clipboard,toast}.js
│       ├── api/{client,mock,sign}.js
│       ├── store/storeContext.jsx
│       ├── pages/{ContentTab,JumpTab}.jsx
│       └── components/{ShopHeader,TabBar,PlatformCard,Chips,FallbackModal}.jsx
├── server/                        # ★ 阿里云 FC 后端（API 契约，Serverless Devs）
│   ├── index.js  s.yaml  package.json
├── .github/workflows/             # ★ CI：deploy-web / deploy-server / deploy-miniapp
└── miniprogram/                   # 微信小程序
    ├── agent.md                   # 本文档
    ├── docs/                      # 本地文档速查
    ├── app.js / app.json / app.wxss
    ├── pages/
    │   ├── jump/                  # 微信内跳转 hub（首页）
    │   ├── post/                  # ★ H5 handoff 落地：视频号 openChannelsUserProfile
    │   ├── addwechat/             # ★ H5 handoff 落地：加微信 / 关注公众号
    │   └── generate/             # （已停用，文件待删）
    ├── data/                      # 静态数据（shop/services/highlights/platforms）
    └── cloudfunctions/generateReview/   # 调 DeepSeek（文案生成）
```

**不要**：components/ 子目录、store/、services/ 抽象层、hooks/ 这种概念。

---

## 8. 失败兜底清单

| 场景 | 处理 |
|---|---|
| DeepSeek 接口超时（>15s） | toast「生成超时，请重试」+ 按钮恢复可点 |
| DeepSeek 返回空内容/异常结构 | toast「生成失败，请重试」 |
| DeepSeek 返回明显违禁/无关内容 | 兜底提示，让用户重新生成（不要自动重试） |
| 用户没选服务/宣传点就点生成 | 按钮置灰；或 toast 提示至少选一个 |
| 网络断开（`wx.onNetworkStatusChange`） | 顶部条提示「网络断开」 |
| `setClipboardData` 失败 | modal 弹窗显示文案，让用户长按复制 |
| 跳第三方小程序失败（用户取消/目标 path 无效/对方下架或不可打开） | toast 提示 + 降级到二维码方案 |
| 云函数冷启动慢 | 第一次 loading 给个 1s+ 转圈，不要让用户以为卡死 |

---

## 9. 外部依赖与配置

### 必须的

- **微信小程序 appid**: `wxf6dfd0621a84a35b`（已在 `project.config.json`）
- **云开发环境 ID**: 待用户在云开发控制台开通后填入 `app.js`
- **DeepSeek API Key**:
  - 在云开发后台 → 云函数 `generateReview` → 配置 → 环境变量里填 `DEEPSEEK_API_KEY`
  - **绝对不要写进 git**
  - 云函数代码用 `process.env.DEEPSEEK_API_KEY` 读取

### 域名白名单

走云函数的话**不需要**配 request 合法域名（云函数访问外网不受限）。这是选云开发的另一个理由。

如果未来不走云函数要直连：要在 mp.weixin.qq.com 后台配 `https://api.deepseek.com` 到 request 合法域名。

### 跳其他小程序

`wx.navigateToMiniProgram` 需要目标 appid/path 或 shortLink，且必须由用户点击触发；微信会在跳转前让用户确认。不要再按旧版“后台白名单”假设做设计，实际约束以微信官方当前文档为准。

---

## 10. DeepSeek 模型选择（2026-04 版本）

> ⚠️ `deepseek-chat` 和 `deepseek-reasoner` **2026-07-24 弃用**，新代码不要用这两个。

- **`deepseek-v4-flash`**：便宜、快，适合本项目（点评生成不需要深度推理）— **默认用这个**
- **`deepseek-v4-pro`**：更强但贵，本项目不需要

具体调用样例和参数见 [docs/deepseek-api.md](docs/deepseek-api.md)。

---

## 11. 还需要用户确认的点（开发到对应步骤再问）

- [ ] 云开发环境是否已开通？环境 ID 是多少？
- [ ] 各第三方平台的微信小程序 appid/path 或 shortLink（美团 / 大众点评 / 高德 / 小红书等，抖音不假设有微信小程序入口），用户是否能提供？拿不到就降级到二维码方案。
- [ ] 加微信用的微信号 / 二维码图片？
- [ ] 微信公众号、视频号、抖音号、快手号、小红书号 的具体账号 ID 或二维码图？
- [ ] 店铺经纬度（用于 `wx.openLocation`）—— 否则只能展示文字地址。
- [ ] LLM prompt 风格：要不要要求带 emoji？带店名？避免哪些词？
- [ ] UI 主色调（默认走微信绿 `#07c160` + 暖色系，宠物医院走亲切风）？

---

## 12. UI 设计原则 + 设备适配

### 12.1 视觉

- 主色：暖色系（橙/粉），宠物医院调性温暖。次色用微信绿。
- 留白多，chip 之间间距 16rpx 起。
- chip 选中态要有明显反馈（背景色 + 边框）。
- 生成结果卡片要醒目，复制按钮要大要明显（用户主流程的终点）。
- 不堆砌信息，所有「次要」信息默认折叠。

### 12.2 设备适配（**强制**）

**所有尺寸单位用 `rpx`，禁止 hardcode `px`**。微信定义 750rpx = 屏幕宽度，自动换算到不同设备（iPhone SE 320pt → 1rpx ≈ 0.43px；iPhone 15 Pro Max 430pt → 1rpx ≈ 0.57px）。写 px 会在小屏被挤、在大屏空荡。

| 用途 | 推荐 |
|---|---|
| 字号 | `rpx`：正文 28rpx，副文案 24rpx，标题 32rpx，大标题 36rpx |
| 间距/padding/margin | `rpx` |
| 圆角 | `rpx`（按钮 12rpx，卡片 16rpx） |
| 边框宽度 | `rpx`（最小 2rpx 即可，不要写 `1px hairline`，不同 DPR 不一致） |
| 容器宽度 | `%` 或 `rpx`，不要写死 px 宽度 |
| 高度铺满 | `100vh` / `100%`，不要写死 750rpx 之类 |
| 安全区（刘海/底部小黑条） | `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` |
| 一行省略 | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` |
| 多行省略 | `-webkit-line-clamp: N; -webkit-box-orient: vertical; display: -webkit-box;` |

### 12.3 横屏 / iPad / 折叠屏

- `app.json` 不开启 `"resizable": true` 时小程序锁定竖屏 → 默认就够，不需要折腾。
- 如果未来要支持横屏：`pages/*/*.json` 里加 `"pageOrientation": "auto"`，并对每个 page 测试。
- iPad 上小程序默认按 phone 等比放大；元素宽度用 `max-width: 750rpx; margin: 0 auto;` 居中可避免过宽难看。

### 12.4 自检清单

提交前 grep 一下：

```bash
grep -rn "px;" --include="*.wxss" .   # 应该 0 命中（除非是 1px 边线，且写好理由）
grep -rn ": *[0-9]\+px" --include="*.js" .  # JS 里 setData 的 inline style 同样不要 px
```
