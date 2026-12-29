---
name: google-cloud-deploy
description: >-
  当用户要求将项目部署到 Google Cloud、GCP、Cloud Run 或 Google AI Studio Apps
  （*.ai.studio）时使用本技能，尤其适用于无绑卡免费托管、pnpm monorepo
  单包适配、GitHub OAuth 授权排坑及避免丢失已注册域名。
---

# Google Cloud & AI Studio 部署排坑指南

面向 `d:\fuke`（`Replicate Anything` Monorepo）及同类前端/全栈项目的 Google Cloud 部署决策树、单包导出规范与排坑清单。

## 1. 部署路径决策树

在动手前先核实：**账号是否已有 GCP 结算账号（Billing）** 以及 **项目构建形态**：

1. **个人无卡账号 / 希望 0 元免绑卡上 Google Cloud（优先默认）**：
   - **不要**直奔 `https://console.cloud.google.com/run/create`：原生 GCP 即使有免费额度与 $300 试用金，也会强制要求 **2SV 两步验证（MFA）+ 绑定信用卡开通 Billing**。
   - 直接走 **Google AI Studio Apps Starter Tier**（`https://aistudio.google.com/apps`）：
     - 免绑卡、免手动创建 GCP 项目；
     - 底层托管于 Google Cloud Run（每应用最多 1 实例，闲置自动缩容至 0），干净个人 Gmail 享最多 **10 个全栈应用位**及免费 **`https://<name>.ai.studio`** 二级域名（先到先得）；
     - 若账号历史上激活过 GCP 付费账单、属于 Workspace 账号或活跃历史不足，可能无法通过最终 `Publish` 时的资格校验。
2. **已有有效 GCP Billing，或强依赖自定义 `Dockerfile` / 多服务 / IAM / VPC**：
   - 走原生 **Google Cloud Run**：使用多阶段 `Dockerfile` + `deploy/nginx.conf.template`（注入 `${PORT}` 并配置 `absolute_redirect off`）+ `cloudbuild.yaml`，通过 GCP Console 绑定 GitHub 持续部署或 `gcloud run deploy --source .`。
   - 若不想在 GCP 绑卡且只需纯静态托管，可选备选：**Firebase Hosting Spark 免费版**（同属 Google 生态、免绑卡）或 **GitHub Pages / Cloudflare Pages**。
3. **本机插件环境说明**：
   - 若 Windows 本机 `.gemini` 缓存与配置目录映射在不同盘符，Marketplace 插件安装会报 `The system cannot move the file to a different disk drive`（跨盘 rename 限制）；Google Cloud / AI Studio 部署不强依赖安装该插件，直接通过浏览器或 CLI 完成即可。

## 2. Google AI Studio 单包 Vite 导出与实测规范

AI Studio 托管构建环境**不支持 `Dockerfile`、不支持 `pnpm workspace:*` Monorepo，也不支持导入非默认分支**（`Import from GitHub` 弹窗无分支选择器，粘贴 `/tree/<branch>` URL 会显示 `No matching repositories found`）。

**严禁直接导入主仓 `main`**（会导致 `npm install` 因 `workspace:*` 失败，或被 AI Studio 自动改写仓库代码并要求 Force push）：

1. **使用导出脚本平铺单包**：运行本仓库 [export-aistudio.mjs](../../../scripts/export-aistudio.mjs)，输出至临时目录（默认 `D:\temp\grokbot-aistudio`）：
   - 根目录直接具备：`index.html`、`package.json`（`"type": "module"`，脚本含 `"dev": "vite --port=3000 --host=0.0.0.0"` 与 `"build": "vite build"`，零 `workspace:*` 与 `pnpm` 字段）、`vite.config.ts`、`tsconfig.json`、`metadata.json`。
   - 将所有内部 `packages/*` 与 `apps/*` 源码平铺到 `src/`，跳过 `__tests__/`、`*.test.*` 与各子应用独立 `main.tsx`。
   - 在 `vite.config.ts` 的 `resolve.alias` 与 `tsconfig.json` 的 `paths` 中映射原包名：**更具体的子路径别名（如 `@pkg/styles`）必须排在父包别名（`@pkg`）之前**。
   - 合并 CSS 时剥离重复的 `@import "tailwindcss"` / `@source` / `@import "@.../styles/..."`，并确保：
     - Tailwind v4 自定义组件样式顶部显式锁定 `@layer theme, base, components, utilities;`，防止 Preflight 清空按钮背景/边框或组件类覆盖 `.hidden`；
     - 所有毛玻璃规则必须将 `-webkit-backdrop-filter` 写在标准 `backdrop-filter` **之前**（防止 Vite 8 / LightningCSS 压缩丢弃标准属性）。
2. **本地必须用真实 `npm` 实测通过再推送**（不要只跑 `pnpm`）：
   ```powershell
   npm install
   npx tsc --noEmit
   npm run build
   ```
   确认产物 CSS 完整保留 `backdrop-filter` 与核心样式命名空间（如 `.ios-glass`、`.muse-theme-root`、`.ra-landing`）。
3. **推至独立干净镜像仓的 `main` 分支**：
   - 将验证通过的单包（通过 `.gitignore` 排除 `node_modules/` 与 `dist/`）推送到独立空 GitHub 仓库（如 `vvake-ay/grokbot-aistudio`）的 `main` 分支，保持主仓 Monorepo 干净不受污染。

## 3. GitHub OAuth 授权与 XSRF 死循环自救

1. 在 `https://aistudio.google.com/apps` 点击输入框左下角 `+` → `Import from GitHub` → `Sign in to GitHub to continue`。
2. 提醒用户在弹出的 GitHub 授权页**立即**点击绿色 **`Install & Authorize`**（避免等待过久导致 XSRF token 过期），并建议勾选 **`All repositories`**（后续新建镜像仓立即可见，免二次重授）。
3. **若回调报错 `XSRF token is missing or invalid`**，且再次点击只跳转至 `https://github.com/settings/installations/<id>` 陷入死循环：
   - **根因**：GitHub 侧已安装 `Google AI Studio` App，但 AI Studio 侧因 XSRF 校验失败未拿到 Token，重登只打开管理页而不触发回跳。
   - **解法**：让用户在该 GitHub 管理页底部点击红色 **`Uninstall`** 卸载半连接状态，随后立即重走 `Sign in to GitHub to continue` → `Install & Authorize`；若内嵌浏览器弹窗仍因 Cookie/XSRF 分区失败，则在系统常规浏览器（Chrome / Edge）登录账号完成一次绑定即可全局生效。

## 4. 先 Launch 预览再 Publish 与版本更新防丢域名红线

1. **导入后先 `Launch` 预览，再点 `Publish`**：
   - 刚导入仓库就立即点击 `Publish`，容易因工作区容器与预览尚未初始化而触发 `CreateCloudRunService` 返回 **`HTTP 404 NOT_FOUND`**（`Requested entity was not found.`）。
   - 务必先点击右侧 **`Launch`** 按钮确认预览 Vite 正常启动渲染（或待内置助手完成构建校验），再点击右上角 **`Publish`**。
2. **免绑卡发布与公网核验**：
   - 点击 `Publish` → 按 Starter Tier 流程推进（如遇任何绑卡/付款窗口立即停止并交由用户）→ 展开 **`Free .ai.studio URL`** → 依次校验目标子域名及备选 → `Continue with free URL` → `Publish your app`。
   - 发布完成后**必须实际打开最终 `https://<name>.ai.studio/`** 核验 HTTP 200、首屏渲染与核心交互（桌面/手机双端视图、中英文切换等），确认无白屏报错。
3. **后续更新版本红线（严禁删旧站丢域名）**：
   - AI Studio 当前 `Settings → GitHub` 仅支持向 GitHub Push / Force push，**不支持从 GitHub Pull 拉取更新**。
   - 升级版本时**严禁擅自删除或 Unpublish 已抢注的 `.ai.studio` 应用**；应先更新单包镜像仓 `main` 分支，再在 AI Studio 新导入新版并发布到新子域名（或经用户明确确认后再调整旧域名绑定）。
