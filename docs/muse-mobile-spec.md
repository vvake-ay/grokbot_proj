# Meta Muse 手机端（Mobile）1:1 视觉与交互规格说明书

> **文档定位**：为 `@muse/mobile` 提供对齐官方真机体验的 Z 轴抽屉架构、Voice Mode 语音舞台、纯图标 5-Tab 悬浮栏、聊天/播客/Goals 页面视觉与跨端同步规格。
> **实测来源**：
> - **Apple App Store「Muse from Meta」官方 iPhone 截图**（Chat 顶栏、柔和浅天蓝用户气泡、纯图标 5-Tab、真实 Goals 页面）；
> - **Meta 2026 年 12 月官方 Voice Mode 演示**（大号毛绒头像 + 挂断/静音竖向胶囊）；
> - **Gizmodo Japan 实测 iPhone 截图**（播客播放器卡片样式与 Voice Mode 悬浮三键竖胶囊）；
> - **本机桌面端 Facebook.Muse 7.19**（同源 `--muse-*` 视觉令牌体系）。
> **工程包路径**：`apps/muse-mobile`、`packages/muse-design-system`、`packages/muse-core`。

---

## 1. 设计语言、视觉令牌与样式隔离

手机端完整复用 `@muse/design-system` 的 `--muse-*` 设计令牌（详表见 [muse-desktop-spec.md](file:///d:/fuke/docs/muse-desktop-spec.md)），并由共享样式表 [mobile.css](file:///d:/fuke/packages/muse-design-system/src/styles/mobile.css)（经 `@muse/design-system/styles/index.css` 统一导入）提供移动端专属 `.muse-mobile-*` 原子类，确保 Studio 嵌入模式下毛玻璃、卡片阴影与通知横幅样式 100% 生效。

- **浅色模式（默认）**：画布 `#FCFCFC`、助手气泡 `#EFEFF1`、用户气泡柔浅天蓝（`color-mix(in srgb, var(--muse-accent) 16%, #ffffff)` 配深色正文）、抬升输入器 `#FEFEFE`、默认强调色 `#0064E0`。
- **暗色模式**：画布 `#141414`、助手气泡 `#242426`、用户气泡柔暗强调色（`color-mix(in srgb, var(--muse-accent) 26%, #1c1c1e)` 配浅白正文）、抬升输入器 `#1E1E20`。
- **8 套主题强调色**：`blue`、`teal`、`purple`、`pink`、`orange`、`green`、`rose`、`graphite`（浅/暗自适应，双端实时同步）。
- **毛玻璃与前缀兼容**：`.muse-mobile-dock`（`blur(22px) saturate(180%)`）、`.muse-mobile-banner`（`blur(24px) saturate(175%)`）、`.muse-mobile-toast`（`blur(18px)`）均严格将 `-webkit-backdrop-filter` 置于标准 `backdrop-filter` 之前。
- **双语与克制 UI**：全部面向用户的文案通过 `useMuseLocale().tx / tb` 支持中英双语；不滥用彩色 info 提示横幅或说教式长文案。

---

## 2. Z 轴底层抽屉架构（替代浮层抽屉）

与桌面端常驻左侧导航栏不同，真实 Muse iOS 采用**Z 轴底层导航抽屉架构**：

1. **展开/收起物理动效**：
   - 导航抽屉始终驻留在主页面的**下层 Z 轴**；
   - 点击左上角圆形 `=` 按钮（两条平行短横线，**不附带文字标签**）时，整张主页面化作大圆角卡片向右平推并微缩：**`x: 280`、`scale: 0.94`、`borderRadius: 28px`**（GPU `transform` 弹簧驱动）；
   - 点击右侧露出的主页面边缘即可顺滑收回。
2. **底层抽屉结构（自上而下）**：
   - **`Tabs` 分组**：主聊天、动态、点子、目标、空间、Muse 互联；
   - **`Spaces` 分组**（右侧附 `+ 新建`）：`古典油画提示词工坊` 及用户创建的自定义空间；
   - **`Side chats`（旁聊）分组**：带置顶 `📌` 交互的旁聊列表；
   - **抽屉底部固定栏**：左 `⚙️` 设置按钮（打开独立完整设置页）、中 `🔍 搜索` 胶囊输入框、右 `📝` 新建旁聊按钮。

---

## 3. 顶部悬浮栏、`Status & Activity` 面板与 Voice Mode 舞台

顶部无硬分割线，叠加柔和顶部渐隐遮罩（兼容仿 iPhone 状态栏与灵动岛安全区）：

### 3.1 常规顶栏布局

- **左**：圆形悬浮按钮 `=`（`36×36`，无文字）。
- **中**：大号活体毛绒 **`MuseAvatar`（`58px`）** + 紧贴头像下沿的小胶囊名牌 **`Muse`**；
  - **点击头像交互**：弹出真实 Muse 的 **`Status & Activity` 状态面板**，包含大头像、名称、实时状态短句、4 图标分段胶囊（**`活动 / 权限 / 排期 / 记忆`**）以及今日任务进度列表。
- **右**：
  - **聊天页**：并排悬浮毛玻璃胶囊 **`[📞 | 🎁]`**（点击 `📞` 无缝进入 Voice Mode；点击 `🎁` 打开邀请弹层）。
  - **目标页（Goals）**：右上角单个圆形 **`...`** 按钮。

### 3.2 Voice Mode 实时语音舞台

基于 Meta 官方演示与 Gizmodo Japan 实测截图 1:1 还原：

- 触发方式：点击聊天页右上角 `[📞 | 🎁]` 中的 `📞`；
- 头像形变：顶部 `58px` 毛绒头像通过弹簧动画**无缝放大展开**为半屏/大圆形实时语音舞台，伴随呼吸微浮与动态扩散声波环；下方聊天气泡顺滑让位；
- 右上角控制变形：并排胶囊平滑变形为 **3 键竖向毛玻璃胶囊**：
  1. 顶：**红色挂断 `📞`**（退出 Voice Mode 并平滑缩回头像）；
  2. 中：**麦克风静音 `🎤`**；
  3. 底：**全屏/半屏展开切换 `⤢`**。

---

## 4. 底部悬浮纯图标 5-Tab 胶囊栏

严格对齐 Apple App Store 官方双屏截图，**彻底移除所有文字标签与「更多」Tab**，改为居中悬浮的纯线性轮廓图标毛玻璃胶囊 Dock（`.muse-mobile-dock`）：

| 顺序 | Tab 图标与对应视图 | 语义 | 交互与状态 |
| :--- | :--- | :--- | :--- |
| 1 | **Chat**（对话气泡） | 聊天 | 存在 `status === 'pending'` 的 Sentinel 审批时，图标右上角显示**红点提示** |
| 2 | **Feed**（卡片文档） | 动态 | 艺术指南清单、GitHub 仓库卡与图文流 |
| 3 | **Ideas**（灯泡） | 点子 | 精选、效率提升、健康与健身一键模板 |
| 4 | **Goals**（方框勾选） | 目标 | 追踪中、目标清单与 7 类创建入口 |
| 5 | **Spaces**（四宫格） | 空间 | 空间与 5 类媒体库 + 古典油画提示词工坊 |

- 选中态使用 Framer Motion **`layoutId="muse-mobile-tab-pill"`** 浅灰圆角滑块在 5 个图标间丝滑滑动。
- `Muse 互联` 与 `设置` 从底层抽屉的导航项及底栏 `⚙️` 入口进入，保持底部 Dock 极致纯净。

---

## 5. 各核心页面 1:1 视觉与交互规范

### 5.1 聊天页（`MobileChatView`）

- **用户消息气泡（右对齐）**：柔和浅天蓝/强调色柔浅底（浅色模式 `color-mix(in srgb, var(--muse-accent) 16%, #ffffff)` 配深色正文；暗色模式 `color-mix(in srgb, var(--muse-accent) 26%, #1c1c1e)` 配浅白正文），圆角 `20px`，避免刺眼高饱和色块。
- **助手消息气泡（左对齐）**：浅灰 `#EFEFF1`（暗色 `#242426`），圆角 `20px`，连续气泡紧凑间距 `6px`。
- **标志性虚线建议操作条**：`.muse-dashed-suggestion`，支持一键创建定时播客、油画生图与启动 VM 浏览器演示。
- **播客播放器卡片**（对齐 Gizmodo Japan 实测 `iPhone` 截图）：
  - 方形圆角封面 + 标题 / 副标题「播客」+ `0:00 — 4:33` 进度条（播放时封面叠加动态微型均衡器）；
  - 底部控制区居中放置 `↺15` / **实心深色圆形 `▶` 播放键**（去掉突兀蓝色大圆按钮与多余「就绪」文字） / `↻15`，右侧为 `1x` 倍速切换按钮（与桌面端统一使用 `x` 符号：`1x` / `1.25x` / `1.5x` / `2x`）。
- **VM 浏览器与 Sentinel 审批卡**：展示 URL、步骤勾选、进度条、当前摘录及一键「允许并保存」/「仅本次拒绝」（手机端审批状态即时同步桌面端并消除聊天红点与推送横幅）。
- **悬浮单行输入器**：紧贴纯图标 5-Tab 胶囊栏正上方，含左侧 `+`、中间单行输入占位「消息 / Message」、右侧 `🎙️` 语音按钮（有输入内容时弹性切换为发送箭头 `↑`）。

### 5.2 目标页（`MobileGoalsView`）

严格对齐 Apple App Store 官方双屏截图右侧手机页面：

- 顶部标题 **`Goals` / `目标`**，右上角圆形 **`...`** 按钮；
- **绿色圆点 `● 追踪中`（`Tracking`）**：实时追踪中的日常例行与活跃事项，支持展开/折叠更多项；
- **蓝色圆点 `● 目标`（`Goals`）**：长期计划清单与进度指示，支持展开/折叠更多项；
- **`创建目标`（`Create a goal`）**：覆盖 7 大类别（健康、人际关系、金融、职业、兴趣、效率提升、其他），右侧 `+` 按钮一键添加示例计划。

### 5.3 动态 / 点子 / 空间与提示词工坊

- **动态（`MobileFeedView`）**：筛选（全部 / 艺术 / 工具）、点赞爆发缩放动画、神话画艺术图卡、`anhao/ai-pose-gallery-zh` 开源仓库卡，「立即开始/讨论」无缝带入聊天。
- **点子（`MobileIdeasView`）**：精选、效率提升、健康与健身分区，一键启用。
- **空间与媒体库（`MobileLibraryView`）**：空间 / 文档 / 图片 / 视频 / 播客 / 系统文件 6 类分段切换，支持新建空间与通用自定义空间详情预览；内置适配竖屏的 **「古典油画提示词工坊」**（六维点选、中英文实时拼接、一键复制、发回聊天生图）。

### 5.4 独立 `Muse 互联` 与完整设置页

从底层抽屉进入，完整覆盖：
- **Muse 互联**：好友 Muse 连接列表、日历共享与审批开关、模拟新建连接；
- **完整设置**：浅色 / 暗色 / 跟随系统三态外观、8 色主题强调色、中英语言切换、6 项连接器开关、4 项 Sentinel 权限规则（询问 / 允许 / 拒绝）、邀请码兑现、快捷演示与工作台重置。

---

## 6. 实时通知横幅（`MobileNotificationBanner`）

- 监听 `@muse/core` 中 `useMuseStore` 的 `banner` 字段；
- 采用 `.muse-mobile-banner` 实体毛玻璃底色（确保不与底部聊天顶栏头像叠字），在 VM 浏览器待审批、定时播客开启、播客播放演示、Muse 互联成功时从 iPhone 顶部滑入；
- 点击横幅直接跳转 `targetTab`（含 `threadId` 时同步切换会话）并关闭横幅。

---

## 7. 全端动效、跨端同步与 PWA 契约

- **全端弹簧动效**：Z 轴抽屉平推微缩、Voice Mode 头像无缝放大、`layoutId` 5-Tab 滑块、Tab 视图切换、播客均衡器、卡片错峰入场与点赞爆发，全部驱动 GPU 合成属性（`transform` / `opacity`）。
- **双模式与定时器契约**：
  - 导出：`"@muse/mobile/App"` → `MuseMobileApp`
  - Props 精确定义：`{ embedded?: boolean; showStatusBar?: boolean; className?: string }`
  - 独立运行（`!embedded`）时自动调用 `initMuseCrossTabSync()` 并开启 `setInterval(tickPodcast, 1000)`；
  - 嵌入 Studio（`embedded={true}`）时**不重复开启** `tickPodcast` 定时器（由桌面端统一单倍速推进，避免同页 2 倍速跳秒）。
- **同步通道与持久化**：共享 `BroadcastChannel('muse-sync-v1')` 与 `localStorage('muse-replica-state-v1')`。
- **PWA 与部署路径**：`apps/muse-mobile/public/manifest.json` 采用相对路径；默认开发端口 `5177`；容器构建注入 `VITE_BASE_PATH=/muse-mobile/`，托管路径 `/muse-mobile/`（`/muse-mobile` 自动 `301` 跳转）。
