# Replicate Anything · 复刻万物

1:1 交互产品复刻实验室。基于 `pnpm` Monorepo 构建统一官网与双案例工作台，完整收录 **Case 01: xAI Grok Bot** 与 **Case 02: Meta Muse**（实测版本 `Facebook.Muse 7.19`）两套桌面端 + 手机端应用、各自独立隔离的设计系统与跨端状态同步内核，并支持一键导出为 Google AI Studio 原生单包 Vite 工程。

## 目录结构

```text
.
├── apps/
│   ├── studio/               # @grok-bot/studio - 统一官网首页（src/landing/）+ 双案例同屏联调工作台（端口 5175）
│   ├── desktop/              # @grok-bot/desktop - Case 01: xAI Grok Bot 桌面端
│   ├── mobile/               # @grok-bot/mobile - Case 01: xAI Grok Bot 手机端（含 PWA manifest）
│   ├── muse-desktop/         # @muse/desktop - Case 02: Meta Muse 桌面端（端口 5176）
│   └── muse-mobile/          # @muse/mobile - Case 02: Meta Muse 手机端（端口 5177，含 PWA manifest）
├── packages/
│   ├── core/                 # @grok-bot/core - Grok Bot 状态 Store、种子数据、模拟器与单元测试
│   ├── design-system/        # @grok-bot/design-system - Grok Bot 设计令牌（--grok-bot-*）与基础组件
│   ├── muse-core/            # @muse/core - Meta Muse 状态 Store、中英双语、模拟器与单元测试
│   └── muse-design-system/   # @muse/design-system - Meta Muse 设计令牌（--muse-*）、毛玻璃样式与资源
├── scripts/
│   └── export-aistudio.mjs   # 统一版 Google AI Studio 单目录 npm + Vite 导出脚本
├── deploy/
│   └── nginx.conf.template   # 单容器五端同源 Nginx 路由与缓存配置
├── docs/                     # 规格说明与资源清单
│   ├── grok-bot-desktop-spec.md
│   ├── grok-bot-mobile-spec.md
│   ├── grok-bot-assets.json
│   ├── muse-desktop-spec.md
│   └── muse-mobile-spec.md
├── Dockerfile
├── cloudbuild.yaml
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## 核心组成

### 统一官网首页与双端联调 Studio（`@grok-bot/studio`）

- **官网首页（`/`，`src/landing/`）**
  - 独立命名空间 `.ra-landing` + `data-ra-theme="dark" | "light"`，提供 **Linear Obsidian** 深色与 **Anthropic Ivory** 浅色双主题切换（持久化至 `localStorage('ra-landing-theme-v1')`）
  - 1280px 贯穿全页 `1px` 建筑制图竖线、`72px` 吸顶毛玻璃导航栏、`28px` 大圆角活体产品舞台（可直接交互真实 `<DesktopApp embedded />` 与 `<MuseDesktopApp embedded />`）
  - 对称展示 **Case 01: xAI Grok Bot** 与 **Case 02: Meta Muse** 案例卡（支持按 `split` / `desktop` / `mobile` 直接拉起）、4 卡复刻工艺网格与架构指标带
- **双案例联调工作台（`?view=studio`）**
  - 支持查询参数直达：`?view=studio&app=grok|muse&mode=split|desktop|mobile`
  - `split` 同屏联调（左侧完整桌面端 + 右侧等比缩放 iPhone 16 Pro 实体样机），以及 `desktop` / `mobile` 单端 1:1 视图
  - 顶栏最左侧提供 `← 首页` 返回入口，语言切换同步驱动官网、Grok Bot 与 Meta Muse 三处 `locale` 实时一致

### Case 01: xAI Grok Bot（`@grok-bot/desktop` / `@grok-bot/mobile`）

- **桌面端**：左侧 Bot 列表（置顶/静音/新建/探索/设置/命令面板）、主对话流（富文本气泡/表态/选项/审批卡/输入器）、Cloud Computer 云电脑面板（标签页/场景/接管/模拟光标）、详情抽屉、Point & Chat 屏幕选区与会议弹窗
- **手机端**：`Bots` / `Threads` / `Activity` / `Settings` 4-Tab 导航、单 Bot 对话视图、移动端审批卡片、Cloud Computer 底部抽屉、推送通知横幅与离线提示
- **命名空间与同步**：样式隔离于 `--grok-bot-*`，通过同源 `BroadcastChannel` + `localStorage` 双端实时同步

### Case 02: Meta Muse（`@muse/desktop` / `@muse/mobile`）

- **桌面端**：68px 左侧导航栏覆盖 8 大模块（聊天、Spotlight 搜索 `Ctrl+K`、动态、点子、目标、Muse 互联、空间与媒体库、分屏创建），内置播客播放器、Secure VM 浏览器演示卡、Sentinel 权限确认卡、古典油画提示词工坊与 15 项设置弹窗
- **手机端**：仿 iPhone 状态栏与灵动岛留白、悬浮毛玻璃 5-Tab 导航、旁聊抽屉、语音波形输入、iOS 顶部推送横幅、移动端目标/互联/提示词工坊与设置面板
- **命名空间与同步**：样式隔离于 `--muse-*` 与 `.muse-*`，通过 `BroadcastChannel('muse-sync-v1')` + `localStorage('muse-replica-state-v1')` 实时双向同步

## 本地开发与构建

> 包管理器要求：`pnpm@11.3.0`

```bash
# 安装依赖
pnpm install

# 启动统一官网与双端联调 Studio（推荐，默认端口 5175）
pnpm dev:studio

# 单独启动 Case 01: xAI Grok Bot 桌面端 / 手机端
pnpm dev:desktop
pnpm dev:mobile

# 单独启动 Case 02: Meta Muse 桌面端 / 手机端（端口 5176 / 5177）
pnpm dev:muse-desktop
pnpm dev:muse-mobile

# 全量类型检查
pnpm typecheck

# 运行全部核心包单元测试（@grok-bot/core 与 @muse/core）
pnpm test

# 构建全部包与应用
pnpm build
```

## Google AI Studio 单包导出

将统一官网 + 双案例全量源码平铺导出为独立、零 `workspace:*` 依赖的标准 npm + Vite 工程（默认输出至 `D:\temp\grokbot-aistudio`）：

```bash
# 执行导出（可选参数：--source <仓库目录> --out <输出目录>）
node scripts/export-aistudio.mjs

# 进入导出目录安装并校验
cd D:\temp\grokbot-aistudio
npm install
npx tsc --noEmit
npm run build
```

导出包自动配置全部 `@grok-bot/*` 与 `@muse/*` 精确路径别名（`vite.config.ts` / `tsconfig.json`），合并双设计系统及各端独有 CSS，并保留 `metadata.json` 与 `vite --port=3000 --host=0.0.0.0` 启动脚本。

## Google Cloud Run 部署

项目内置单容器五端同源部署配置（基于 `nginx:1.27-alpine` 与两阶段 `Dockerfile`），所有端共享同一域名下的 `BroadcastChannel` 与 `localStorage`：

| 路由 | 应用 | 说明 |
| --- | --- | --- |
| `/` | Studio 官网与工作台 | 默认展示官网首页，支持 `?view=studio&app=muse|grok&mode=split|desktop|mobile` |
| `/desktop/` | Grok Bot Desktop | Grok Bot 独立桌面端视图（`/desktop` 自动 `301` 跳转） |
| `/mobile/` | Grok Bot Mobile | Grok Bot PWA 手机端应用（`/mobile` 自动 `301` 跳转） |
| `/muse-desktop/` | Meta Muse Desktop | Meta Muse 独立桌面端视图（`/muse-desktop` 自动 `301` 跳转） |
| `/muse-mobile/` | Meta Muse Mobile | Meta Muse PWA 手机端应用（`/muse-mobile` 自动 `301` 跳转） |
| `/healthz` | 健康检查 | 返回 `200 ok` |

```bash
# 命令行一键部署
gcloud run deploy grok-bot --source . --region asia-east1 --allow-unauthenticated --port 8080
```

持续部署可使用根目录 [cloudbuild.yaml](cloudbuild.yaml)（默认 `_REGION=asia-east1`、`_SERVICE=grok-bot`、`_REPO=grok-bot`）。本地开发不受子路径影响，容器构建时通过 `VITE_BASE_PATH` 动态注入。

## 规格说明索引

- [Grok Bot 桌面端规格说明](docs/grok-bot-desktop-spec.md)
- [Grok Bot 手机端规格说明](docs/grok-bot-mobile-spec.md)
- [Grok Bot 静态资源清单](docs/grok-bot-assets.json)
- [Meta Muse 桌面端规格说明](docs/muse-desktop-spec.md)
- [Meta Muse 手机端规格说明](docs/muse-mobile-spec.md)
