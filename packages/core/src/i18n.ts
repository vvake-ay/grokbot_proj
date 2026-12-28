import { useGrokBotStore } from './store';
import type { Locale } from './types';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'zh-CN'] as const;

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  'zh-CN': '简体中文',
};

/**
 * Complete exact translation dictionary covering all seed strings in `seedData.ts`
 * as well as common UI/status labels returned from `@grok-bot/core`.
 */
export const ZH_TEXT_MAP: Readonly<Record<string, string>> = {
  // === Common / Timestamps / Dates ===
  'Just now': '刚刚',
  Today: '今天',
  Yesterday: '昨天',
  Pending: '待处理',
  Paused: '已暂停',
  Scheduled: '已排期',
  'Event-driven': '事件触发',
  'Just recorded': '刚刚录制',
  Expired: '已过期',
  You: '你',
  Bot: 'Bot',
  'Cloud Computer': '云端电脑',
  'Connected via desktop': '已通过桌面端连接',
  'Grok Bot Team': 'Grok Bot 团队',
  'Featured': '精选推荐',
  'From Grok Bot Team': '来自 Grok Bot 团队',

  // Months (createdAt)
  'Mar 05': '3月5日',
  'Mar 09': '3月9日',
  'Mar 10': '3月10日',
  'Mar 12': '3月12日',
  'Mar 14': '3月14日',
  'Mar 18': '3月18日',
  'Mar 20': '3月20日',
  'Mar 21': '3月21日',

  // === Sections ===
  Pinned: '已置顶',
  'Team Bots': '团队 Bot',
  'Revenue & Ops': '营收与运营',

  // === Origin Tags ===
  'Synced · macOS': '已同步 · macOS',
  'From Slack': '来自 Slack',
  'From iPhone': '来自 iPhone',

  // === Bots: Role / Description / Preview / WorkingLabel ===
  // Launch Bot
  'Product launch coordinator': '产品发布协调官',
  'Keeps product specs, press kits, launch emails, and retail print collateral aligned.':
    '保持产品规格、媒体资料包、发布邮件与零售印刷物料高度一致。',
  'Needs OK · Retail shelf cards · v3': '待审批 · 零售货架卡 · v3',
  'Pendel Arc final battery rating is 40 hours (updated from 32 hours).':
    'Pendel Arc 最终续航标定为 40 小时（由 32 小时更新）。',
  'Print vendor requires sign-off before releasing v3 shelf card PDFs.':
    '印刷商要求在发布 v3 货架卡 PDF 前完成人工签核。',
  'Coordinate launch email timing with @Benji and press embargo with @Lena.':
    '与 @Benji 协调发布邮件时间，并与 @Lena 对齐媒体解禁时间。',
  'Sync spec changes': '同步规格变更',
  'Propagates hardware spec updates across product page, press kit, and retail collateral.':
    '将硬件规格更新同步至产品页、媒体资料包与零售物料。',
  'Diff updated spec sheet against published pages': '对比更新后的规格表与已发布页面',
  'Update staging product page & press kit markdown': '更新预发产品页与媒体资料包 Markdown',
  'Queue print vendor approval card for human OK': '生成印刷商审批卡等待人工确认',
  'Launch readiness digest': '发布就绪摘要',
  'Summarizes open launch blockers across Design, Copy, and Media.':
    '汇总设计、文案与媒体各线尚未解除的发布阻塞项。',
  'Collect latest status from Design Bot, Copy Bot, and Media Bot':
    '收集 Design Bot、Copy Bot 与 Media Bot 的最新状态',
  'Highlight pending approvals nearing 30m timeout': '标记接近 30 分钟超时的待审批项',

  // Data Bot
  'Weekly reporting analyst': '周报数据分析师',
  'Pulls KPI dashboards, validates funnel anomalies, and learns reporting flows from screen demos.':
    '拉取 KPI 看板、校验漏斗异常，并通过屏幕演示学习报表流程。',
  'Aggregating Q4 funnel': '正在汇总 Q4 漏斗',
  'Weekly Reporting · 14.2% activation lift': '每周报表 · 激活率提升 14.2%',
  'Board deck uses UTC week boundaries starting Monday 00:00.':
    '董事会简报统一采用 UTC 自然周边界（周一 00:00 起）。',
  'Highlight cohorts with >5% WoW variance in activation or retention.':
    '标出激活率或留存率环比波动超过 5% 的用户群组。',
  'Weekly Reporting': '每周报表',
  'Exports conversion funnel, checks cohort deltas, and posts executive snapshot.':
    '导出转化漏斗、校验群组变化，并发布管理层摘要快照。',
  'Open analytics dashboard and filter last 7 days': '打开分析看板并筛选近 7 天数据',
  'Compare activation & net revenue retention vs prior week': '对比本周与上周的激活率及净收入留存',
  'Draft executive summary note for #leadership': '为 #leadership 起草管理层摘要说明',

  // Media Bot
  'Launch film & press assets': '发布影片与媒体素材',
  'Manages Pendel Arc cutdowns, captions, thumbnails, and press embargo asset drops.':
    '管理 Pendel Arc 剪辑版、字幕、封面及媒体解禁素材交付。',
  '30s launch cutdown exported in 4K': '30 秒发布剪辑版已导出 4K',
  'Hero launch reel uses warm alabaster title cards with GeistMono specs.':
    '主发布影片使用暖雪花石膏色片头卡与 GeistMono 规格字体。',
  'Deliver both 16:9 keynote master and 9:16 vertical social cut.':
    '同时交付 16:9 发布会母版与 9:16 竖屏社媒剪辑版。',
  'Refresh press kit bundle': '更新媒体资料包',
  'Packages updated renders, logo vectors, and captioned cutdowns.':
    '打包最新渲染图、Logo 矢量文件与带字幕剪辑版。',
  'Verify latest render checksums in cloud workspace': '在云端工作区校验最新渲染文件校验和',
  'Rebuild press-kit-v3.zip and refresh download link': '重新构建 press-kit-v3.zip 并刷新下载链接',

  // Design Bot
  'Design systems & spec QA': '设计系统与规范 QA',
  'Reviews PRDs, audits design tokens, and flags spacing or contrast drift before ship.':
    '审阅 PRD、审计设计 Token，并在上线前标记间距或对比度偏移。',
  'I reviewed the PRD and left notes on the spec tokens':
    '我已审阅 PRD，并在规范 Token 处留下了批注',
  'Default canvas uses warm alabaster (#F8F8F6) with hairline 0.5px rings.':
    '默认画布使用暖雪花石膏色（#F8F8F6）与 0.5px 极细描边。',
  'Primary CTA buttons invert cleanly between light (#111110) and cursor-dark (#F0F0F0).':
    '主 CTA 按钮在浅色（#111110）与暗黑（#F0F0F0）主题间干净反色。',
  'Audit spec tokens': '审计规范 Token',
  'Compares PRD screenshots against design token definitions.':
    '将 PRD 截图与设计 Token 定义进行逐项比对。',
  'Parse PRD deltas': '解析 PRD 变更项',
  'Map color & radius mismatches': '映射色彩与圆角差异',
  'Post clarification choices': '发出确认选项卡片',

  // Copy Bot
  'Brand & launch copywriter': '品牌与发布文案',
  'Refines launch emails, shelf headlines, and release notes in concise product voice.':
    '以克制凝练的产品语调润色发布邮件、货架标题与更新日志。',
  'I updated all the launch emails and shelf headlines':
    '我已更新所有发布邮件与货架标题',
  'Avoid exclamation marks and hype adjectives in retail shelf headlines.':
    '零售货架标题中避免使用感叹号和夸张形容词。',
  'Keep battery claim phrasing crisp: "40 hours on a single charge."':
    '保持续航表述简洁：「单次充电续航 40 小时。」',
  'Launch copy pass': '发布文案通校',
  'Synchronizes headline phrasing across email, web, and print cards.':
    '在邮件、网页与印刷卡片之间同步标题表述。',
  'Load updated product spec': '加载最新产品规格',
  'Rewrite affected headlines': '重写受影响的标题',
  'Check length limits': '校验字数长度限制',

  // Expense Bot
  'AP & receipt reconciliation': '应付账款与票据核对',
  'Matches vendor invoices against POs, tracks missing receipts, and prepares close summaries.':
    '将供应商发票与采购单核对，跟踪缺失收据并生成结账摘要。',
  'I found 7 receipts missing from Q4 invoices':
    '我在 Q4 发票中发现 7 张缺失收据',
  'Flag any vendor invoice exceeding PO amount by more than $250.':
    '标记超出采购单金额超过 $250 的任意供应商发票。',
  'Group Q4 close reminders by vendor owner before Friday noon.':
    '在周五中午前按供应商负责人分组发送 Q4 结账提醒。',
  'Match Q4 invoices': '核对 Q4 发票',
  'Cross-checks incoming vendor PDFs against approved purchase orders.':
    '将新收到的供应商 PDF 发票与已审批采购单交叉核对。',
  'Fetch latest invoice attachments': '拉取最新发票附件',
  'Compare totals & PO IDs': '比对总额与采购单号',
  'List missing receipts': '列出缺失收据清单',

  // Sales Outbound
  'Outbound prospecting & follow-up': '外呼拓客与邮件跟进',
  'Researches high-fit accounts, drafts concise follow-up emails, and waits for your OK before sending.':
    '筛选高匹配度客户、起草简洁跟进邮件，并在发送前等待你的确认。',
  'Needs OK · Send email · Pendel prospect batch': '待审批 · 发送邮件 · Pendel 潜在客户批次',
  'Keep outbound emails under 45 words and sign off as "— Sam".':
    '将开发信控制在 45 词以内，并统一署名「— Sam」。',
  'Always ask before sending more than 5 emails in a single batch.':
    '单批次发送超过 5 封邮件前必须请求人工确认。',
  'Overnight outbound batch': '夜间外呼批次',
  'Prepares tailored drafts for top 10 ICP accounts and queues morning approval.':
    '为前 10 家目标客户准备定制草稿，并在早间排队等待审批。',
  'Score CRM leads updated in last 24h': '评估过去 24 小时更新的 CRM 线索',
  'Draft concise 2-sentence intro notes': '起草简洁的两句话破冰介绍',
  'Send approval card to iPhone before dispatch': '发送前推送审批卡至 iPhone 确认',

  // === Messages: Launch Bot ===
  'Morning! Heads up on the Pendel Arc headphones launch. Battery life moved to 40 hours this week, but the product page, retail cards, and press kit still say 32.':
    '早安！同步一个 Pendel Arc 耳机发布的紧急变化：本周续航标定已升级到 40 小时，但产品页、零售货架卡和媒体资料包上仍写着 32 小时。',
  'oh no, good catch. did engineering confirm 40?': '糟糕，发现得太及时了。工程团队确认是 40 小时了吗？',
  'Yes, engineering confirmed it’s 40 with noise canceling on. I just made the changes and pinged @Benji and @Lena with the updates.':
    '确认了，工程团队证实开启降噪后续航为 40 小时。我已完成修改，并已 @Benji 和 @Lena 同步了最新变更。',
  'Product page': '产品页',
  'updated to 40 hours': '已更新为 40 小时',
  'Press kit': '媒体资料包',
  'refreshed with the new spec': '已同步最新规格',
  'The retail cards were already at the printer, so I asked the vendor to hold the run.':
    '零售货架卡已经发往印刷厂了，所以我已让供应商先暂停印刷。',
  'Needs your OK': '需要你的确认',
  'Retail shelf cards · v3': '零售货架卡 · v3',
  'Battery life updated to 40 hours · Print vendor': '续航已更新为 40 小时 · 印刷供应商',
  'Send it': '直接发送',
  'Review first': '先审阅',
  'Print Vendor <production@northpress.io>': '印刷供应商 <production@northpress.io>',
  'Pendel Arc — Retail shelf cards v3 (40h spec)': 'Pendel Arc — 零售货架卡 v3（40 小时规格）',
  'Final press-ready PDF attached with the battery rating updated from 32 to 40 hours across all 12 SKU cards. Bleed marks and CMYK profile verified.':
    '附件为可印制终版 PDF，全部 12 张 SKU 卡片的续航已由 32 小时更新为 40 小时，出血线与 CMYK 色彩配置已校验完毕。',
  '12 cards · PDF/X-4': '12 张卡片 · PDF/X-4',
  'Cutoff: Today 5:00 PM': '截单时间：今天 17:00',

  // === Messages: Data Bot ===
  'Morning digest is staged. Weekly activation climbed +14.2% after the onboarding flow tweak, led by desktop teams connecting Slack on day one.':
    '早间摘要已准备就绪。引导流程调整后，周激活率提升了 +14.2%，主要受桌面端团队首日即接入 Slack 的拉动。',
  'Completed checks on the live analytics workspace:': '已在实时分析工作区完成以下检查：',
  'Funnel query': '漏斗查询',
  '7-day UTC cohort verified': '7 天 UTC 群组数据已校验',
  'Board chart': '看板图表',
  'exported to q4-weekly-metrics.csv': '已导出至 q4-weekly-metrics.csv',
  'Tip · Open Computer and press Teach a task to record a new reporting step.':
    '提示 · 打开云端电脑并点击「教它做任务」，即可录制新的报表步骤。',

  // === Messages: Media Bot ===
  'I wrapped the 30-second Pendel Arc cutdown with the revised 40-hour end card and synced the preview link to the meeting doc.':
    '我已完成 30 秒 Pendel Arc 剪辑版与新版 40 小时片尾卡的制作，并将预览链接同步到了会议文档。',
  'Asset bundle ready for @Launch Bot:': '已为 @Launch Bot 准备好素材包：',
  'Keynote master': '发布会母版',
  '16:9 4K ProRes · 1.8 GB': '16:9 4K ProRes · 1.8 GB',
  'Social vertical': '竖屏社媒版',
  '9:16 captioned cut · 42 MB': '9:16 带字幕剪辑版 · 42 MB',

  // === Messages: Design Bot ===
  'I reviewed the PRD and left notes on the spec tokens. Two approval-card details still differ from the cursor-dark mockups.':
    '我已审阅 PRD 并在规范 Token 处留下了批注。审批卡仍有两处细节与暗黑模式设计稿不一致。',
  'Which token direction should I lock for the dark approval card?':
    '暗黑模式审批卡应锁定哪种 Token 方案？',
  'Use --grok-bot-rich-surface (#262626)': '使用 --grok-bot-rich-surface (#262626)',
  'Matches official cursor-dark window elevation and hairline ring.':
    '与官方暗黑窗口层级及极细描边完全一致。',
  'Keep flat translucent fill (6% white)': '保留半透明扁平填充（6% 白色）',
  'Lighter visual weight, closer to secondary agent bubbles.':
    '视觉重量更轻，更接近次级 Agent 气泡风格。',
  'Match mobile Liquid Glass border': '对齐移动端 Liquid Glass 边框',
  'Adds stronger top inner specular highlight across both platforms.':
    '在双端统一增强顶部内高光玻璃质感。',

  // === Messages: Copy Bot ===
  'Trim the shelf headline so it fits cleanly on one line and matches the 40-hour spec.':
    '精简货架标题，确保单行完整排下并对齐 40 小时续航规格。',
  'I updated all the launch emails and shelf headlines. Lead line now reads: "Pendel Arc. 40 hours on a single charge."':
    '我已更新所有发布邮件与货架标题。主标语现为：「Pendel Arc. 单次充电续航 40 小时。」',

  // === Messages: Expense Bot ===
  'I found 7 receipts missing from Q4 invoices. Want me to ping these four vendor contacts before Friday close?':
    '我在 Q4 发票中发现 7 张缺失收据。需要在周五结账前提醒这四位供应商联系人吗？',
  'Upcoming account follow-ups · Q4 close': '待跟进客户 · Q4 结账',

  // === Messages: Sales Outbound ===
  'I pulled 10 high-intent accounts from last night’s signups and drafted personalized follow-ups referencing their workflow size.':
    '我从昨晚注册中筛选出 10 家高意向客户，并结合其工作流规模起草了个性化跟进邮件。',
  'Keep the tone crisp and human. Let me approve the first message before sending the batch.':
    '保持语气简洁自然。发送批次前先让我审批第一封邮件。',
  'Sales Outbound asks': 'Sales Outbound 请求确认',
  'Send the top 10 emails?': '发送前 10 封邮件？',
  'Queued for Ops & RevOps leads · First preview below':
    '面向运营与营收运营负责人 · 下方为首封预览',
  'Send email': '发送邮件',
  'Discard': '拒绝',
  'Maya Patel <maya@northwind.io> (+9)': 'Maya Patel <maya@northwind.io>（另 9 位）',
  'Quick idea for your ops queue': '关于贵司运营流程的一个小建议',
  'We cut the same work in half for two teams your size. Worth fifteen minutes next week? — Sam':
    '我们曾帮两支与贵司规模相当的团队将同类工作耗时减半。下周方便聊 15 分钟吗？— Sam',
  '10 recipients': '10 位收件人',
  'Follow-up auto-paused on reply': '对方回复后自动暂停跟进',

  // === Cloud Computer ===
  'Waiting for SSO / 2FA confirmation': '等待 SSO / 二次验证确认',
  'Autonomous mode active': '自主执行模式运行中',
  'Draft skill ready for review': '技能草稿已就绪，待审阅',
  'Synced 18 assets (product-page.mdx, press-kit-v3.zip, shelf-cards-v3.pdf)':
    '已同步 18 项资产（product-page.mdx、press-kit-v3.zip、shelf-cards-v3.pdf）',
  'changed: battery_hours  32 -> 40\nverified: 0 broken references':
    '变更：battery_hours  32 -> 40\n校验：0 处失效引用',
  'WARN: 2FA challenge required — handing control to human operator':
    '警告：触发二次验证 — 已将控制权移交人工操作员',
  '12 print-ready SKU cards · CMYK PDF/X-4 · Updated battery life: 40 hours.':
    '12 张可印制 SKU 卡片 · CMYK PDF/X-4 · 续航已更新：40 小时。',
  '# Pendel Arc Spec Sheet\n- Battery life: 40 hours on a single charge\n- Weight: 212g\n- Charging: USB-C fast charge':
    '# Pendel Arc 规格表\n- 续航时间：单次充电 40 小时\n- 重量：212g\n- 充电：USB-C 快充',
  'Updated product page spec': '已更新产品页规格',
  'Replaced 32h battery label with 40 hours across staging & docs':
    '已在预发环境与文档中将 32 小时续航文案替换为 40 小时',
  'Rebuilt press kit & shelf PDF': '已重建媒体资料包与货架卡 PDF',
  'Exported retail-shelf-cards-v3.pdf and queued approval card':
    '已导出 retail-shelf-cards-v3.pdf 并推送审批卡',
  'Sign in to acme.zendesk.com': '登录 acme.zendesk.com',
  'Paused at SSO prompt — you are in control until Done':
    '已在 SSO 登录页暂停 — 在你点击完成前由你接管控制',
  'Resume ticket triage': '恢复工单分诊',
  'Will summarize 4 priority escalations once session is active':
    '会话恢复后将自动汇总 4 项高优先级升级工单',

  // === Routines ===
  'Weekly funnel digest': '每周漏斗摘要',
  'Weekdays 08:00': '工作日 08:00',
  'Tue & Thu 09:00': '周二与周四 09:00',
  'Invoice receipt sweep': '发票收据扫描',
  'On Slack #invoices': 'Slack #invoices 触发',
  'Spec PR watch': '规格 PR 监控',
  'On GitHub merge': 'GitHub 合并触发',

  // === Audit Logs ===
  'approval.requested': '请求审批',
  'Queued 10 outbound emails for human review (30m TTL).':
    '已将 10 封外呼邮件加入人工审批队列（30 分钟有效）。',
  'control.handoff': '控制权移交',
  'Paused at acme.zendesk.com 2FA challenge · Waiting for user.':
    '已在 acme.zendesk.com 二次验证页暂停 · 等待用户操作。',
  'policy.auto_review': '自动复核策略',
  'Verified Auto-review enabled for shell, outbound mail, and spend.':
    '已校验 Shell、外呼邮件与支出均启用自动复核。',
  'routine.completed': '定时任务完成',
  'Exported q4-weekly-metrics.csv (+14.2% activation cohort).':
    '已导出 q4-weekly-metrics.csv（激活率群组 +14.2%）。',
  'assets.updated': '资产已更新',
  'Synced Pendel Arc 40h battery spec to product page and press kit.':
    '已将 Pendel Arc 40 小时续航规格同步至产品页与媒体资料包。',
  'connector.oauth_blocked': '连接器 OAuth 受阻',
  'Salesforce enterprise SSO requires desktop browser completion.':
    'Salesforce 企业 SSO 需在桌面端浏览器中完成验证。',

  // === Phone Connectors ===
  'Apple Health / Health Connect': 'Apple 健康 / Health Connect',
  'iOS & Android': 'iOS 与 Android',
  'iPhone': 'iPhone',
  'Read-only': '只读',
  'Read & Write': '读写',
  Coordinates: '仅坐标',
  'Steps, sleep, workouts, and resting heart rate for personal summaries.':
    '用于个人摘要的步数、睡眠、运动与静息心率数据。',
  Calendar: '日历',
  'Check availability, create new events, and adjust non-recurring invites.':
    '查询空闲时段、创建新日程并调整非周期性会议邀请。',
  Reminders: '提醒事项',
  'Inspect checklists, mark items done, and add quick follow-ups.':
    '查看待办清单、勾选完成项并快速添加跟进提醒。',
  Contacts: '通讯录',
  'Look up authorized phone numbers, emails, and addresses by name.':
    '按姓名查询已授权的电话号码、邮箱与地址。',
  Location: '位置',
  'Shares current lat/lng coordinates only — never full street addresses.':
    '仅共享当前经纬度坐标，不会共享完整街道地址。',

  // === App Connectors ===
  Workspace: '协作空间',
  Dev: '研发工具',
  CRM: '客户关系',
  Mail: '邮件',

  // === Approval Rules ===
  'Read internal staging docs': '读取内部预发文档',
  'Workspace · All Bots': '工作区 · 全部 Bot',
  'Send external emails (> 5 recipients)': '发送外部邮件（超过 5 位收件人）',
  'Mail · Sales Outbound': '邮件 · Sales Outbound',
  'Delete production database tables': '删除生产数据库表',
  'Cloud Computer · Shell': '云端电脑 · Shell',

  // === Explore Templates ===
  'Weirdly calm systems debugger that reproduces bugs and files minimal patches.':
    '异常冷静的系统调试专家，能复现 Bug 并提交最小改动补丁。',
  'Reproduce the mobile sheet flicker and propose a targeted fix.':
    '复现移动端抽屉闪烁问题，并给出针对性修复方案。',
  'Repro & isolate bug': '复现并定位 Bug',
  'Joins team meetings, tracks action owners, and posts tight recap bullets.':
    '加入团队会议、跟踪行动项负责人，并发送精炼会议纪要。',
  'Summarize decisions from today’s launch sync with owners.':
    '总结今天发布同步会的决议，并标注负责人。',
  'Meeting recap & actions': '会议纪要与行动项',
  'Watches earnings calendars, filings, and watchlist alerts on a morning schedule.':
    '每日早间定时追踪财报日历、监管文件与自选股异动提醒。',
  'Prepare my pre-market earnings brief for three tickers.':
    '为我准备三只标的的盘前财报简报。',
  'Morning market brief': '盘前市场简报',
  'Turns messy threads into milestones, owners, and gentle Friday check-ins.':
    '将杂乱讨论整理为里程碑、负责人与周五轻量进度跟进。',
  'Roll up overdue tasks across Design and Copy before Monday.':
    '在周一前汇总设计与文案两线的逾期任务。',
  'Weekly milestone rollup': '每周里程碑汇总',
  'Triages newsletters, flags urgent threads, and drafts clean replies for OK.':
    '分拣订阅邮件、标记紧急往来，并起草简洁回复待你确认。',
  'Summarize unread investor and customer emails from today.':
    '汇总今天未读的投资人与客户邮件。',
  'Inbox triage & draft': '收件箱分拣与草稿',
  'Researches accounts, writes crisp notes, and queues approval before sending.':
    '调研目标客户、撰写精炼开发信，并在发送前排队等待审批。',
  'Draft 5 warm follow-ups for teams evaluating cloud workflows.':
    '为正在评估云端工作流的团队起草 5 封跟进邮件。',
  'ICP research & draft': '目标客户调研与起草',
  'Monitors answer-engine citations, schema markup, and changelog freshness.':
    '监控答案引擎引用情况、结构化数据标记与更新日志时效。',
  'Audit our product page structured data and suggest edits.':
    '审计我们产品页的结构化数据并提出修改建议。',
  'SEO/AEO citation audit': 'SEO/AEO 引用审计',
  'Compares renewal quotes, spots hidden tiers, and drafts polite counter-offers.':
    '比对续费报价、识别隐藏档位，并起草得体的还价方案。',
  'Draft a renewal counter-offer based on annual seat usage.':
    '根据年度席位使用率起草一份续费还价方案。',
  'Vendor quote negotiation': '供应商报价谈判',

  // === Notifications ===
  'Needs your OK · Retail shelf cards · v3': '需要你的确认 · 零售货架卡 · v3',
  'Battery life updated to 40 hours · Print vendor awaiting sign-off.':
    '续航已更新为 40 小时 · 印刷供应商等待签核。',
  'Sales Outbound asks · Send the top 10 emails?': 'Sales Outbound 请求确认 · 发送前 10 封邮件？',
  'Preview ready for approval before dispatch.': '草稿预览已就绪，等待审批后发送。',
  'Weekly funnel digest completed': '每周漏斗摘要已完成',
  'Activation rose +14.2% WoW · q4-weekly-metrics.csv updated.':
    '激活率环比提升 +14.2% · q4-weekly-metrics.csv 已更新。',
  'Salesforce OAuth needs desktop browser': 'Salesforce OAuth 需在桌面浏览器完成',
  'Finish SSO verification on macOS to resume automated PO sync.':
    '请在 macOS 上完成 SSO 验证，以恢复采购单自动同步。',
  'Cloud Computer synced across 2 devices': '云端电脑已在 2 台设备间同步',
  'macOS desktop and iPhone share live Bot roster & sessions.':
    'macOS 桌面端与 iPhone 实时共享 Bot 列表与会话状态。',

  // === Meeting ===
  'Pendel Arc · Launch Go / No-Go': 'Pendel Arc · 发布上线评审会',
  'Sam: “Can Launch Bot confirm the 40-hour spec landed across web and print before we lock Friday cutoff?”':
    'Sam：「Launch Bot 能否确认在周五截单前，40 小时续航规格已同步到网页和印刷物料？」',
  'Product Lead': '产品负责人',
  'AI Teammate': 'AI 队友',
  'Hardware Eng': '硬件工程师',
  'Brand Design': '品牌设计师',
  'Sales Ops': '销售运营',
  'Press & Comms': '公关与传播',
};

const WEEKDAY_ZH: Record<string, string> = {
  Monday: '周一',
  Tuesday: '周二',
  Wednesday: '周三',
  Thursday: '周四',
  Friday: '周五',
  Saturday: '周六',
  Sunday: '周日',
  Mon: '周一',
  Tue: '周二',
  Wed: '周三',
  Thu: '周四',
  Fri: '周五',
  Sat: '周六',
  Sun: '周日',
  Today: '今天',
  Yesterday: '昨天',
  Tomorrow: '明天',
};

function to24HourTime(hourStr: string, minuteStr: string, meridiem: string): string {
  let hour = Number(hourStr);
  const upper = meridiem.toUpperCase();
  if (upper === 'PM' && hour < 12) hour += 12;
  if (upper === 'AM' && hour === 12) hour = 0;
  return `${hour}:${minuteStr}`;
}

function translateDynamicPattern(text: string): string {
  let match: RegExpMatchArray | null;

  // "Approved · 14:29" or "Approved · 2:29 PM"
  match = text.match(/^Approved\s*·\s*(.+)$/i);
  if (match) {
    const rest = match[1].trim();
    const translatedRest = translateDynamicPattern(rest);
    if (translatedRest.includes('is sending now.')) {
      return `已批准 · ${translatedRest.replace(/\s*is sending now\.$/, '')} 正在发送中。`;
    }
    if (translatedRest.includes('executed and synced.')) {
      return `已批准 · ${translatedRest.replace(/\s*executed and synced\.$/, '')} 已执行并同步。`;
    }
    return `已批准 · ${translatedRest}`;
  }

  // "Discarded · 14:29" or "Discarded · ..."
  match = text.match(/^Discarded\s*·\s*(.+)$/i);
  if (match) {
    const rest = match[1].trim();
    const translatedRest = translateDynamicPattern(rest);
    if (translatedRest.includes('held back with no changes sent.')) {
      return `已拒绝 · ${translatedRest.replace(/\s*held back with no changes sent\.$/, '')} 已拦截，未发送任何更改。`;
    }
    return `已拒绝 · ${translatedRest}`;
  }

  // "Friday 7:48 AM" / "Today 8:03 AM" / "Yesterday 6:12 PM" / "Mon 8:00 AM"
  match = text.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Today|Yesterday|Tomorrow)\s+(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (match) {
    const dayKey = Object.keys(WEEKDAY_ZH).find((k) => k.toLowerCase() === match![1].toLowerCase()) ?? match[1];
    return `${WEEKDAY_ZH[dayKey] ?? match[1]} ${to24HourTime(match[2], match[3], match[4])}`;
  }

  // Standalone time "7:51 AM" -> "7:51", "4:15 PM" -> "16:15"
  match = text.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (match) {
    return to24HourTime(match[1], match[2], match[3]);
  }

  // "Routine · 09:00"
  match = text.match(/^Routine\s*·\s*(.+)$/i);
  if (match) {
    return `定时任务 · ${match[1].trim()}`;
  }

  // "Synced · <device>"
  match = text.match(/^Synced\s*·\s*(.+)$/i);
  if (match) {
    return `已同步 · ${match[1].trim()}`;
  }

  // "From <source>"
  match = text.match(/^From\s+(.+)$/i);
  if (match) {
    return `来自 ${match[1].trim()}`;
  }

  // "Needs OK · <title>"
  match = text.match(/^Needs OK\s*·\s*(.+)$/i);
  if (match) {
    return `待审批 · ${ZH_TEXT_MAP[match[1].trim()] ?? match[1].trim()}`;
  }

  // "Created routine · <title>"
  match = text.match(/^Created routine\s*·\s*(.+)$/i);
  if (match) {
    return `已创建定时任务 · ${match[1].trim()}`;
  }

  // "Ran routine · <title>"
  match = text.match(/^Ran routine\s*·\s*(.+)$/i);
  if (match) {
    return `已运行定时任务 · ${match[1].trim()}`;
  }

  // "Explore · <creator>"
  match = text.match(/^Explore\s*·\s*(.+)$/i);
  if (match) {
    return `探索 · ${ZH_TEXT_MAP[match[1].trim()] ?? match[1].trim()}`;
  }

  // "By <creator>"
  match = text.match(/^By\s+(.+)$/);
  if (match) {
    return `由 ${match[1].trim()} 创建`;
  }

  // "24m left" -> "24 分钟剩余"
  match = text.match(/^(\d+)m left$/i);
  if (match) {
    return `${match[1]} 分钟剩余`;
  }

  // "Point & Chat · <label>"
  match = text.match(/^Point & Chat\s*·\s*(.+)$/i);
  if (match) {
    return `圈选对话 · ${match[1].trim()}`;
  }

  // "Waiting for your OK · <name>"
  match = text.match(/^Waiting for your OK\s*·\s*(.+)$/i);
  if (match) {
    return `等待你的确认 · ${match[1].trim()}`;
  }

  // "Idle · <name>"
  match = text.match(/^Idle\s*·\s*(.+)$/i);
  if (match) {
    return `空闲 · ${match[1].trim()}`;
  }

  // "Queued approval · <name>"
  match = text.match(/^Queued approval\s*·\s*(.+)$/i);
  if (match) {
    return `待审批 · ${match[1].trim()}`;
  }

  // "Completed · <name>"
  match = text.match(/^Completed\s*·\s*(.+)$/i);
  if (match) {
    return `已完成 · ${match[1].trim()}`;
  }

  // "Proactive check-in · <detail>"
  match = text.match(/^Proactive check-in\s*·\s*(.+)$/i);
  if (match) {
    return `主动跟进 · ${match[1].trim()}`;
  }

  return text;
}

/**
 * Translates seed/dynamic text from `@grok-bot/core` into the target locale.
 * Returns `text` unchanged when `locale === 'en'`.
 */
export function translateText(text: string, locale: Locale): string {
  if (locale === 'en' || !text) return text;
  const exact = ZH_TEXT_MAP[text];
  if (exact !== undefined) return exact;
  return translateDynamicPattern(text);
}

/** Alias of `translateText` for ergonomic imports. */
export const localizeText = translateText;

/**
 * Reactive locale hook backed by `useGrokBotStore`.
 * Works without direct React imports so `@grok-bot/core` remains dependency-minimal.
 */
export function useLocale() {
  const locale = useGrokBotStore((s) => s.locale);
  const setLocale = useGrokBotStore((s) => s.setLocale);
  const toggleLocale = useGrokBotStore((s) => s.toggleLocale);
  const tx = (zh: string, en: string) => (locale === 'zh-CN' ? zh : en);
  const localize = (text: string) => localizeText(text, locale);
  return { locale, isZh: locale === 'zh-CN', setLocale, toggleLocale, tx, localize };
}
