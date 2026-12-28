# Grok Bot 手机端（iOS / Android）1:1 视觉与交互规格说明书

> 本文档面向 Grok Bot 手机端高保真复刻开发，所有色值、字号、圆角、阴影、毛玻璃公式与动效曲线均优先提取自 xAI 官方可访问页面（390×844 @2x 移动端视口实测采集），并结合官方公开文档与移动端平台规范补全登录后原生客户端的完整界面与手势规格。

---

## 0. 采集范围、证据等级与受阻说明

### 0.1 已成功采集的官方页面与资产

| 页面 / 来源 | URL | 采集方式 | 关键产出 |
| :--- | :--- | :--- | :--- |
| **Grok Bot 产品页** | `https://grok.com/product/bot` | Edge 无头 CDP（390×844 @2x，iOS 18.4 Safari UA） | 首屏/分段整窗截图、官方 iPhone 明暗双态样机截图、298 条实测 CSS 规则、20 条 `@keyframes`、SVG Bot 头像色板 |
| **Grok Bot 下载页** | `https://grok.com/bot/download` | Edge 无头 CDP（390×844 @2x） | 移动端下载入口截图、官方 iOS App Store ID (`id6794501026`)、官方 Google Play 包名 (`ai.x.grok.bot`) |
| **Grok Explore 探索页** | `https://grok.com/explore`（含 `Bots` Tab） | Edge 无头 CDP（390×844 @2x） | 探索流与 `Ready-made Bots` 双列网格截图、横向胶囊 Tab 栏与搜索框样式 |
| **官方公开文档与更新日志** | `grok.com/docs`、`grok.com/guides/bot`、公开应用商店资料 | `search_web` 检索交叉核验 | 手机数据源连接器（Apple Health / Calendar / Reminders / Contacts / Location）、审批动作、Auto-review、跨端同步、Live Activities / Dynamic Island / Watch / Action Button 能力边界 |

### 0.2 关键截图留档（会话目录，整窗无裁剪）

- `mobile_product_bot.png`：产品页移动端首屏（390×844 @2x）
- `mobile_product_bot_s45.png`：Cloud Computer 接管与 `Teach a task` 模块
- `mobile_product_bot_s68.png`：Slack 多 Bot 协作与记忆学习模块
- `mobile_product_bot_y7600.png`：官方 iPhone 样机下半部（审批按钮 + 气泡 + 输入胶囊）
- `mobile_product_bot_y11800.png`：`Approval before it ships` 审批汇总与二次确认卡片
- `mobile_iphone_mockup_top.png`：官方 iPhone 样机（浅色模式，Liquid Glass 顶部胶囊栏）
- `mobile_iphone_mockup_dark.png`：官方 iPhone 样机（深色模式）
- `mobile_bot_download.png`：跨平台下载页（含 iOS 主按钮与平台卡片）
- `mobile_explore.png` / `mobile_explore_bots.png`：探索页与 Ready-made Bots 双列模板市场

### 0.3 受阻与未直接访问项（如实记录）

1. **App Store 网页端 (`https://apps.apple.com/app/id6794501026`)**：在本地环境通过 Edge CDP 跳转未完成加载，且 Node `fetch` 返回 `fetch failed`（疑似网络环境对 `apps.apple.com` 存在访问限制）。已严格遵守规范未尝试绕过，相关功能清单改为基于公开检索摘要补全。
2. **Google Play 网页端 (`https://play.google.com/store/apps/details?id=ai.x.grok.bot`)**：已从官方下载页确认真实包名 `ai.x.grok.bot`，因本地网络策略未直接抓图。
3. **原生客户端登录后页面**（Active Bots 列表、Recent Threads、Phone Connectors 开关、Settings）：属于需要账号登录与真机环境才能进入的闭源原生界面，本文标注为「**原生交互复刻规范**」，视觉 token 100% 沿用实测提取的 `.mobile-phone-screen`、`.ios-glass` 与 `.baby-grok-bot` 设计系统。

---

## 1. 核心视觉系统（Design Tokens — 明暗双主题 1:1）

> **重要发现**：xAI 官方 Grok Bot 并非传统黑客终端风，而是**温润纸白（Warm Alabaster）与柔和炭黑（Soft Charcoal）双主题 + iOS 液态毛玻璃（Liquid Glass）+ 拟人化几何色块 Bot 头像（带倾斜白色双椭圆眼睛）**的极简生产力设计语言。

### 1.1 字体体系（实测提取）

| 角色 | 实测字体 / 建议复刻回退链 | 字号 / 行高 | 字重 | 字距 |
| :--- | :--- | :--- | :--- | :--- |
| **展示大标题 (H1)** | `xVf` (可变字重 200–800) → 复刻建议 `'Inter', -apple-system, 'SF Pro Display', system-ui` | `44px / 44.88px` (1.02) | `525` | `-0.44px` (`-0.01em`) |
| **分区标题 (H2)** | 同上 | `36px / 37.8px` (1.05) 或 `28px / 32.2px` (1.15) | `525` | `-0.01em` |
| **卡片/区块标题 (H3)** | 同上 | `24px / 27.6px` (1.15) | `500` | `-0.12px` (`-0.005em`) |
| **移动端页面标题** | `-apple-system, 'SF Pro Text', 'Inter'` | `17px / 22px` | `600` | `-0.24px` |
| **富卡片标题** | `.baby-grok-bot-rich__title` | `15px / 22px` | `600` | `-0.15px` |
| **聊天气泡 / 输入框正文** | `.baby-grok-bot-composer-field-input` | `14px / 20px` | `400` | `-0.15px` |
| **审批卡片主标题** | `.baby-grok-bot-approval__title` | `14px / 20px` | `500` | `-0.15px` |
| **胶囊按钮 / 次级说明** | `.baby-grok-bot-card-action` / `.baby-grok-bot-approval__detail` | `13px / 18px` | `500` (按钮) / `400` (文本) | `-0.08px` |
| **状态徽标 / 分组小标** | `.baby-grok-bot-card-badge` / `.baby-grok-bot-approval__label` | `12px / 16px`–`19px` | `500` / `400` | `-0.10px` |
| **最小辅助角标** | 权限标签 / `Needs a yes` | `11px`–`11.5px / 16px` | `500` / `400` | `0` |
| **代码 / 终端 / 时间数字** | `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` | `0.92em` / `tabular-nums` | `400` | `0` |

> 图标字体实测：官方使用 `CursorIcons16`（16px 网格线性图标），复刻推荐 `lucide-react`（strokeWidth `1.75`）或 SF Symbols 风格等宽线性图标。

### 1.2 双主题精确色板（实测 CSS 变量）

#### 移动端屏幕核心变量（`.mobile-phone-screen`）

| Token | 浅色模式 (Light) | 深色模式 (Dark) | 用途 |
| :--- | :--- | :--- | :--- |
| `--mobile-phone-bg` | `#F8F8F6` | `#1E1E1E` | 页面主画布底色 |
| `--mobile-phone-text` | `#1F211D` | `#F4F0E8` | 全局正文主色 |
| `--mobile-phone-text-primary` | `rgba(0,0,0,0.82)` (`#000000d1`) | `rgba(255,255,255,0.86)` (`#ffffffdb`) | 标题 / 强强调文字 |
| `--mobile-phone-text-soft` | `rgba(0,0,0,0.70)` (`#000000b3`) | `rgba(255,255,255,0.70)` (`#ffffffb3`) | 次级正文 |
| `--mobile-phone-muted` | `rgba(0,0,0,0.38)` (`#00000061`) | `rgba(255,255,255,0.42)` (`#ffffff6b`) | 时间戳 / 弱辅助信息 |
| `--mobile-phone-section-label` | `rgba(0,0,0,0.48)` (`#0000007a`) | `rgba(255,255,255,0.48)` (`#ffffff7a`) | 列表分组标题 |
| `--mobile-phone-placeholder` | `rgba(0,0,0,0.30)` (`#0000004d`) | `rgba(255,255,255,0.34)` (`#ffffff57`) | 输入框占位符 |
| `--mobile-phone-row-border` | `rgba(0,0,0,0.035)` (`#00000009`) | `rgba(255,255,255,0.055)` (`#ffffff0e`) | 列表极细分割线 |
| `--mobile-phone-control-bg` | `rgba(0,0,0,0.04)` (`#0000000a`) | `rgba(255,255,255,0.08)` (`#ffffff14`) | 次级控件/图标底色 |
| `--mobile-phone-control-text` | `rgba(0,0,0,0.58)` (`#00000094`) | `rgba(255,255,255,0.68)` (`#ffffffad`) | 控件图标与文本 |
| `--mobile-phone-primary-bg` | `rgba(255,255,255,0.92)` (`#ffffffeb`) | `rgba(255,255,255,0.06)` (`#ffffff0f`) | 卡片/列表主表面 |
| `--mobile-phone-bubble-bg` | `rgba(242,242,240,0.90)` (`#f2f2f0e6`) | `rgba(255,255,255,0.075)` (`#ffffff13`) | Bot 消息气泡底色 |
| `--mobile-phone-bubble-border` | `rgba(0,0,0,0.035)` (`#00000009`) | `rgba(255,255,255,0.06)` (`#ffffff0f`) | 气泡极细描边 |
| `--mobile-phone-dot` | `rgba(0,0,0,0.20)` (`#0003`) | `rgba(255,255,255,0.20)` (`#fff3`) | 空闲/默认圆点 |
| `--mobile-phone-dot-active` | `#278DCC` | `#5EB8ED` | 活跃/运行中圆点 |
| `--mobile-phone-working-outer` | `#65AFE0` | `#83C8F0` | 运行中脉冲外环 |
| `--mobile-phone-link` | `#2B7FA3` | `#7FBEDE` | 正文链接 |
| `--mobile-phone-green` | `#16896A` | `#5CC29A` | 成功 / 已完成 |
| `--mobile-phone-red` | `#C73D59` | `#E16C85` | 拒绝 / 报错 / 危险 |
| `--mobile-phone-blue` | `#5C9FC5` | `#79B7D8` | 信息 / 同步态 |

#### 聊天气泡与富卡片系统（`.baby-grok-bot` — 浅色实测 & `data-theme="cursor-dark"` 实测）

| Token | 浅色模式 (Light) | 深色模式 (Dark) | 用途 |
| :--- | :--- | :--- | :--- |
| `--grok-bot-bg-chrome` | `#F8F8F6` | `#141414` | 顶栏/底栏基底 |
| `--grok-bot-bg-editor` | `#FDFDFC` | `#1C1C1C` | 对话主体画布 |
| `--grok-bot-bg-elevated` | `#FFFFFF` | `#262626` | 浮层 / Sheet / 按钮面 |
| `--grok-bot-bubble-user` | `#111110` | `#ECECE8` | 用户发出气泡底色（高反差黑白翻转） |
| `--grok-bot-bubble-user-ink` | `#FFFFFF` | `#141414` | 用户气泡文字色 |
| `--grok-bot-bubble-agent` | `#F2F2F0` | `rgba(255,255,255,0.06)` | Bot 回复气泡底色 |
| `--grok-bot-fill-emphasis` | `#111110` | `#F0F0F0` | 主操作按钮（`Send email` / `Approve`） |
| `--grok-bot-border-default` | `#E9E9E7` / `rgba(0,0,0,0.10)` | `rgba(255,255,255,0.12)` | 默认边框与分割线 |
| `--grok-bot-text-primary` | `#0A0A0A` | `#F2F2F2` | 主文字 |
| `--grok-bot-text-secondary` | `rgba(10,10,10,0.60)` | `rgba(255,255,255,0.58)` | 次文字 |
| `--grok-bot-text-tertiary` | `rgba(10,10,10,0.42)` | `rgba(255,255,255,0.36)` | 弱文字 |
| `--grok-bot-text-accent` | `#2B6DE8` | `#64B5FF` / `#3B93F5` | `@Mention` 与强调蓝 |
| `--grok-bot-text-success` | `#00C972` / `#16896A` | `#4CC79B` | 成功徽标 |
| `--grok-bot-text-warning` | `#F19D38` | `#E8A33D` | `You're in control` / 等待审批 |
| `--grok-bot-text-danger` | `#EA4045` | `#FF6B5E` | 失败 / 危险动作 |
| 未读蓝点 | `#1F6FEB` (`10×10px`, `2px` 描边隔离) | `#1F6FEB` | Roster / Thread 未读指示 |

### 1.3 官方 Bot 几何头像色板（实测 SVG Fill）

每位 Bot 使用**独特的有机几何外形（圆/倾角方圆/云朵/四角星/水滴/鹅卵石）+ 一对白色倾斜椭圆眼睛**：
- Teal（`Launch Bot` / `Sales Outbound` 演示）：`#54B9A6`（高亮变体 `#1CC3B0` / `#32AE88`）
- Violet / Purple：`#885CF5`（高亮 `#A97EFE`）
- Pink Cloud：`#EB4699`（高亮 `#FF5EB1`）
- Blue Star：`#3C82F6`（高亮 `#2A92FE`）
- Green Blob：`#5BC67A`
- Orange Pebble：`#ED712E`（高亮 `#FF781C`）
- Brown Circle：`#97683D`
- Coral Red（`Bug Reproduction`）：`#FF3E51` / `#EA4045`

### 1.4 圆角、阴影与液态毛玻璃（`.ios-glass` 实测）

- **圆角阶梯**：
  - 手机外框 / 大功能模块卡：`28px`
  - 富卡片（`.baby-grok-bot-rich`） / 视频容器：`24px`（折叠态 `18px`）
  - 接管弹窗壳（`.baby-grok-bot-screen-shell`）：`22px`
  - 商品横向滑卡：`20px`
  - 审批卡片 / 聊天气泡 / 选择卡：`16px`
  - 列表行 / 搜索框 / 内嵌表单面板：`10px`–`12px`
  - 徽标 / 头像 / 按钮 / 顶底胶囊：`9999px`（Full Pill）
- **液态毛玻璃（`.ios-glass` — 顶部导航胶囊 / 返回钮 / 云电脑钮 / 底部输入胶囊）**：
  - **Light**：
    ```css
    background: linear-gradient(135deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.20) 52%, rgba(255,255,255,0.10) 100%);
    border: 1px solid rgba(255,255,255,0.42);
    backdrop-filter: blur(28px) saturate(150%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -1px 1px rgba(255,255,255,0.12),
                0 6px 16px rgba(31,67,91,0.12), 0 1px 1px rgba(0,0,0,0.06);
    ```
    *顶部高光伪元素 `::before`：`height: 34%; inset: 0 9% auto; opacity: 0.58; background: radial-gradient(at 50% 0, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.20) 48%, transparent 76%);`*
  - **Dark**：
    ```css
    background: linear-gradient(135deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.067) 48%, rgba(255,255,255,0.035) 100%);
    border-color: rgba(255,255,255,0.11);
    backdrop-filter: blur(28px) saturate(150%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.13), inset 0 -1px 1px rgba(0,0,0,0.12),
                0 5px 14px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.12);
    ```
    *顶部高光伪元素 `::before`：`opacity: 0.5; radial-gradient(rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.07) 52%, transparent 76%)`*
- **卡片阴影**：
  - 审批卡片：`0 0 0 0.5px rgba(28,28,28,0.12), 0 2px 8px rgba(28,28,28,0.035)`（深色：`0 0 0 0.5px rgba(255,255,255,0.10), 0 2px 8px rgba(0,0,0,0.30)`）
  - 外壳容器：`0 2px 6px rgba(72,48,12,0.03), 0 8px 12px rgba(72,48,12,0.03)`
  - 弹出菜单 / `@Mention` 浮层：`0 1px 2px rgba(0,0,0,0.06), 0 14px 36px -10px rgba(0,0,0,0.28)`

---

## 2. 移动端视口与布局骨架（390×844 基准）

### 2.1 Safe Area 与系统栏尺寸

```text
┌────────────────────────────────────┐  y = 0
│  Status Bar + Dynamic Island       │  54px (iPhone 14/15/16 Pro 基准; Android 36–40px)
│  safe-area-inset-top: 47–59px      │
├────────────────────────────────────┤
│  Floating Liquid Glass Header      │  56px (左右边距 16px, 垂直居中)
│  [ < ]  ( [Blob] Sales Outbo… ) [🖥]│  圆按钮 36×36px / 中间胶囊高 36px
├────────────────────────────────────┤
│                                    │
│  Main Scrollable Canvas            │  flex: 1, min-height: 0
│  水平内边距: 16px (卡片内 14–16px)  │  底部渐变遮罩防硬切 (.composer-fade)
│  overscroll-behavior: contain      │
│                                    │
├────────────────────────────────────┤
│  Composer / Bottom Tab Area        │  对话页: 底部悬浮输入胶囊 46px + 12px gap
│  Tab Bar (顶层页): 56px + Home条   │  Home Indicator: 134×5px, 距底 8px
│  safe-area-inset-bottom: 34px      │
└────────────────────────────────────┘  y = 844
```

### 2.2 顶层导航栏（Bottom Tab Bar — 顶层视图专属）

> 注：进入**单 Bot 对话详情页**时，Bottom Tab Bar 平滑退场，让位给悬浮输入胶囊 Composer；返回顶层页时恢复。

- **高度**：`56px` 内容区 + `env(safe-area-inset-bottom)`（iOS `34px`，Android Gesture `20px`）
- **材质**：悬浮玻璃条或贴底毛玻璃条（`blur(28px) saturate(150%)` + `0.5px` 顶描边）
- **建议 4 Tab 结构**（对应任务要求的全部核心视图）：
  1. **Bots**（`Active Bots` 列表页）— 图标：圆润 Bot 轮廓/四宫格；角标：有未读/待审批 Bot 时显示 `#1F6FEB` / `#F19D38` 圆点
  2. **Threads**（`Recent Threads` 同步会话流页）— 图标：消息气泡叠层；角标：未读会话计数
  3. **Activity**（`Notifications / System Status` 通知与系统状态）— 图标：铃铛；角标：待审批任务数（Amber 数字胶囊）
  4. **Settings**（`Settings & Phone Connectors` 设置页）— 图标：滑块/齿轮（或在顶部头像触发，Tab 保持 4 项最清爽，点击热区 ≥ `44×44px`）
- **图标规格**：`22px × 22px`，激活态实心填充 `#0A0A0A`（深色 `#F2F2F2`），未激活态描边 `rgba(10,10,10,0.45)`（深色 `rgba(255,255,255,0.45)`），标签 `10px / 12px / 500`。

---

## 3. 核心页面规格与切换架构

### 3.1 `Active Bots` 列表页（AI 团队成员花名册）

- **顶部栏**：左侧品牌标题 `Bots`（`28px/525`）+ 云电脑全局状态小胶囊（绿点 `Cloud online` / 蓝环 `2 working`）；右侧圆形新建/探索按钮（`36×36px`，跳 Marketplace `Ready-made Bots`）+ 头像入口。
- **搜索框**：`height: 32–36px`，`border-radius: 10px`（列表内）或全圆胶囊（Explore 实测为 `bg: #EDEDEB`，带放大镜图标 `Search by creator or bot name`）。
- **Pinned Bots 宫格区**（桌面端 `.baby-grok-bot-pinned-grid` 同步迁移）：
  - 网格：`grid-template-columns: repeat(3, 1fr)` 或 `repeat(auto-fit, minmax(80px, 1fr))`，间距 `12px 4px`。
  - 单个 Tile：`padding: 6px 8px 4px`，`border-radius: 12px`，`48×48px` 几何 Blob 头像 + 右上角 `10×10px` 未读蓝点/橙色审批点 + 底部 `12px` Bot 名称（单行截断）。
  - 下方以 `0.5px` `--grok-bot-sidebar-separator` 分隔。
- **Sections 分组列表**（与桌面端双向实时同步）：
  - 分组标题：`12px / 500`，色值 `--mobile-phone-section-label`，支持点击折叠（`grid-template-rows` 过渡）。
  - Bot 行高：`64px`，`padding: 8px 12px`，`border-radius: 10px`；左侧 `40×40px` Blob 头像（工作中外环脉冲 `#65AFE0`/`#83C8F0`）+ 中间主标题（`15px/500`）+ 最新一行摘要（`13px` 单行截断，若待审批则前缀橙色 `Needs OK ·`）+ 右侧时间（`12px` `tabular-nums`）与状态圆点。
  - **左滑手势**：左滑露出一组快捷胶囊动作：`Pin / Unpin`、`Move to`（分组）、`Mute`（关闭推送通知）。
  - **长按菜单**：弹出上下文浮层（查看 Routine、打开云电脑、新建会话、静音、移至分组）。

### 3.2 `Recent Threads` 同步会话流页

- **顶部筛选胶囊条**（复用 Explore 页实测横向滚动胶囊样式）：`All`、`Needs Approval`、`Running`、`Unread`、`Group`（支持多人+多 Bot 协作线程）。
- **会话卡片/行结构**：
  - 支持**多 Bot 叠放头像**（最多 2 个微重叠，显示谁在协作交接，如 `Invoice Bot` + `AP Bot`）。
  - 状态标签：`Running`（蓝底柔色 + 旋转 spinner）、`Needs your OK`（橙底柔色 `#F19D38/14%`）、`Completed`（绿底柔色 `#00C972/14%`）、`Paused`（灰底弱色）。
  - 底部副行显示来源端标识（如 `Synced · macOS` / `From Slack` / `Routine · 09:00`）。
- **下拉刷新**：弹性拉伸触发同步校验，顶部呈现极细旋转指示器。

### 3.3 单 Bot 对话详情页（核心高频页，对标实测 iPhone 样机）

- **顶部悬浮导航栏**（100% 还原 `mobile_iphone_mockup_top.png` / `_dark.png`）：
  - 左侧：`<` 返回圆形毛玻璃按钮（`36×36px`，支持左边缘全屏右滑返回）。
  - 中间：悬浮毛玻璃胶囊，内含 `24×24px` Bot 几何头像 + 名称（超长省略，如 `Sales Outbo…`）；点击可展开 Bot 详情/记忆/静音 Bottom Sheet。
  - 右侧：显示器图标 `Monitor` 圆形毛玻璃按钮（`36×36px`）；若该 Bot 正在操作云电脑，按钮右上角附带呼吸蓝点；点击立即拉起 **Cloud Computer 实时预览 Bottom Sheet**。
- **消息流排版**：
  - 居中时间分割线：`12px`，`--mobile-phone-muted`（如 `Friday 7:48 AM`、`星期五 14:28`）。
  - **Bot 气泡**：左对齐，最大宽度 `84%`，`border-radius: 16px`，`padding: 10px 14px`，底色 `--grok-bot-bubble-agent`，`14px/20px/400`。支持 `@Mention` 高亮标签（蓝底柔色圆角 `5px`，含对方小头像）、行内代码、Markdown 勾选清单（`✓ Product page → updated to 40 hours`）。
  - **用户气泡**：右对齐，最大宽度 `80%`，`border-radius: 16px`，`padding: 10px 14px`，浅色 `#111110` 白字 / 深色 `#ECECE8` 黑字。
  - **Emoji 反应角标（`.baby-grok-bot-reactions`）**：锚定于气泡底边外侧 `calc(100% - 6px)`，左侧 `10px`（Bot）/ 右侧 `10px`（User），圆形 `20×20px`，弹簧弹入！
  - **系统事件胶囊（`.baby-grok-bot-system-pill`）**：居中轻量提示（如 `Created routine · Overnight outbound batch`、`Saved to memory`），无大面积横幅。
  - **思考/流式占位（`.baby-grok-bot-pending`）**：三个 `6×6px` 圆点呼吸动画 + `Thinking`（`13px` 弱色）。
- **底部渐变遮罩（`.baby-grok-bot-composer-fade`）**：
  - 位于 Composer 上方，从 `bg-elevated 92%` 平滑过渡至 `transparent`，避免聊天文字硬切。

### 3.4 `Notifications / System Status` 通知中心

- **顶部状态摘要条**（克制紧凑单行，非大横幅）：展示当前账户唯一 **Cloud Computer MicroVM** 状态（在线/休眠/更新中 + 当前并行运行 Bot 数 + 最近同步时间）。
- **分组时间流**：
  1. **Pending Approvals（置顶）**：所有等待人工确认的高风险动作（含 **30 分钟过期倒计时进度微条**，防无人值守误执行），卡片内可直接点击 `Approve` / `Deny` 或点击整卡跳转至对应 Bot 对话上下文。
  2. **System & Sync Events**：Routine 执行完成、连接器 OAuth 过期提醒（需桌面端完成 SSO 的条目显示单行 `Finish on desktop` 提示）、离线重连结果。
- **单 Bot 通知开关**：点击右上角静音图标或条目左滑即可独立管理该 Bot 的推送提醒。

### 3.5 `Settings & Phone Connectors` 设置页

按 iOS Grouped Inset List 风格组织（圆角组卡 `16px`，行高 `52px`，行间 `0.5px` 分割线）：
1. **账号与云端**：当前账号（Apple / Google / X 快捷续接状态）、跨端同步设备列表（macOS / Windows / Linux / iOS / Android）、Cloud Computer 状态（只读说明：重置/升级虚拟机需在桌面端完成）。
2. **Appearance（外观）**：`Follow System` / `Light` / `Dark` 三段式选择器（即时切换 CSS 变量与 `.ios-glass` 材质）。
3. **Bot 策略与安全**：
   - **Auto-review** 总开关（默认开启，二次模型自动审查 shell/外发/花销/Routine 变更）
   - **Custom rules** 自定义审批规则列表（`Always allow` / `Always ask` / `Never`）
   - 推送通知总开关与审批提醒声音
4. **Phone Connectors（手机数据源连接器，详见 4.3）**
5. **系统集成（iOS/Android）**：Siri & Shortcuts 快捷指令（`List Bots` / `Send Message` / `Start Dictation` / `Start Voice Chat`）、Action Button 映射、锁屏/桌面小组件说明、Apple Watch 配套状态。

---

## 4. 移动端专属高光组件与交互

### 4.1 Approval Cards（移动端审批卡片 — 1:1 核心组件）

基于实测 `mobile_product_bot_y7600.png`、`mobile_product_bot_y11800.png` 及 `.baby-grok-bot-approval` CSS 规则：

- **容器规范**：`border-radius: 16px`，`padding: 12px 14px 14px`，底色 `#FFFFFF`（深色 `#262626`），阴影 `0 0 0 0.5px var(--grok-bot-rich-ring), 0 2px 8px var(--grok-bot-rich-shadow)`。
- **卡片内部层级**：
  1. **状态眉标**：`12px/16px` 弱色（`Needs your OK` 或 `Sales Outbound asks`），右侧可选轻量类别徽标（`Send` / `Spend` / `Publish` / `Delete`）及过期倒计时微字（如 `28m left`）。
  2. **动作主标题**：`14px/20px/500`（如 `Retail shelf cards · v3`、`Launch email · “Meet Pendel Arc”`、`Send the top 10 emails?`）。
  3. **详情预览面板（`.baby-grok-bot-message-panel`）**：内嵌 `border-radius: 10px`、`0.5px` 描边卡片；如邮件审批包含 `From / To / Subject` 字段行（`dt` 弱色、`dd` 单行截断）+ 正文预览，默认折叠超长内容，点击 **查看详情** 展开或拉起半屏 Sheet。
  4. **操作按钮行**（`margin-top: 12px; gap: 8px; flex-wrap: wrap`）：
     - **主按钮（Primary）**：`Send it` / `Schedule it` / `Approve` — Full Pill（`999px`），`padding: 6px 14px`，最小触控高度建议扩展至 `36px`（移动端可点击热区 `44px`），浅色 `#111110` 白字 / 深色 `#F0F0F0` 黑字。
     - **次按钮（Secondary）**：`Review first` / `Edit first` / `Discard` / `Deny` — Full Pill，`bg: #FCFCFC`（深色 `#262626`），`1px solid rgba(0,0,0,0.10)`（深色 `rgba(255,255,255,0.12)`）。
     - **展开选项（针对权限/规则级审批）**：长按主按钮或点击更多 `…` 弹出四态菜单：**Allow once**（仅本次）/ **Always allow**（写入规则）/ **Deny once**（仅拒绝本次）/ **Never**（永久禁止）。
- **状态流转机**：
  - `pending`（待审批，高亮 + 呼吸微点） → 点击触发触觉反馈（`Haptic Light`）并进入 `submitting`（按钮文案转淡、出现旋转 spinner、禁用重复点击） → 成功后平滑收敛为 `approved` / `denied` / `expired` **已处理态**：
    - 按钮行收起（`grid-template-rows: 1fr → 0fr`，`0.38s`），标题与副标题褪为 `--grok-bot-rich-ink-3`（`data-settled`）。
    - 左侧出现带弹跳入场动效（`baby-grok-bot-rich-pop`）的绿勾 `Approved · 14:29` 或灰/红标识 `Discarded` / `Expired (30m)`。
    - 同步向对话流追加后续执行回执（如 `top 10 sending. rest stay queued.`）。

### 4.2 Cloud Computer 移动端实时预览

结合官方产品页 `Every Bot has its own computer`（`mobile_product_bot_s45.png`）与移动端只读/接管边界：

1. **迷你状态胶囊（内嵌于顶栏或对话顶部浮条）**：
   - 仅当当前 Bot 活跃执行时浮现：左侧迷你终端/浏览器缩略点 + 状态短语（`Working · acme.zendesk.com` 或橙色 `You're in control`）+ 右侧展开箭头。
   - **色值**：执行中 `#278DCC` / `#5EB8ED`（`14%` 透明底）；需人工接管（如登录/2FA）时 `#F19D38` / `#E8A33D`（`13%` 透明底）。
2. **底部上滑 Bottom Sheet（三段式高度吸附点）**：
   - **Detent 1 (Collapsed / Mini)**：收起，仅保留顶栏右上角 `Monitor` 图标呼吸蓝点。
   - **Detent 2 (Half — `52vh`)**：顶部拖拽把手（`36×5px`，`999px`）+ 分段切换 Tab（`Browser` / `Terminal` / `Steps` / `Files`）+ `16:10` 云端实时画面预览 + 下方实时步骤日志。
   - **Detent 3 (Expanded — `92vh`)**：近全屏检视模式，支持双指捏合缩放画面、切换只读观察 / **Take Control 接管模式**（顶部出现橙色 `32px` 横幅：`You're in control` + 右侧黑色胶囊 `Done` 按钮，1:1 复刻 `.baby-grok-bot-screen-banner`）。
   - **移动端边界提示**：底注一行弱色文字说明「重置或升级云电脑需在桌面端完成」，不做弹窗打扰。

### 4.3 Phone Connectors（手机数据源连接开关）

基于官方公开文档的真实权限边界，卡片列表展示在 `Settings > Connect apps > iPhone / Android`：

| 数据源 | 平台支持 | 权限模型 | 交互说明与状态标签 |
| :--- | :--- | :--- | :--- |
| **Apple Health / Health Connect** | iPhone / Android | **只读 (Read-only)** | 步数、睡眠、锻炼、心率；切换开关触发系统权限弹窗 |
| **Calendar（日历）** | iOS / Android | **读/写 (Read & Write)** | 查询空闲时间、创建/修改/删除日程（默认写入默认日历，不改重复事件） |
| **Reminders（提醒事项）** | iPhone 专属 | **读/写 (Read & Write)** | 查看清单、勾选完成、排序、新增提醒 |
| **Contacts（通讯录）** | iOS / Android | **只读 (Read-only)** | 按姓名查电话/邮箱/地址/生日（仅限系统授权的联系人） |
| **Location（位置）** | iOS / Android | **仅坐标 (Coordinates)** | 仅向 Bot 提供当前经纬度坐标（不直接暴露文本地址），依赖系统定位开关 |

- **权限卡片 UI**：圆角 `14px`，左侧 `32×32px` 图标方圆块 + 名称（`15px/500`）+ 单行极简标签（`Read-only` / `Read & Write` / `Private chat only`）+ 右侧原生质感 Toggle 开关（宽度 `51px`、高度 `31px`，开启态绿 `#16896A` / `#4CC79B` 或黑 `#111110` 翻转，滑块带轻微拉伸与弹簧回弹）。
- **OAuth / SSO 限制态**：需要桌面端完成复杂回调的第三方服务（如部分企业 Gmail/Salesforce/Slack），开关位置显示 `Connect on desktop` 弱色胶囊按钮（仅单行提示，不用 `Alert` 大横幅）。
- **隐私范围说明**：底部一行安静次级文字：`仅在私人 Bot 对话及 App 前台活跃时可用，群聊与团队 Bot 不可访问。`

### 4.4 移动端输入胶囊（Composer — 1:1 复刻官方样机）

100% 对齐 `mobile_iphone_mockup_top.png` 与 `.baby-grok-bot-composer` 实测样式：

- **整体结构**：水平 flex 排列，`gap: 8px`，左右边距 `12px`–`16px`，底部悬浮于安全区之上。
  - **左侧独立圆形 `+` 按钮**：`44×44px`（样机视觉 `40–44px`），`.ios-glass` 液态毛玻璃圆球。点击上滑附件 Action Sheet：**拍照 / 相册 / 文件 / 分享剪贴板 / 快捷引用 `@Bot` 或 Routine**。
  - **右侧主输入胶囊**：`flex: 1`，`min-height: 44–46px`，`max-height: 120px`（多行自动撑高），`border-radius: 23px`（单行全圆胶囊），`.ios-glass` 表面，`1px solid rgba(0,0,0,0.10)`（深色 `rgba(255,255,255,0.11)`），内边距 `0 6px 0 16px`。
    - 占位符：`Message {Bot Name} ...`（`14px`，`--mobile-phone-placeholder`）。
    - **输入 `@` 时**：胶囊正上方 `calc(100% + 10px)` 弹出 `.baby-grok-bot-mention-popover`（圆角 `10px`，列出可协作的 Bot 与联系人，高亮行 `bg: var(--grok-bot-bg-active)`）。
    - **右侧按钮位（Mic ↔ Send 无缝变形）**：
      - 输入为空时：显示 **麦克风图标 Mic**，点击切换实时语音波形录态（`@keyframes waveform` 竖条跳动 + Live Activity 同步）。
      - 有文本/附件时：图标平滑缩小切换为 **上箭头发送圆钮**（浅色 `#111110` 白箭头 / 深色 `#F0F0F0` 黑箭头，`28–32px` 圆形）。
- **快捷指令芯片（可选横滑栏）**：当键盘抬起且输入框为空（或处于新建任务态）时，在胶囊上方出现轻薄横滑 Chip（`Summarize inbox`、`Run routine`、`Check calendar`、`Show screen`），高度 `30px`、`999px` 圆角、毛玻璃底。
- **键盘抬起适配**：监听 `visualViewport` / `interactive-widget=resizes-content`，Composer 平滑跟随键盘上沿（`8–10px` 间距），消息流自动滚动贴底，下拉消息流可交互式收起键盘（`scroll-dismiss`）。

### 4.5 跨端连续性体验

- **实时同步状态**：桌面端固定（Pinned）、自定义分组（Sections）、未读状态与 Cloud Computer 会话实时双向同步；弱网/切换后台回前台时，顶栏 Bot 胶囊下沿或状态栏下方出现极简 `1px` 细条与 `Syncing…` 轻提示，完成后 `0.28s` 淡出。
- **推送通知横幅点击直达**：APNs / FCM 推送包含 `botId` + `threadId` + `approvalId`；用户点击锁屏/横幅通知直接冷/热启动进入**对应 Bot 对话详情页**并自动平滑定位、轻脉冲高亮该条 **Approval Card**（亦支持 iOS 通知长按快捷动作 `Approve` / `Deny`）。
- **iOS 生态连续性（可选增强）**：支持 **Live Activities / Dynamic Island** 实时显示运行中的 Bot 步骤或语音对话状态（可直接取消/打开）；支持 **Apple Watch** 语音指派与 Digital Crown 切换 Bot。
- **离线 / 重连提示**：断网时在顶栏下方展示极克制的单行中性胶囊条（`Offline · queued`），恢复网络后自动重连并展示绿勾 `Synced` 轻提示 1.5s 后收起；仅当鉴权失效或云电脑长时间无响应时才使用警告色重试条。

---

## 5. 动效、物理弹簧与手势参数（含实测 CSS 曲线）

### 5.1 实测官方动效参数表（直接提取自 `grok.com/product/bot`）

| 交互 / 动效 | 时长 | Easing / Spring 参数 | 视觉细节与 Keyframes |
| :--- | :--- | :--- | :--- |
| **Reaction / Notch 弹入** | `0.50s` (延迟 `0.14s`) | 实测 `linear(...)` 41 点弹簧采样曲线（**峰值 `1.078` @ `37.5%`**，约等效 `stiffness: 320, damping: 18, mass: 1`） | `scale(0) → 1.078 → 0.994 → 1.0` + 透明度 `0.14s ease-out` |
| **新消息进入 (`entry-enter`)** | `0.36s`（新鲜 `0.42s`） | `cubic-bezier(0.22, 1, 0.36, 1)` | 卡片/消息温和上浮淡入 |
| **Feature 气泡弹出** | `0.42s` | `cubic-bezier(0.2, 0.9, 0.3, 1.15)` | `translateY(8px) scale(0.97) → (0, 1)` |
| **Bot 回复落地 (`message-land`)** | `0.36s` | `cubic-bezier(0.2, 0, 0, 1)` | `transform-origin: 0 100%`, `scale(0.97) → 1` |
| **列表行入场 (`row-enter`)** | `0.45s` | `cubic-bezier(0.22, 1, 0.36, 1)` | Active Bots 新建行滑入 |
| **富卡片/审批折叠** | `0.38s`（展开透明度延迟 `0.12s`） | `grid-template-rows 0.38s cubic-bezier(0.2, 0, 0, 1)` | 高度顺滑展开/收敛，无布局抖动 |
| **确认对勾 (`rich-pop`)** | `0.30s` | `cubic-bezier(0.22, 1, 0.36, 1)` | `opacity: 0; scale(0.6) → 1` |
| **发送中 Composer 反馈** | `0.16s–0.24s` | `cubic-bezier(0.23, 1, 0.32, 1)` | 输入文字上移 `translateY(-12px)` 淡出；发送钮 `scale(0.88)` |
| **Mic ↔ Send 图标切换** | `0.18s–0.22s` | `cubic-bezier(0.22, 1, 0.36, 1)` | 叠层网格切换 `scale(0.6)` + `opacity` |
| **主按钮按压缩放** | `0.16s` | `cubic-bezier(0.2, 0, 0, 1)` | `transform: scale(0.96)`（实测 `[data-demo-pressed]`） |
| **Bot 行 / Pinned 磁贴按压** | `0.16s` | `cubic-bezier(0.2, 0, 0, 1)` | `transform: scale(0.97)` |
| **选项卡片按压** | `0.16s` | `cubic-bezier(0.2, 0, 0, 1)` | `transform: scale(0.99)` |
| **Thinking 三点呼吸** | `1.30s` 循环 | `ease-in-out` | `6px` 圆点透明度 `0.25 → 0.70 → 0.25`（交错延迟 `0.15s`） |
| **骨架屏流光 (`shimmer`)** | `1.4s` 循环 | `linear` | `background-position: 200% 0 → -200% 0` |
| **语音波形 (`waveform`)** | `0.9s` 循环 | `ease-in-out` | 条高 `40% ↔ 100%` |
| **任务 Spinner** | `2.4s` 循环 | `linear` | `360deg` 匀速旋转 |

### 5.2 移动端物理手势参数建议（Framer Motion / React Native Reanimated 对齐）

| 手势场景 | 弹簧参数 (`stiffness / damping / mass`) | 交互阈值与阻尼 |
| :--- | :--- | :--- |
| **Cloud Computer Bottom Sheet 弹出/吸附** | `stiffness: 340, damping: 32, mass: 0.9` | 上下拖动越过 `30%` 距离或速度 `> 600px/s` 吸附下一 detent；顶部越界阻尼系数 `0.25` |
| **左缘右滑返回 / 侧滑抽屉** | `stiffness: 380, damping: 34, mass: 1` | 触发热区左缘 `24px`，背页联动视差偏移 `-28%` + `rgba(0,0,0,0.18)` 遮罩渐变 |
| **Bottom Tab 切换** | 指示器 `stiffness: 420, damping: 30`；视图 `0.18s ease-out` 淡入微移 `6px` | 禁止重型整页左右大滑，保持 iOS 原生克制感 |
| **列表行左滑快捷动作** | `stiffness: 360, damping: 30` | 滑动超 `72px` 吸附展开；超过 `65%` 屏宽可快速触发置顶 |
| **无障碍降级** | `prefers-reduced-motion: reduce` | 关闭弹簧过冲与循环呼吸，统一降级为 `0.12s` 纯透明度过渡 |

---

## 6. 复刻验收清单（供研发对齐）

- [ ] **视口与安全区**：390×844 下无横向溢出（`scrollWidth === 390`），顶部状态栏/刘海与底部 Home Indicator 安全区正确留白。
- [ ] **双主题 1:1 切换**：浅色画布 `#F8F8F6`、深色画布 `#1E1E1E`，用户气泡黑白反转（浅 `#111110`/白字 ↔ 深 `#ECECE8`/黑字），`.ios-glass` 顶部径向高光与 `blur(28px) saturate(150%)` 到位。
- [ ] **几何 Blob Bot 头像**：至少复刻 6 种不同形状 + 倾斜双白眼 SVG，色值严格匹配 `#54B9A6`、`#885CF5`、`#EB4699`、`#3C82F6`、`#5BC67A`、`#ED712E`、`#FF3E51`。
- [ ] **5 大核心页完整闭环**：`Active Bots`（含 Pinned 宫格与分组）⇄ `Recent Threads`（筛选胶囊）⇄ `单 Bot 对话详情`（悬浮胶囊顶栏 + 气泡 + 审批卡 + Composer）⇄ `Notifications`（待审批倒计时）⇄ `Settings & Phone Connectors`（开关与只读/读写权限标识）。
- [ ] **Approval Cards 全状态机**：`pending` → `submitting` → `approved` / `denied` / `expired`，含折叠收敛动画与二次详情展开。
- [ ] **Cloud Computer Bottom Sheet**：支持三段吸附高度、`Browser/Terminal/Steps/Files` 切换及 `You're in control` 橙色接管横幅 + `Done` 胶囊。
- [ ] **手感与物理动效**：按钮 `0.96` / 行 `0.97` 按压缩放、Mic ↔ Send 图标变形、Thinking 三点呼吸、弹簧过冲曲线对齐第 5 节实测参数。
- [ ] **提示克制原则**：不滥用蓝底 `Alert` 引导横幅，空状态保持极简，状态说明优先使用单行弱色文字与轻量徽标。
