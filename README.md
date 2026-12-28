# Grok Bot 复刻项目（Desktop / Mobile / Studio）

基于 `pnpm` Monorepo 构建的 **Grok Bot** 双端 1:1 复刻工程，包含 macOS 桌面端、iPhone 手机端、共享状态与跨标签页同步内核、设计系统，以及用于双端同屏联调的 Studio 控制台。

## 目录结构

```text
.
├── apps/
│   ├── desktop/              # @grok-bot/desktop - 桌面端应用
│   ├── mobile/               # @grok-bot/mobile - 手机端应用（含 PWA manifest）
│   └── studio/               # @grok-bot/studio - 双端同屏联调控制台（内置 iPhone 样机）
├── packages/
│   ├── core/                 # @grok-bot/core - 共享状态 Store、种子数据、模拟器与单元测试
│   └── design-system/        # @grok-bot/design-system - 设计令牌、玻璃质感样式、动效与基础组件
├── docs/                     # 规格说明与资源清单
│   ├── grok-bot-desktop-spec.md
│   ├── grok-bot-mobile-spec.md
│   └── grok-bot-assets.json
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## 核心功能

### 桌面端 (`apps/desktop`)
- 侧边栏 Bot 列表（置顶、静音、新建 Bot、探索模板、设置与命令面板）
- 主对话工作区（富文本消息气泡、表态反应、选项交互、审批卡片、输入器与 Toast 提示）
- Cloud Computer 云电脑面板（标签页/场景切换、接管控制、模拟代理光标操作）
- Bot 详情抽屉（记忆清理、定时任务与配置查看）
- Point & Chat 截图圈选覆盖层与多人会议弹窗（`MeetingModal`）
- 支持独立运行与嵌入 Studio 运行，随全局主题实时切换

### 手机端 (`apps/mobile`)
- 顶层 4-Tab 导航：`Bots`、`Threads`、`Activity`、`Settings`
- 单 Bot 对话视图（移动端消息输入器、审批卡片、推送通知横幅）
- Cloud Computer 底部抽屉与 Explore Bots 模板面板
- 仿原生状态栏与离线状态提示，默认首屏展示 `Sales Outbound` 对话页

### 双端联调 Studio (`apps/studio`)
- `split` 同屏联调视图（左侧桌面端 + 右侧等比缩放 iPhone 样机），以及单端切换
- 顶部工具栏控制视图模式与手机样机外框开关
- 通过 `@grok-bot/core` 的 `BroadcastChannel` + `localStorage` 机制实现跨标签页与双端实时状态同步

## 开发与构建命令

> 包管理器要求：`pnpm@11.3.0`

```bash
# 安装依赖
pnpm install

# 启动双端联调 Studio（推荐）
pnpm dev:studio

# 单独启动桌面端
pnpm dev:desktop

# 单独启动手机端
pnpm dev:mobile

# 全量类型检查
pnpm typecheck

# 运行核心包单元测试
pnpm test

# 构建全部包与应用
pnpm build
```

## 规格说明索引

- [桌面端规格说明](docs/grok-bot-desktop-spec.md)
- [手机端规格说明](docs/grok-bot-mobile-spec.md)
- [静态资源清单](docs/grok-bot-assets.json)
