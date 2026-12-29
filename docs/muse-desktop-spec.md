# Meta Muse 桌面端（Desktop）1:1 视觉与交互规格说明书

> **文档定位**：为 `@muse/desktop` 提供可直接对照落地的视觉令牌、排版规范、8 大导航模块、15 项设置、古典油画提示词工坊及跨端同步规格。
> **实测来源**：采自本机桌面客户端 **Facebook.Muse 7.19**。
> **工程包路径**：`apps/muse-desktop`、`packages/muse-design-system`、`packages/muse-core`。

---

## 1. 设计语言总览与命名空间隔离

1. **视觉气质**：延续 Meta Muse 克制的极简画布风格。浅色默认以纯净纸白（`#FCFCFC`）为底，辅助浅灰气泡（`#E9EAEB`）、发丝级冷灰分割线（`#E1E1E1`）与悬浮高光白输入器（`#FEFEFE`）；品牌强调色默认采用 Meta 经典蓝（`#0064E0`）。
2. **暗色对称**：暗色主题以柔和深炭灰阶（`#141414` / `#1B1B1D` / `#1E1E20` / `#242426`）呈现，搭配半透明白描边与自适应提亮的强调色（默认 `#2E89FF`）。
3. **毛玻璃与渐隐遮罩**：顶部聊天胶囊、邀请胶囊、弹出菜单与抽屉面板使用毛玻璃材质，聊天消息流顶部/底部叠加渐隐层，使居中悬浮的毛绒 Muse 头像下方自然过渡。
4. **标志性虚线建议条**：气泡内部直接嵌入可点击的 `1px dashed` 圆角建议操作条，引导用户一键触发定时播客、油画生图或 VM 浏览器演示。
5. **命名空间隔离红线**：
   - 所有 CSS 变量均以 `--muse-*` 命名，所有原子样式类名均以 `.muse-*` 命名，避免污染现有 `--grok-bot-*` 或全局 `html`/`body`。
   - 根容器挂接 `.muse-theme-root`、`data-muse-theme="light|dark"`、`data-muse-accent="<accentId>"`。
   - 涉及 `backdrop-filter` 时，`-webkit-backdrop-filter` **必须**书写在标准 `backdrop-filter` 之前（防止 Vite 8 压缩丢失前缀）。
   - **悬停反馈规范**：统一使用 `.muse-hover-surface`（映射 `var(--muse-bg-hover)`）替代依赖系统主题的 `dark:hover:*`，确保应用内浅/暗切换实时一致。
   - **弹窗遮罩限位**：`SettingsModal`、`SpotlightSearchModal`、`InviteModal`、`ShortcutsModal` 统一使用 `absolute inset-0`（基于根容器 `relative overflow-hidden`），在 Studio 双端同屏模式下不遮挡右侧手机样机。

---

## 2. 完整视觉令牌（实测提取）

令牌源码：[tokens.css](file:///d:/fuke/packages/muse-design-system/src/styles/tokens.css)。

### 2.1 浅色与暗色核心色阶

| 语义角色 | CSS 变量 | 浅色模式（默认） | 暗色模式（`data-muse-theme="dark"`） | 用途说明 |
| :--- | :--- | :--- | :--- | :--- |
| 画布底色 | `--muse-bg-canvas` | `#FCFCFC` | `#141414` | 主工作区背景 |
| 左侧导航栏底色 | `--muse-bg-rail` | `#FCFCFC` | `#141414` | 68px 固定图标栏背景 |
| 面板次级底色 | `--muse-bg-panel` | `#F7F7F8` | `#1B1B1D` | 设置项分组卡片、次级面板 |
| 抬升元素底色 | `--muse-bg-elevated` | `#FEFEFE` | `#1E1E20` | 悬浮输入器、抬升控件 |
| 气泡底色 | `--muse-bg-bubble` | `#E9EAEB` | `#242426` | 对话气泡、分段控制器底轨 |
| 弱气泡底色 | `--muse-bg-bubble-subtle` | `#F1F2F3` | `#1F1F22` | 辅助信息卡片 |
| 悬停底色 | `--muse-bg-hover` | `rgba(0, 0, 0, 0.045)` | `rgba(255, 255, 255, 0.07)` | Hover 态反馈 |
| 激活底色 | `--muse-bg-active` | `rgba(0, 0, 0, 0.075)` | `rgba(255, 255, 255, 0.12)` | 当前导航图标 / Active 态 |
| 毛玻璃胶囊底色 | `--muse-bg-pill-glass` | `rgba(254, 254, 254, 0.86)` | `rgba(30, 30, 32, 0.86)` | 顶部悬浮控制胶囊 |
| 弹窗蒙层 | `--muse-bg-overlay` | `rgba(0, 0, 0, 0.24)` | `rgba(0, 0, 0, 0.56)` | 设置/搜索/快捷键弹窗背景 |
| 弹窗实体底色 | `--muse-bg-modal` | `#FFFFFF` | `#1C1C1E` | Modal / Popover 主体 |
| 卡片底色 | `--muse-bg-card` | `#FFFFFF` | `#222224` | 内容卡、分段选中态 |
| 输入框底色 | `--muse-bg-input` | `#FEFEFE` | `#1E1E20` | 底部悬浮胶囊输入器 |
| 侧栏分隔线 | `--muse-border-rail` | `#E1E1E1` | `rgba(255, 255, 255, 0.1)` | 导航栏右侧 1px 描边 |
| 弱边框 | `--muse-border-subtle` | `rgba(0, 0, 0, 0.07)` | `rgba(255, 255, 255, 0.08)` | 内部轻量分隔线 |
| 默认边框 | `--muse-border-default` | `rgba(0, 0, 0, 0.11)` | `rgba(255, 255, 255, 0.12)` | 卡片、弹窗描边 |
| 虚线建议边框 | `--muse-border-dashed` | `rgba(0, 0, 0, 0.22)` | `rgba(255, 255, 255, 0.24)` | `.muse-dashed-suggestion` |
| 强调边框 | `--muse-border-strong` | `rgba(0, 0, 0, 0.2)` | `rgba(255, 255, 255, 0.22)` | 建议条 Hover 边框 |
| 主文字色 | `--muse-text-primary` | `#111214` | `#F2F2F4` | 标题、正文 |
| 次文字色 | `--muse-text-secondary` | `#5C6066` | `#A1A4AB` | 摘要、图标未激活态 |
| 弱文字色 | `--muse-text-tertiary` | `#8C9199` | `#70747C` | 时间戳、说明标签 |
| 反色文字 | `--muse-text-inverse` | `#FFFFFF` | `#141414` | Toast 反色文字 |
| 渐隐层 RGB | `--muse-fade-rgb` | `252, 252, 252` | `20, 20, 20` | 聊天顶/底部渐变遮罩 |

### 2.2 语义状态色

| 状态 | 浅色值 / 浅底 | 暗色值 / 浅底 |
| :--- | :--- | :--- |
| 成功（`--muse-success`） | `#1A8A5C` / `rgba(26, 138, 92, 0.12)` | `#34C78A` / `rgba(52, 199, 138, 0.16)` |
| 警告（`--muse-warning`） | `#C27803` / `rgba(194, 120, 3, 0.12)` | `#F5B041` / `rgba(245, 176, 65, 0.16)` |
| 危险（`--muse-danger`） | `#D93025` / `rgba(217, 48, 37, 0.12)` | `#FF6961` / `rgba(255, 105, 97, 0.16)` |

### 2.3 8 套主题强调色（浅/暗自适应）

对应 `MUSE_ACCENT_OPTIONS`（源码：[types.ts](file:///d:/fuke/packages/muse-core/src/types.ts)）：

| `accentId` | 中英名称 | 浅色主色 / Hover | 暗色主色 / Hover | 暗色文字色 |
| :--- | :--- | :--- | :--- | :--- |
| `blue`（默认） | 经典蓝 / Meta Blue | `#0064E0` / `#0054BE` | `#2E89FF` / `#4798FF` | `#5AA3FF` |
| `teal` | 青黛 / Teal | `#0D8A8A` / `#0A7070` | `#22B8B8` / `#38C9C9` | `#4AD2D2` |
| `purple` | 暮紫 / Iris | `#7348D9` / `#5E38B8` | `#9470F2` / `#A686F5` | `#AE94F8` |
| `pink` | 蔷薇 / Berry | `#D63384` / `#B5296E` | `#F059A3` / `#F374B2` | `#F683BC` |
| `orange` | 暖橙 / Amber | `#D95D1A` / `#B84D14` | `#F27C38` / `#F59156` | `#F69C65` |
| `green` | 松绿 / Forest | `#1A8A5C` / `#14704A` | `#2FB87E` / `#45C790` | `#56CF9C` |
| `rose` | 绯红 / Rose | `#C82B47` / `#A6223A` | `#EB4D6A` / `#F06780` | `#F37B91` |
| `graphite` | 石墨黑 / Graphite | `#1C1E21` / `#32363B` | `#E4E6EB` / `#FFFFFF`（文字 `#141414`） | `#E4E6EB` |

### 2.4 阴影层级

- `--muse-shadow-pill`：顶部悬浮毛玻璃胶囊轻投影（浅色 `0 2px 10px rgba(0,0,0,0.06)` + `0.5px` 描边环）
- `--muse-shadow-composer`：底部主输入器抬升阴影（浅色 `0 8px 28px rgba(0,0,0,0.08)`）
- `--muse-shadow-card`：内容卡片与播客/审批卡片柔和阴影
- `--muse-shadow-popover`：左下角菜单浮层投影
- `--muse-shadow-modal`：居中弹窗强景深阴影
- `--muse-shadow-avatar`：毛绒 Muse 头像双层高光描边环（浅色 `2px` 乳白环，暗色 `2px` 深灰环）

---

## 3. 排版、原子样式与虚线建议条

源码：[muse.css](file:///d:/fuke/packages/muse-design-system/src/styles/muse.css)。

- **无衬线字体栈（`--muse-font-sans`）**：`-apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif`
- **等宽字体栈（`--muse-font-mono`）**：`"SF Mono", "JetBrains Mono", "Cascadia Code", Consolas, monospace`（用于提示词英文输出、快捷键 `kbd` 与路径）
- **毛玻璃原子类**：
  - `.muse-glass-pill`：`blur(20px) saturate(165%)`，`-webkit-backdrop-filter` 前置
  - `.muse-glass-sheet`：`blur(28px) saturate(175%)`，92% 透明底混色
  - `.muse-glass-popover`：`blur(22px) saturate(165%)`，95% 透明底混色
- **顶部/底部渐隐层**：
  - `.muse-chat-top-fade`（高 `96px`）：由 `rgba(var(--muse-fade-rgb), 0.98)` 经 `45%` / `78%` 平滑过渡至全透明
  - `.muse-chat-bottom-fade`：由底部向上柔和渐隐，托起悬浮胶囊输入器
- **标志性虚线建议操作条（`.muse-dashed-suggestion`）**：
  - 边框：`1px dashed var(--muse-border-dashed)`，圆角 `12px`
  - 背景：`color-mix(in srgb, var(--muse-bg-canvas) 35%, transparent)`
  - 交互：Hover 时提升底色不透明度至 `75%` 并加深边框至 `--muse-border-strong`；Active 时轻压 `scale(0.992)`
- **其他原子样式**：
  - `.muse-composer-shell`：全圆角（`9999px`）悬浮输入外壳
  - `.muse-scroll` / `.muse-no-scrollbar`：6px 极细滚动条或无滚动条容器
  - `.muse-audio-range`：播客进度滑块，仅 Hover/Focus 显现 `11px` 圆形拇指
  - 动效：`muse-pulse-ring`（思考呼吸环）、`muse-dot-1/2/3`（打字跳动点）、`muse-wave-bar`（语音波形律动）

---

## 4. 桌面端架构与 8 个主导航模块

主布局为 `LeftRail`（固定宽 `68px`）+ 当前模块视图。处于非 `chat`/`split` 主视图时，侧栏顶部显示 `40px` `MuseAvatar`，点击可直达聊天。底部提供 `=` 菜单（键盘快捷键 `Ctrl+/`、报告问题、设置 `Ctrl+,`）。

| # | `MuseNavTab` | 模块名称（中/英） | 核心组件 | 主要功能与交互 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `chat` | 聊天 / Chat | `ChatView` + `SideChatsDrawer` | 左上悬浮 `[≡ 聊天]` 呼出旁聊抽屉；居中 `48px` `MuseAvatar`（支持 `idle` / `thinking` / `listening` 态）；右上悬浮 `[🎁 邀请]` 弹窗；支持播客卡（`PodcastCard`）、VM 浏览器演示卡（`VmBrowserCard`）、Sentinel 审批卡（`SentinelApprovalCard`）、生成图片卡、定时确认卡、空间卡、语音波形输入模式 |
| 2 | `search` | 搜索 / Search | `SpotlightSearchModal` | 点击图标或按 `Ctrl+K` 唤起全局 Spotlight 搜索弹窗，快速检索消息、旁聊、空间与文档 |
| 3 | `feed` | 动态 / Feed | `FeedView` | 分类筛选（全部/艺术/工具）、点赞同步、外链说明图文卡（含神话画艺术图）、GitHub 开源仓库卡（`anhao/ai-pose-gallery-zh`），点击「立即开始/讨论」自动带入上下文跳回聊天 |
| 4 | `ideas` | 点子 / Ideas | `IdeasView` | 分区展示精选、效率提升、健康与健身场景；一键启用带入预设提示词进入聊天，标记 `opensSplit` 的点子直接跳转至分屏创建模式 |
| 5 | `goals` | 目标 / Goals | `GoalsView` | 覆盖 7 大类别：`health`（健康）、`relationships`（人际关系）、`finance`（金融）、`career`（职业）、`hobbies`（兴趣）、`productivity`（效率提升）、`other`（其他）；支持按类一键创建示例计划、切换启用状态 |
| 6 | `connect` | Muse 互联 / Connect | `ConnectView` | 展示好友 Muse 连接列表（已连接/待确认）、日历共享与审批开关、生成互联链接并模拟对方接受连接（同步触发通知横幅） |
| 7 | `library` | 空间与媒体库 / Spaces | `LibraryView` | 6 大分段：空间（`spaces`）、文档（`documents`）、图片（`images`）、视频（`videos`）、播客（`podcasts`）、系统文件（`files`）；支持新建空间与进入「古典油画提示词工坊」 |
| 8 | `split` | 分屏创建 / Split Create | `SplitCreateView` | 左侧自然语言对话区 + 右侧实时空间预览区，默认草稿「我想创建一个空间，关于」，创建后自动写入 `spaces` 并切换预览 |

### 4.1 全局快捷键（`ShortcutsModal`）

- `Ctrl + K`（Mac `Cmd + K`）：打开全局搜索
- `Ctrl + ,`（Mac `Cmd + ,`）：打开设置
- `Ctrl + /`（Mac `Cmd + /`）：查看快捷键
- `Esc`：关闭当前浮层或弹窗

---

## 5. 15 项设置结构（`SettingsModal`）

弹窗尺寸最大 `780px`，高 `min(640px, 86vh)`，左侧 `212px` 固定导航栏，右侧详情滚动区。

| # | `MuseSettingsSection` | 名称（中/英） | 已实现交互 |
| :--- | :--- | :--- | :--- |
| 1 | `general` | 通用 / General | Meta 账户概览卡、免费版使用进度条与升级提示、邀请码兑现输入框（如 `MUSE-2026`）、中英双语切换胶囊、外观模式三态切换（浅色/暗色/跟随系统）、8 色主题强调色圆点选择器 |
| 2 | `browser` | 浏览器 / Browser | 本地同步配置状态卡片与验证动作 |
| 3 | `connectors` | 连接器 / Connectors | 6 项预设连接器独立开关：Gmail、Google Calendar、Notion、Figma、WhatsApp、Subscription Audit |
| 4 | `computer` | 电脑使用 / Computer use | 本地同步配置状态卡片与验证动作 |
| 5 | `filesystem` | 文件系统访问权限 / Filesystem access | 本地同步配置状态卡片与验证动作 |
| 6 | `voice` | 语音输入 / Voice input | 本地同步配置状态卡片与验证动作 |
| 7 | `wallet` | 钱包 / Wallet | 本地同步配置状态卡片与验证动作 |
| 8 | `vault` | 安全存储 / Secure vault | 本地同步配置状态卡片与验证动作 |
| 9 | `permissions` | 权限 / Permissions | 4 项 Sentinel 规则三态控制（询问 `ask` / 允许 `allow` / 拒绝 `deny`）：购物与支付确认、保存与填充登录凭据、代表发送外部邮件、浏览公开艺术与参考网站 |
| 10 | `channels` | 消息渠道 / Messaging channels | 本地同步配置状态卡片与验证动作 |
| 11 | `devices` | 设备 / Devices | 本地同步配置状态卡片与验证动作 |
| 12 | `data` | 数据控制 / Data controls | 本地同步配置状态卡片与验证动作 |
| 13 | `help` | 帮助与支持 / Help & support | 本地同步配置状态卡片与验证动作 |
| 14 | `legal` | 法律信息 / Legal | 本地同步配置状态卡片与验证动作 |
| 15 | `signout` | 退出 / Sign out | 本地同步配置状态卡片与验证动作 |

---

## 6. 古典油画提示词工坊（`ClassicalPromptSpace`）

内置于 `space-classical-prompts` 空间（默认出现在「空间」列表中），呼应《夏洛特夫人》播客示例。顶部采用暗色画布头图（`#14110E` + `shalottCover`），下方提供实时中英文拼接预览卡、一键复制、以及「发给 Muse 生图」按钮。

### 六大可选维度（`PROMPT_BUILDER_DIMENSIONS`）

| 维度 `key` | 名称 | 预设选项 |
| :--- | :--- | :--- |
| `style` | 艺术风格 | 拉斐尔前派（默认）、巴洛克戏剧光影、浪漫主义、新古典主义 |
| `appearance` | 人物外观 | 栗色长卷发（默认）、金发编辫、乌黑波浪发 |
| `outfit` | 古典服饰 | 象牙白亚麻长裙（默认）、深绿天鹅绒披风、酒红丝绸礼裙 |
| `pose` | 姿态构图 | 端坐小舟（默认）、倚窗眺望、手执烛台 |
| `scene` | 环境场景 | 暮色垂柳河畔（默认）、藤蔓石砌庭院、烛光古典书房 |
| `lighting` | 光线氛围 | 三支暖金烛光（默认）、云隙丁达尔光、幽蓝黄昏薄雾 |

`assembleClassicalPrompt(state)` 会按维度自动拼接中英文两段完整提示词，并固定追加古典油画笔触肌理、明暗对比与博物馆级质感收束词。所有选择通过 `promptBuilder` 实时跨端同步。

---

## 7. 跨端同步与演示场景（`@muse/core`）

源码：[store.ts](file:///d:/fuke/packages/muse-core/src/store.ts)、[simulator.ts](file:///d:/fuke/packages/muse-core/src/simulator.ts)。

- **双通道同步机制**：
  - `localStorage` 键名：`muse-replica-state-v1`（用于冷启动与刷新恢复）
  - `BroadcastChannel` 频道名：`muse-sync-v1`（通过随机 `INSTANCE_ID` 防回环，在桌面端、手机端、Studio 与多标签页之间毫秒级广播）
  - 独立运行（`embedded=false`）时由 `MuseDesktopApp` 自动调用 `initMuseCrossTabSync()`；嵌入 Studio 时由宿主统一初始化，避免重复订阅
  - 系统主题监听：当 `themePreference === 'system'` 时，监听 `prefers-color-scheme: dark` 实时更新 `resolvedTheme`
- **持久化与同步切片（`PersistedSlice`）**：
  `locale`、`themePreference`、`accentId`、`usagePercent`、`inviteCodeRedeemed`、`threads`、`activeThreadId`、`messages`、`feedItems`、`goals`、`connections`、`spaces`、`documents`、`images`、`connectors`、`permissions`、`podcastPlayer`、`promptBuilder`。
- **Studio 可触发的 4 组专属演示场景（`MuseDemoScenario`）**：
  1. `vm_browser_approval`：触发 VM 浏览器分步检索模拟并在 1.9 秒后弹出 Sentinel 只读登录审批卡 + 通知横幅
  2. `podcast_generate`：切换至主聊天并开始播放《周一油画小故事：夏洛特夫人》播客（时长 `4:33` / `273s`）
  3. `split_space_build`：打开分屏创建并加载古典油画提示词工坊与空间构建草稿
  4. `muse_connect_sync`：跳转 Muse 互联并模拟好友「小满 · Muse」建立协同连接

---

## 8. 动效与微交互规格（1:1 实测还原）

全部动效仅驱动 GPU 合成属性（`transform` / `opacity`），避免触发布局抖动（Layout Thrashing）：

| 模块 / 组件 | 动效与微交互规格 |
| :--- | :--- |
| **活体 3D 毛绒头像（`MuseAvatar`）** | 常态以约 `4.2s` 周期执行柔和呼吸与轻浮（`y: [0, -2, 0]`、`scale: [1, 1.018, 1]`、`rotate: [-0.8, 0.8, -0.8]`）；悬停微抬头放大（`scale: 1.06, rotate: -2deg`），点击弹性按压（`scale: 0.92`）；`thinking` 态呈现平滑旋转柔光环；`listening` 态呈现双层向外扩散的声波呼吸环；提供可选 `layoutId` 支持无痕形变 |
| **左侧 `68px` 导览栏（`LeftRail`）** | 8 个主导航图标激活态采用 Framer Motion `layoutId="muse-desktop-rail-pill"` 丝滑滑动胶囊，配合 `whileHover={{ scale: 1.08 }}`、`whileTap={{ scale: 0.92 }}` 及侧边轻浮标（Tooltip 胶囊）；左上角头像支持平滑进出动效 |
| **主视图切换（`MuseDesktopApp`）** | `chat` / `feed` / `ideas` / `goals` / `connect` / `library` / `split` 七个主视图包裹于 `<AnimatePresence mode="wait">` + `motion.div`，执行轻柔淡入与 `8px` 位移弹簧过渡，消除硬切换 |
| **桌面端语音通话舞台（`ChatView`）** | 顶部右上角 `[🎁 邀请]` 左侧提供 **语音通话圆形按钮 📞**（绑定 `setVoiceMode(!voiceMode)`）；开启时居中毛绒 Muse 头像丝滑放大至 `88px` 语音陪伴态，伴随动态声波与红色挂断/静音胶囊，再次点击平滑缩回常态 |
| **聊天消息与输入器** | 消息气泡弹性入场（`opacity: 0, y: 10, scale: 0.985` → 正常态）；虚线建议条悬停轻抬并带动右侧箭头微滑；输入框聚焦柔和抬升光晕，蓝色 `↑` 发送按钮使用 `AnimatePresence` 弹性进出 |
| **播客卡（`PodcastCard`）** | 播放时封面叠加动态微型均衡器跳动条；`▶ / ⏸` 切换带弹性缩放；`↺15` / `↻15` 点击带微旋动效；倍速统一使用 `x` 符号（`1x` / `1.25x` / `1.5x` / `2x`） |
| **VM 浏览器卡（`VmBrowserCard`）** | 模拟光标移动时附带点击涟漪圈；运行中进度条带柔和微光扫过 |
| **动态与点子（`FeedView` / `IdeasView`）** | 卡片错峰入场；点赞红心弹性爆发缩放（`[1, 1.35, 0.92, 1]`）；筛选下拉带 `AnimatePresence` 过渡并支持点击外部/Esc 收起；点子卡悬停 Emoji 轻倾斜、右侧图标显影 |
| **目标与空间（`GoalsView` / `LibraryView` / `ClassicalPromptSpace`）** | 7 类目标展开/收起采用 `AnimatePresence` 手风琴动画，进度条弹性填充；空间库左侧二级分类使用 `layoutId` 滑动底板，卡片悬停轻抬升；支持通用自定义空间详情预览（`SpaceDetailCard`）；提示词工坊六维标签带弹簧缩放，预览区在词条变更时轻闪强调 |
| **设置面板（`SettingsModal`）** | 左侧 15 项菜单、语言分段、外观三态（☀️/🌙/🖥️）及 Sentinel 权限分段均采用 `layoutId` 丝滑滑块；8 色主题强调色圆点点击呈现弹性选中环 |

---

## 9. 组件与导出契约

- **包名**：`@muse/desktop`
- **导出**：`"./App"` → `MuseDesktopApp`
- **Props**：`{ embedded?: boolean; className?: string }`
- **默认开发端口**：`5176`
- **容器托管路径**：`/muse-desktop/`（构建时注入 `VITE_BASE_PATH=/muse-desktop/`）
- **静态资源**：`MUSE_ASSETS` 内置 4 张本地精选图片（`muse-plush-avatar.jpg`、`muse-shalott-cover.jpg`、`muse-myth-feed.jpg`、`muse-connect-hero.jpg`），零外链依赖。
- **工程验证要点**：`packages/muse-design-system/src/vite-env.d.ts` 显式声明 `*.jpg` / `*.jpeg` / `*.png` / `*.webp` / `*.svg` 模块类型；嵌入 Studio 时由 `MuseDesktopApp` 负责推进 `tickPodcast` 定时器（`MuseMobileApp` 在 `embedded` 模式下不重复启动）。
