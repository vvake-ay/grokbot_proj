# Grok Bot 桌面端（Desktop）1:1 视觉与交互规格说明书

> **文档定位**：为 Grok Bot 桌面端高保真复刻提供像素级、可直接落地的 CSS 设计令牌、布局尺寸、全量组件清单、交互流程与动效规格。
> **采集环境**：Microsoft Edge Headless（`Edg/159.0.4402.78`）通过 CDP 协议以桌面视口 `1440×900`（DPR=1）采集。
> **采集日期**：2026-12-28
> **采集来源说明**：
> - **实测直采（真实 DOM / Computed Style / 生产 CSS 变量 / 整窗截图）**：
>   - `https://grok.com/product/bot`（HTTP 200，含内嵌真实 `.baby-grok-bot` 桌面客户端演示组件、68 项浅色 + 53 项暗色 `--grok-bot-*` 生产设计令牌、15 组 `baby-grok-bot-*` 关键帧动画）
>   - `https://grok.com/bot/download`（HTTP 200，全平台桌面/移动端下载矩阵）
>   - `https://grok.com/explore`（HTTP 200，含 `Bots` 市场标签页浅色/暗色双主题实测）
>   - `https://x.ai/bot`（HTTP 308 永久重定向至 `https://grok.com/product/bot`）
> - **官方文档与公开资料补全（标注 `[资料补全]`）**：已登录原生桌面客户端内部视图（如云电脑终端/文件系统标签页、Routines 定时任务详情与运行日志、Auto Review 自定义规则、审计日志、Screen Selection「Point and Chat」系统级浮层、快捷键列表与设置弹窗），因需订阅账号登录桌面客户端，本文依据 `grok.com/docs` 与公开评测资料如实补全，**未绕过任何验证或登录墙**。

---

## 1. 设计语言总览与关键视觉纠正

与早期舆论印象中“黑底橙色赛博朋克”的旧版 Grok 网页不同，**Grok Bot 桌面端真实官方美学为「温润极简浅色工作台（Default Light）+ 高质感暖炭黑（`cursor-dark` Dark）」双主题体系**：

1. **视觉气质**：大面积暖白纸感背景（`#F8F8F6` / `#FBFBFB` / `#FCFCFC`），发丝级半透明黑/白描边（`0.5px` / `1px`），高圆角浮窗与药丸按钮（`rounded-full`），几乎克制所有高饱和装饰色，**将色彩焦点完全让渡给拟人化几何 Blob Bot 头像与语义状态指示**。
2. **双主题对称**：浅色为默认演示主题；暗色（`data-theme="cursor-dark"`）并非刺眼纯黑，而是温润深炭色阶（`#131211` / `#141414` / `#1C1C1C` / `#262626`），搭配柔和半透明白边（`#FFFFFF1F`）。
3. **品牌主按钮反色规则**：浅色下主 CTA 与用户气泡为纯墨黑底（`#111110` / `#0A0A0A`）+ 纯白字（`#FFFFFF`）；暗色下反转为暖白底（`#ECECE8` / `#F0F0F0`）+ 墨黑字（`#141414`），避免滥用高饱和荧光按钮。

---

## 2. 完整色板与 CSS 设计令牌（实测提取）

以下所有 `--grok-bot-*` 令牌均直接提取自 `https://grok.com/product/bot` 线上样式表 `.baby-grok-bot` 与 `.baby-grok-bot[data-theme="cursor-dark"]`（以及 `grok.com` 顶层 `:root` / `html.dark`）。

### 2.1 核心表面、边框与文字层级（双主题精确值）

| 语义角色 | CSS 变量 | 浅色模式（Light，默认） | 暗色模式（`cursor-dark`） | 用途说明 |
| :--- | :--- | :--- | :--- | :--- |
| 营销站画布底色 | `body background` | `#F8F8F6` (`rgb(248, 248, 246)`) | `#131211` (`rgb(19, 18, 17)`) | 外部页面/窗口外背景 |
| 窗口框架/侧栏底色 | `--grok-bot-bg-chrome` | `#FBFBFB` | `#141414` | 客户端顶栏与侧栏基色 |
| 侧栏半透明叠色 | `--grok-bot-sidebar-tint` | `#FBFBFB59` (`rgba(251,251,251,0.35)`) | `#14141447` | Bot Roster 侧边栏背景层 |
| 主编辑器/对话区底色 | `--grok-bot-bg-editor` | `#FCFCFC` | `#1C1C1C` | 对话主画布与内容底板 |
| 抬升浮层/卡片底色 | `--grok-bot-bg-elevated` | `#FCFCFC` | `#262626` | Popover、标题药丸、弹窗基色 |
| 卡片弱填充底色 | `--grok-bot-bg-card` | `#0000000A` (`4%` 黑) | `#FFFFFF0F` (`6%` 白) | 列表卡片、嵌板容器 |
| 三级填充底色 | `--grok-bot-bg-tertiary` | `#0000000D` (`5%` 黑) | `#FFFFFF12` (`7%` 白) | 标签底、次级胶囊 |
| 悬停底色 | `--grok-bot-bg-hover` | `#0000000A` (`4%` 黑) | `#FFFFFF0F` (`6%` 白) | 按钮/行 Hover 态 |
| 激活/按压底色 | `--grok-bot-bg-active` | `#00000014` (`8%` 黑) | `#FFFFFF1F` (`12%` 白) | Pressed / Active 态 |
| 侧栏悬停底色 | `--grok-bot-sidebar-hover` | `#0A0A0A0A` | `#FFFFFF0D` | Bot 行悬停 |
| 侧栏选中底色 | `--grok-bot-sidebar-selected` | `#0A0A0A0E` (`~5.5%` 黑) | `#FFFFFF13` (`~7.5%` 白) | 当前激活 Bot 行 / 置顶瓷砖 |
| 默认细边框 | `--grok-bot-border-default` | `#0000001A` (`10%` 黑) | `#FFFFFF1F` (`12%` 白) | 卡片、输入框、分隔线 |
| 侧栏分隔线 | `--grok-bot-sidebar-separator` | `#14141426` (`15%` 黑) | `#FFFFFF1F` (`12%` 白) | 侧栏与主区分割线 |
| 主文字色 | `--grok-bot-text-primary` | `#0A0A0A` | `#F2F2F2` | 标题、正文、Bot 名称 |
| 次文字色 | `--grok-bot-text-secondary` | `#0000008C` (`55%` 黑) | `#FFFFFF94` (`58%` 白) | 消息摘要、副标题 |
| 弱文字色 | `--grok-bot-text-tertiary` | `#00000059` (`35%` 黑) | `#FFFFFF5C` (`36%` 白) | 时间戳、占位符、Eyebrow |
| 侧栏主文字色 | `--grok-bot-sidebar-text-primary` | `#141414` | `#FFFFFFE6` | 侧栏 Bot 名、用户名 |
| 侧栏次文字色 | `--grok-bot-sidebar-text-secondary` | `#14141499` | `#FFFFFF8C` | 侧栏消息预览 |
| 侧栏弱文字色 | `--grok-bot-sidebar-text-tertiary` | `#14141466` | `#FFFFFF52` | 侧栏分组标签 |
| 强调主填充（CTA） | `--grok-bot-fill-emphasis` | `#111110` | `#F0F0F0` | 主按钮、发送按钮 |
| 次级按钮填充 | `--grok-bot-fill-secondary` | `#1010000A` | `#FFFFFF0F` | 次级按钮、浅底药丸 |
| 用户消息气泡底/字 | `--grok-bot-bubble-user` / `-ink` | `#111110` / `#FFFFFF` | `#ECECE8` / `#141414` | 用户发出的气泡 |
| Agent 消息气泡底 | `--grok-bot-bubble-agent` | `#1010000A` | `#FFFFFF0F` | Bot 回复与回执气泡 |
| 共享底板透层 | `--grok-bot-shared-substrate` | `#FCFCFCA6` | `#1C1C1A9E` | 浮层/毛玻璃衬底 |

### 2.2 品牌强调色、富卡片令牌与语义状态色

| 语义角色 | CSS 变量 | 浅色模式 | 暗色模式 | 使用场景 |
| :--- | :--- | :--- | :--- | :--- |
| 链接/系统强调文字 | `--grok-bot-text-accent` | `#0A84FF` | `#64B5FF` | `@Benji` 提及链接、高亮文本 |
| 强调填充色 | `--grok-bot-fill-accent` | `#006CEB` | `#64B5FF` | 选中开关、进度条、激活指示 |
| 富卡片主强调色 | `--grok-bot-rich-accent` | `#1680F3` | `#3B93F5` | 审批/动作卡内嵌链接与强调 |
| 富卡片强调浅底 | `--grok-bot-rich-accent-soft` | `#1E86FC2B` | `#3B93F53D` | 标签/高亮底 |
| 成功 / 已完成 | `--grok-bot-text-success` | `#1F8A65` | `#4CC79B` | `Solved`、回执勾选、匹配成功 |
| 富卡片成功浅底/字 | `--grok-bot-rich-success-soft` / `-ink` | `#14C16F17` / `#00854A` | `#4CC79B24` / `#4CC79B` | 成功徽标底色与文本 |
| 警告 / 等待审批 | `--grok-bot-text-warning` | `#B26A00` | `#E8A33D` | `You're in control` 控权提示、`PO differs` |
| 错误 / 危险操作 | `--grok-bot-text-danger` | `#C0362C` | `#FF6B5E` | 删除/拒绝/失败告警、录制红点 |
| 代码 Diff 增/删 | `--color-theme-product-ansi-green` / `-red` | `#1F8A65` / `#CF2D56` | `#4CC79B` / `#FF8096` | 终端输出与代码变更行背景 |
| 站点品牌暖灰阶 | `--color-theme-card-hex` / `02` / `04` | `#F2F2F2` / `#EBEBEB` / `#E1E1E1` | `#1B1B1B` / `#202020` / `#2B2B2B` | 营销页及卡片嵌套层级 |

> **运行中（Running / Working）视觉**：不强用刺眼霓虹色，而是采用**当前 Bot 主题色（`--grok-bot-current-agent-coat`）+ 旋转/呼吸指示环 + `--grok-bot-text-tertiary` 动态标签**（如 `Drafting`、`Thinking`、`Working`）。
> **动态 Agent 染色令牌（以 Launch Bot 为例）**：
> - `--grok-bot-current-agent-coat`: `#54B9A6`
> - `--grok-bot-current-agent-tint`: `light-dark(#01B6C3, #00707C)`
> - `--grok-bot-current-agent-accent` / `-bubble`: `light-dark(#00707C, #01B6C3)`
> - `--grok-bot-current-agent-bubble-ink`: `#FFFFFF`

### 2.3 富卡片（Approval / Tool Cards）专属令牌

| 变量 | 浅色模式 | 暗色模式 | 说明 |
| :--- | :--- | :--- | :--- |
| `--grok-bot-rich-surface` | `#FFFFFF` | `#262626` | 审批卡片实体底面 |
| `--grok-bot-rich-ink` / `2` / `3` / `4` | `#1C1C1C` / `68%` / `56%` / `40%` | `#F2F2F2` / `68%` / `52%` / `36%` | 卡片内四级文字阶梯 |
| `--grok-bot-rich-ring` | `#1C1C1C1F` | `#FFFFFF1A` | `0.5px` 外环描边 |
| `--grok-bot-rich-divider` | `#1C1C1C14` | `#FFFFFF14` | 卡片内部横线 |
| `--grok-bot-rich-hairline` | `#1C1C1C0F` | `#FFFFFF12` | 超细分割线 |
| `--grok-bot-rich-shadow` | `#1C1C1C09` | `#0000004D` | 底部柔影 |
| `--grok-bot-rich-primary` / `-hover` | `#1C1C1C` / `#363636` | `#F2F2F2` / `#DCDCDC` | 审批主按钮（如 `Send it` / `Approve`） |
| `--grok-bot-rich-on-primary` | `#FCFCFC` | `#1C1C1C` | 主按钮文字 |
| `--grok-bot-rich-fill` / `-hover` | `#1C1C1C0F` / `#1C1C1C1A` | `#FFFFFF12` / `#FFFFFF1C` | 次按钮（如 `Review first` / `Edit`） |

### 2.4 官方 Bot 角色头像（`.grok-bot-mark`）色板

实测自页面所有几何 Blob SVG 头像 `.grok-bot-mark__head` 的 `fill` 值，眼睛 `.grok-bot-mark__eye` 为纯白双竖胶囊（在纯白背景或会议深色瓷砖下自动反色）：

| 官方示例 Bot / 角色 | 实测 Fill 色值 | 形态特征 |
| :--- | :--- | :--- |
| **Launch Bot** | `#54B9A6` (`rgb(84, 185, 166)`) | 青绿圆形微倾软体 Blob |
| **Data Bot** | `#885CF5` (`rgb(136, 92, 245)`) | 蓝紫圆角斜置方块 Blob |
| **Media Bot** | `#EB4699` (`rgb(235, 70, 153)`) | 玫粉花瓣云朵 Blob |
| **Design Bot** | `#3C82F6` (`rgb(60, 130, 246)`) | 亮蓝四叶十字星 Blob |
| **Copy Bot** | `#5BC67A` (`rgb(91, 198, 122)`) | 翠绿四瓣圆润 Blob |
| **Expense Bot** | `#ED712E` (`rgb(237, 113, 46)`) | 暖橙斜置豆荚 Blob |
| **Support Bot** | `#2A92FE` (`rgb(42, 146, 254)`) | 天蓝双圆胶囊 |
| **Expense Manager / SEO** | `#00C972` (`rgb(0, 201, 114)`) | 碧绿水滴/六边形 |
| **Payment Bot / Tradbot** | `#A97EFE` (`rgb(169, 126, 254)`) | 浅紫圆角方块 |
| **dr eggbot**（创作者） | `#EA4045` (`rgb(234, 64, 69)`) | 正红水滴形 |
| **备用色阶** | `#F19D38`（琥珀黄）、`#97683D`（棕） | 自定义 Bot 可选外观 |

---

## 3. 字体体系与排版阶梯（实测提取）

### 3.1 官方 `@font-face` 字体族

| 用途 | 字体族 | 字重范围 | 备注与复刻回退建议 |
| :--- | :--- | :--- | :--- |
| 品牌/UI 正文主力无衬线 | `xVf` (`XVF_Variable`) | `200 – 800` (Variable) | 官网全局主力字体；复刻可用 `Inter` / `Geist` / `system-ui` |
| 展示标题字体 | `cursorDisplay` | `500` | 与 Cursor 体系同源；复刻可用 `Inter` / `SF Pro Display` |
| 桌面客户端正文 | `CursorGothic` / `--font-system` | `400` | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif` |
| 等宽代码/终端/数据 | `GeistMono` (`GeistMono_Variable`) | `100 – 900` (Variable) | 终端输出、快捷键角标、计时器、参数标签 |
| 图标字体 | `CursorIcons16` | `normal` | 16px 线性微图标（复刻可用 `lucide-react` 1.5px 描边替代） |

### 3.2 字号、字重、行高与字距阶梯

| 层级 | 字号 | 字重 | 行高 | 字距 | 适用元素 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 产品页 Hero H1 | `68px` | `525` | `69.36px` (`1.02`) | `-0.68px` (`-0.01em`) | 展示页主标题 |
| 产品页 Section H2 | `52px` / `34px` | `525` | `1.05` / `1.15` | `-0.52px` (`-0.01em`) | 章节标题 |
| 功能卡 H3 | `24px` | `500` | `27.6px` (`1.15`) | `-0.12px` | Bento 卡片标题 |
| 营销正文 P | `18px` | `400` | `30px` (`1.67`) | `normal` | 长段落说明 |
| 客户端对话正文 / Composer | `14px` | `400` | `20px` (`1.43`) | `-0.15px` | 聊天消息、输入框、Bot 列表名 |
| 客户端控件 / `Share` / 标签 | `13px` | `500` | `18px` / `20px` | `normal` | 标题栏按钮、章节 Eyebrow、置顶 Bot 名 |
| 紧凑 UI 大号 (`--text-product-lg`) | `13px` (`0.8125rem`) | `400–500` | `1.38` | `normal` | 面板次级标题、审批卡片标题 |
| 紧凑 UI 基准 (`--text-product-base`) | `12px` (`0.75rem`) | `400` | `1.33` | `normal` | 侧栏消息摘要、时间戳、状态徽标 |
| 紧凑 UI 小号 (`--text-product-sm`) | `11px` (`0.6875rem`) | `400–500` | `1.27` | `0.01em` | `Needs your OK` Eyebrow、快捷键键帽 |

---

## 4. 布局架构、像素尺寸、圆角、阴影与毛玻璃

### 4.1 桌面端整体三栏窗口拓扑（1440×900 基准）

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ● ● ●    [Q] [+] │            (● Launch Bot)                [Share]  [🖥]   │  ← 顶栏高 44px（macOS 红绿灯 inset 52px）
├──────────────────┼──────────────────────────────────────┬────────────────────┤
│  Bot Roster      │  Teammate 对话主画布                  │  Cloud Computer    │
│  侧边栏 280px     │  (flex-1，可读内容最大宽 720–760px)   │  检视器 (可折叠)    │
│  (可拖拽缩放)     │                                      │  默认 380–460px    │
│  ┌────┬────┬────┐│          Friday 7:48 AM              │  [Browser|Term|FS] │
│  │ L  │ D  │ M  ││  ┌──────────────────────────────┐    │  ● You're in ctrl  │
│  └────┴────┴────┘│  │ Agent 消息气泡 (左对齐)       │    │  ┌──────────────┐  │
│  ● Design Bot    │  └──────────────────────────────┘    │  │  实时远程画面  │  │
│  ● Copy Bot      │             ┌──────────────────┐     │  │  + 录制教学    │  │
│  ● Expense Bot   │             │ 用户墨黑气泡      │     │  └──────────────┘  │
│                  │             └──────────────────┘     │                    │
│                  │  ┌────────────────────────┐          │  底栏：             │
│                  │  │ Needs your OK (审批卡)  │          │  [Teach a task]    │
│                  │  │ [Send it] [Review first]│          │  [接管/归还控制]   │
│                  │  └────────────────────────┘          │                    │
│ ──────────────── │  ┌────────────────────────────────┐  │                    │
│ [AS] Armand S.   │  │ [+] Message Launch Bot...  [🎙] │  │                    │
└──────────────────┴──┴────────────────────────────────┴──┴────────────────────┘
```

### 4.2 精确尺寸表（实测 + 生产变量）

| 区域 / 组件 | 实测 / 规范尺寸 | 圆角 / 描边 / 备注 |
| :--- | :--- | :--- |
| 官网演示桌面窗容器 (`.baby-grok-bot`) | `1134×660px`（实际客户端随窗口自适应，推荐最小 `960×640px`） | `border-radius: 24px` (`rounded-3xl`)；窗口浮影见 4.3 |
| 左侧 Bot Roster 侧栏 (`--grok-bot-sidebar-width`) | `280px`（支持 `cursor-col-resize` `12px` 宽热区拖拽缩放，`220px–360px`） | 右侧 `1px` 分隔线 `--grok-bot-sidebar-separator` |
| 窗口工具栏高 (`--grok-bot-toolbar-height`) | `44px` | 顶部悬浮，底部渐隐或毛玻璃衬底 |
| macOS 交通灯避让 (`--grok-bot-titlebar-inset`) | `52px` | 仅 macOS 窗口左上方留白，3 颗 `12px` 圆点 |
| 侧栏右上圆形操作按钮（搜索 / 新建 Bot） | `36×36px` | `9999px` 正圆，白底 `#FCFCFC`，`inset 0 0 0 0.5px` + `0 1px 2px #0000000F` |
| 置顶 Bot 瓷砖 (`.baby-grok-bot-pinned-tile`) | `82×92px`（3 列等分网格） | `border-radius: 12px`，`padding: 6px 8px 4px`，`gap: 6px` |
| Bot 头像尺寸层级 | 置顶瓷砖 `48–52px` / 列表行 `32px` / 顶栏药丸 `20px` / 输入提及 `18px` | SVG `.grok-bot-mark` 矢量等比缩放 |
| `Share` 药丸按钮 (`.baby-grok-bot-share`) | 高 `30px`（演示中宽 `61px`） | `padding: 0 12px`，`border-radius: 9999px`，`1px rgba(28,28,28,0.08)` |
| 居中 Bot 标题药丸 | 高 `32–34px` | `border-radius: 9999px`，毛玻璃 `blur(28px) saturate(165%)` |
| 底部 Composer 输入胶囊 | 宽自适应（演示输入框 `724px`），高 `48px`（多行自动撑高至 `180px`） | `border-radius: 24px`（胶囊），左右内嵌 `32px` 圆形 `+` 与 `🎙` / `↑` 发送按钮 |
| 右侧 Cloud Computer 检视器 `[资料补全]` | `380–460px`（可拖拽至 `50%` 窗宽，支持一键全屏展开） | 内部包含浏览器/终端/文件树 3 个切换视图 |
| 侧栏底部用户资料栏 | 高 `52px` | `28px` 圆形首字母头像（如 `AS`）+ 用户名 + 设置/账户入口 |
| Explore 左侧导航栏（参照 `grok.com/explore`） | `240–260px` | 顶部 logo + 折叠图标 + `New chat` 药丸 + 导航项 + 底部登录卡 |

### 4.3 圆角、阴影与毛玻璃（Backdrop Filter）规范

- **圆角阶梯**（实测 CSS 变量）：
  - `--radius-2xs`: `2px` ｜ `--radius-xs`: `4px` ｜ `--radius-sm`: `4px`
  - `--radius-md`: `6px` ｜ `--radius-lg`: `8px` ｜ `--radius-xl`: `12px`（置顶瓷砖、菜单项）
  - `--radius-2xl`: `16px`（审批卡片、功能面板） ｜ `--radius-3xl`: `24px`（桌面外窗、输入胶囊）
  - 药丸/圆形按钮：`9999px`
- **阴影阶梯**（实测生产 CSS）：
  - **浮动窗口** (`.baby-grok-bot-window-float`)：`0 14px 40px rgba(0, 0, 0, 0.16), 0 0 0 0.5px rgba(0, 0, 0, 0.05)`
  - **指令/提及浮层** (`.baby-grok-bot-compose-popover` / `-mention-popover`)：`0 1px 2px rgba(0, 0, 0, 0.06), 0 14px 36px -10px rgba(0, 0, 0, 0.28)`
  - **审批卡片** (`.baby-grok-bot-approval`)：`0 0 0 0.5px var(--grok-bot-rich-ring), 0 2px 8px var(--grok-bot-rich-shadow)`
  - **云电脑视窗外壳** (`.baby-grok-bot-screen-shell__surface`)：`0 20px 52px -16px rgba(0, 0, 0, 0.35)`
  - **未读红点外描环** (`.baby-grok-bot-unread-dot`)：`0 0 0 2px var(--grok-bot-bg-elevated)`
  - **搜索/新建圆形按钮**：`inset 0 0 0 0.5px var(--grok-bot-border-default), 0 1px 2px rgba(0, 0, 0, 0.06)`
- **毛玻璃阶梯**（实测生产 CSS）：
  - 营销页顶部 Sticky Header：`rgba(248, 248, 246, 0.92)` + `blur(12px)`
  - `--grok-bot-agent-title-backdrop-filter`：浅色 `blur(28px) saturate(165%)` ｜ 暗色 `blur(28px) saturate(150%)`
  - `--grok-bot-top-glass-backdrop-filter`：`blur(24px) saturate(120%)`
  - `--grok-bot-raised-backdrop-filter`：`blur(20px) saturate(160%)`
  - `--grok-bot-glass-backdrop-filter`：`blur(80px) saturate(180%)`
- **间距基准**：`4px` 栅格（`4 / 6 / 8 / 12 / 16 / 20 / 24 / 32px`）；消息气泡竖向间距 `8–12px`（同发送者连续消息 `4px`）；侧栏行水平内边距 `12px`，竖向内边距 `8px`。

---

## 5. 桌面端全量模块与组件清单

### 5.1 左侧 Bot Roster 侧边栏（实测）
1. **顶部操作区**：macOS 交通灯 + 圆形 **搜索按钮**（`Cmd/Ctrl+K`）+ 圆形 **`+` 新建 Bot 按钮**（`Cmd/Ctrl+N`）。
2. **置顶 Bot 网格（Pinned Grid）**：3 列等宽瓷砖（官方示例：`Launch Bot`、`Data Bot`、`Media Bot`），大号 Blob 头像居中 + 底部单行名称，激活态渲染 `--grok-bot-sidebar-selected` 圆角底板（`12px`）。
3. **常规 Bot 列表（Stacked Rows）**：单行含 `32px` Blob 头像 + 名称 + 单行截断最新消息摘要（官方示例：`Design Bot`、`Copy Bot`、`Expense Bot`），可选未读圆点（带 `2px` 背景色描边环）。
4. **底部账户与连接区**：`AS`（Armand Segall）圆形首字母头像 + 名称；`[资料补全]` 点击可进入 Settings、Connect apps（Gmail/Slack/GitHub/Notion/Linear/MCP）与团队切换。

### 5.2 主区域 Teammate 对话流与多任务切换（实测）
1. **悬浮顶栏**：居中毛玻璃药丸（显示当前 Bot 微缩头像 + 名称，点击打开 **Details / Routines 详情抽屉** `[资料补全]`）；右侧 `Share` 药丸按钮与 `[资料补全]` 云电脑面板开关按钮。
2. **时间戳分割**：居中弱灰文本（如 `Friday 7:48 AM`）。
3. **消息类型矩阵**：
   - **Agent 文本气泡**：左对齐，最大宽 `72%–78%`，浅灰暖底 `#1010000A`，圆角 `18px`，支持行内蓝色 `@提及` 链接（如 `@Benji`、`@Lena`）与团队协同转发。
   - **User 文本气泡**：右对齐，浅色纯墨黑底 `#111110` 白字，暗色暖白底 `#ECECE8` 墨黑字，圆角 `18px`。
   - **实时进行态行（Pending Row）**：`16px` 旋转环 + Bot 剪影 + `Drafting` / `Thinking` / `Working` 渐显文字。
   - **执行回执卡片（Action Receipt）**：紧贴气泡下方的紧凑清单气泡，逐项带翠绿 `✓` 动效图标（如 `✓ Product page → updated to 40 hours`、`✓ Press kit → refreshed with the new spec`）。
   - **主动倡议清单卡（Proactive List）**：Bot 主动汇总 upcoming 工作（如 `Sales Bot 8:02 AM` + 绿勾账号列表）。
   - **多选提问/澄清卡（Choice Card）**：样式类名 `.baby-grok-bot-choice-option` / `-input` / `-confirm`。
4. **内嵌审批卡片（Approval Card / `Needs your OK`）**（实测 + `[资料补全]`）：
   - 独立白底卡片（暗色 `#262626`），`0.5px` 外环 + 轻投影，圆角 `16px`。
   - 结构：弱字 Eyebrow `Needs your OK` → 加粗标题 `Retail shelf cards · v3` → 副标题 `Battery life updated to 40 hours · Print vendor` → 底部按钮组：主黑药丸 `Send it`（或 `Approve` / `Allow once`）+ 描边次药丸 `Review first`（或 `Edit` / `Deny` / `Always allow`）。
   - **超时机制 `[资料补全]`**：无人值守 Routine 触发的审批卡默认 `30 分钟` 未响应自动过期并暂停流程。
5. **底部 Composer 输入胶囊**（实测）：
   - 左侧 `+` 圆形附件/技能/指令菜单按钮。
   - 中间输入区（占位符 `Message Launch Bot`，输入 `/` 唤起命令与技能浮层，输入 `@` 唤起人员/Bot 提及浮层 `.baby-grok-bot-mention-popover`）。
   - 右侧圆形按钮：空输入态为黑色 **麦克风听写按钮**（`Cmd/Ctrl+D`），有文本态切换为 **上箭头发送按钮**（暗色截图可见白底黑箭头）。

### 5.3 右侧 Cloud Computer 云电脑实时检视器（实测局部 + `[资料补全]`）
- **核心概念**：每个用户拥有一台持久运行（7×24h）的云端虚拟 Linux 电脑，该账号下所有 Bot 共享文件系统与登录态 Cookie，但**每个 Bot 拥有独立虚拟屏幕**。
- **标题栏**：`Computer` 标题 + 语义控权状态胶囊（如琥珀底 **`• You're in control`**，Bot 操作时切换为 `Working`），右侧 `[资料补全]` 提供全屏放大、刷新、关闭按钮。
- **三合一视图标签 `[资料补全]`**：
  1. **Browser 实时浏览器**：显示远程域名条（如 `acme.zendesk.com`），实时视频/帧流展示点击、滚动、填表；含**动态光标标签**（`You` 黑色药丸光标标签；Bot 操作时使用 `.baby-grok-bot-portal-agent-cursor` 轨迹动画）。遇登录/2FA 时交由用户手动接管输入密码，凭据永不离开会话。
  2. **Terminal 实时终端**：`GeistMono` 等宽字显示实时 Shell 命令执行流、ANSI 绿/红高亮、命令耗时与可折叠输出。
  3. **Filesystem 文件树**：浏览 Bot 下载、生成、修改的文档与产物，支持快速预览与下载到本地。
- **Teach a task（录屏教学）覆盖层**（实测）：
  - 视口四周出现红色录制边框。
  - 顶部状态条：`Weekly Reporting is watching and learning` + 实时红点计时器 **`● 0:01`**（等宽数字）+ `×` 结束按钮。
  - 最长录制 `10 分钟`（不录麦克风音频，仅采集视觉点击与 DOM 变化），结束后自动生成 **Draft Skill（技能草稿）** 供用户审校并绑定到 Routine。

### 5.4 Screen Selection「Point and Chat」屏幕选区注入浮层（`[资料补全]`）
- v1.11.1 引入的桌面端原生系统级功能（macOS / Windows / Linux），可由菜单栏或全局热键（如 macOS `Option+Space`）触发。
- **交互表现**：光标转为十字/瞄准选择态，半透明遮罩下高亮悬浮的屏幕窗口元素（Slack 线程、电子表格单元格区域、日历事件、报错日志），框选或点选后在选区旁弹出**紧凑毛玻璃浮层输入框**，携带截图与 OCR/上下文一键注入当前或指定 Bot 对话。

### 5.5 Routines 定时任务日历/时间轴与日志面板（`[资料补全]`）
- **入口**：点击对话顶栏 Bot 名称药丸 → **Details 抽屉 → Routines 标签**，或侧栏统一入口。
- **核心组成**：
  - **触发器配置**：按用户时区的 Cron 日历/周视图时间轴（如“每个工作日 08:00”）或外部事件触发（Webhook、Slack、GitHub、Linear 更新）。
  - **Routine 卡片**：名称、关联 Skill、上次运行状态（绿/黄/红圆点）、下次触发时间、启用/暂停 Toggle 开关。
  - **运行日志与审计轨（Audit Log vs Action Recording）**：
    - `Audit Log`：人类侧变更记录（配置修改、连接器授权、权限组变动）。
    - `Action Recording`：Bot 自主行为全量轨迹（工具调用、页面访问、审批卡、命令发送、消息派发），支持导出 CSV 或 OpenTelemetry 接入 SIEM。

### 5.6 快捷命令/搜索面板、新建与配置 Bot、设置弹窗（`[资料补全]` + 实测 Explore）
- **Quick Search / Command Palette（`Cmd/Ctrl+K`）**：居中浮层毛玻璃面板（阴影同 `.baby-grok-bot-compose-popover`），支持模糊搜索 Bot、历史消息、快捷命令与 `/` Skills。
- **核心快捷键汇总**：
  - `Cmd/Ctrl + K`：打开搜索/命令面板
  - `Cmd/Ctrl + N`：新建 Bot
  - `Cmd/Ctrl + D`：激活语音听写（Dictate）
  - `Cmd/Ctrl + L`：将选中文本注入当前对话或聚焦输入框
  - `Cmd/Ctrl + Shift + F`：全局搜索 Bot 与消息内容
  - `Cmd/Ctrl + /`：打开快捷键速查面板
  - `/`（输入框内）：打开技能与命令菜单
  - `@`（输入框内）：提及团队成员或协作 Bot
- **Explore / Marketplace 新建 Bot 面板**（实测 `grok.com/explore` → `Bots` 标签）：
  - 顶部搜索条 `Search by creator or bot name`（浅灰胶囊底）。
  - **Featured 推荐创作者矩阵**：4 列大号 Blob 头像（`dr eggbot`、`Overheard`、`Tradbot`、`Projects Manager`），右下角叠置圆形真人创作者头像徽标，标题与 Bot 主题色同色。
  - **From Grok Bot Team 列表**：双列列表（如 `Email Inbox Manager`、`Outbound Prospecting`、`SEO & AEO Desk`、`Haggle Bot`），右侧 `Add` 一键添加到桌面端 Roster。
- **Settings 设置弹窗（`[资料补全]`）**：左侧分类导航包含 Appearance（Light / Dark / System）、Connectors（OAuth / MCP 服务连接）、Memory（跨会话持久记忆管理与清理）、Skills（SOP 技能库）、Auto Review（高风险动作自动审核与自定义规则）、Teams（Owner / Manager / Collaborator 角色共享）与 Shared Computer / 时区配置。

### 5.7 会议协同与外部团队集成（实测）
- **Meetings**：Bot 可加入 Google Meet / Zoom / Teams 会议，在 3×2 视频网格中以**深炭底（`#1C1C1C`）+ 纯白无嘴双胶囊眼 Blob** 瓷砖出现。
- **Slack / Teams 频道协同**：Bot 带有 `APP` 标签，可在 `#invoices` 等频道里 `@AP Bot` 相互交接任务，人机过程全透明。

---

## 6. 微交互、状态切换与动效规格（实测 CSS Keyframes）

以下所有关键帧名称、时长与缓动曲线均直接提取自 `https://grok.com/product/bot` 生产样式表：

| 动效场景 | 关键帧 / 属性 | 时长 | Easing 曲线 | 视觉表现说明 |
| :--- | :--- | :--- | :--- | :--- |
| 通用悬停/底色过渡 | `background-color` / `color` / `border-color` / `opacity` | `0.12s` | `ease`（默认） | 侧栏行、置顶瓷砖、搜索/新建圆钮、审批卡按钮、选项 Hover |
| 顶栏边框/全局微动效 | `--duration` | `0.14s` / `0.20s` | `cubic-bezier(0.4, 0, 0.2, 1)` | 滚动时顶部 Header 分割线淡入 |
| 弹性退出标准曲线 | `--ease-out-spring` | 按组件 | `cubic-bezier(0.25, 1, 0.5, 1)` | 面板展开、抽屉滑出、浮层收起 |
| 头像颜色过渡 | `.grok-bot-mark__head` / `__eye` | `0.6s` | `ease` | 主题/角色切换时 `fill` 平滑过渡 |
| **消息气泡入场** | `baby-grok-bot-entry-enter` | `0.36s` | `cubic-bezier(0.22, 1, 0.36, 1)` | `opacity: 0, translateY(8px)` → `1, 0` |
| **消息落地微弹** | `baby-grok-bot-message-land` | `0.36s` | `cubic-bezier(0.2, 0, 0, 1)` | `translateY(8px) scale(var(--land-scale))` → `none` |
| **侧栏 Bot 行滑入** | `baby-grok-bot-row-enter` | `0.45s` | `cubic-bezier(0.22, 1, 0.36, 1)` | `opacity: 0, translateX(-10px)` → `1, 0` |
| **回执勾选弹出** | `baby-grok-bot-receipt-check` | `0.28s` | `cubic-bezier(0.22, 1, 0.36, 1)` | `opacity: 0, scale(0.4)` → `1, 1` |
| **待定状态文字浮现** | `baby-grok-bot-pending-label-in` | `0.35s` | `cubic-bezier(0.2, 0.8, 0.3, 1)` | `opacity: 0, translateY(5px)` → `1, 0` |
| **输入打字三点脉冲** | `baby-grok-bot-typing-dot` | `1.3s infinite` | `ease-in-out` | `opacity: 0.25` → `0.7`（25%）→ `0.25`（55%–100%） |
| **运行中旋转环** | `baby-grok-bot-spin` | `2.4s infinite` | `linear` | `rotate(0deg)` → `rotate(360deg)`（克制优雅低速旋转） |
| **云电脑 Agent 光标** | `baby-grok-bot-portal-agent-cursor` | `2.6s` | `cubic-bezier(0.4, 0, 0.2, 1)` | 沿多点路径平滑移动演示自主点击操作 |
| **富卡片/表情反应弹出** | `baby-grok-bot-rich-pop` / `-reaction-pop` | 约 `0.24s–0.3s` | `cubic-bezier(0.22, 1, 0.36, 1)` | `scale(0.6)` 或 `scale(0)` → `1` |
| **反应凹槽展开** | `baby-grok-bot-notch-open` | 约 `0.22s` | `ease-out` | `--grok-bot-reaction-notch: 0px` → `11.5px` |
| **呼吸与骨架屏** | `gc-breathe` / `gc-skeleton` | 约 `1.4s–1.8s` | `ease-in-out` / `linear` | 呼吸 `opacity: 0.15 ↔ 0.6`；骨架屏扫光 `background-position: 100% → 0` |

---

## 7. 全平台支持矩阵（实测 `grok.com/bot/download`）

| 平台 | 支持架构 / 安装包格式 |
| :--- | :--- |
| **macOS** | Apple Silicon / Intel（`.dmg`） |
| **Windows** | x64 安装包（页内自动识别当前设备并标注 `Your device`） |
| **Linux** | `.deb` / `AppImage` / `.rpm`（均提供 `x64` 与 `arm64`） |
| **iOS** | iPhone / iPad（App Store） |
| **Android** | Google Play |

---

## 8. 采集截图索引（1440×900 整窗无裁剪）

以下截图保存于本代理会话目录，可直接作为复刻视觉对齐基准：
- [grok-product-bot-1440x900.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-product-bot-1440x900.png)：官网首屏与桌面窗顶部
- [grok-bot-desktop-hero-window.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-bot-desktop-hero-window.png)：桌面客户端主窗（浅色模式 + Drafting 进行态）
- [grok-bot-desktop-hero-state2.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-bot-desktop-hero-state2.png)：桌面客户端主窗（回执卡片 + `Needs your OK` 审批卡片态）
- [grok-bot-desktop-hero-dark.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-bot-desktop-hero-dark.png)：桌面客户端主窗（`cursor-dark` 暗色模式）
- [grok-bot-cloud-computer-section.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-bot-cloud-computer-section.png)：主动倡议、云电脑 `You're in control`、录屏教学与会议网格
- [grok-bot-download-1440x900.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-bot-download-1440x900.png)：全平台下载矩阵页
- [grok-explore-bots-1440x900.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-explore-bots-1440x900.png)：Explore 市场 Bots 标签页（浅色模式）
- [grok-explore-bots-dark-1440x900.png](file:///C:/Users/AK-FMSB-0245/.gemini/antigravity/brain/c6182788-17a1-49d9-aa9e-c28784e617de/grok-explore-bots-dark-1440x900.png)：Explore 市场 Bots 标签页（暗色模式）
