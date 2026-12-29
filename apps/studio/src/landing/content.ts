import type { BotShapeId } from '@grok-bot/design-system';

export type LandingLocale = 'zh-CN' | 'en';
export type LandingTheme = 'dark' | 'light';
export type ProductCaseId = 'grok' | 'muse';
export type LaunchMode = 'split' | 'desktop' | 'mobile';

export const GITHUB_REPO_URL = 'https://github.com/vvake-ay/grokbot_proj';

export const GROK_SHOWCASE_BOTS: ReadonlyArray<{
  shape: BotShapeId;
  nameZh: string;
  nameEn: string;
}> = [
  { shape: 'launch', nameZh: '发布统筹', nameEn: 'Launch' },
  { shape: 'data', nameZh: '数据分析', nameEn: 'Data' },
  { shape: 'media', nameZh: '创意媒体', nameEn: 'Media' },
  { shape: 'design', nameZh: '界面设计', nameEn: 'Design' },
  { shape: 'copy', nameZh: '文案策划', nameEn: 'Copy' },
  { shape: 'expense', nameZh: '费用财务', nameEn: 'Expense' },
];

export const GROK_SWATCHES: ReadonlyArray<{ hex: string; label: string }> = [
  { hex: '#F8F8F6', label: 'Canvas' },
  { hex: '#141414', label: 'Ink' },
  { hex: '#54B9A6', label: 'Teal' },
  { hex: '#885CF5', label: 'Violet' },
  { hex: '#EB4699', label: 'Pink' },
  { hex: '#3C82F6', label: 'Blue' },
];

export const MUSE_ACCENT_SWATCHES: ReadonlyArray<{ hex: string; label: string }> = [
  { hex: '#0064E0', label: 'Meta Blue' },
  { hex: '#0D9488', label: 'Teal' },
  { hex: '#7C3AED', label: 'Purple' },
  { hex: '#DB2777', label: 'Pink' },
  { hex: '#EA580C', label: 'Orange' },
  { hex: '#16A34A', label: 'Green' },
  { hex: '#E11D48', label: 'Rose' },
  { hex: '#4B5563', label: 'Graphite' },
];

export interface SpecRow {
  label: string;
  value: string;
}

export interface CraftPillar {
  index: string;
  title: string;
  description: string;
  meta: string;
}

export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface LandingCopy {
  bannerText: string;
  bannerCta: string;
  brandSub: string;
  navCases: string;
  navCraft: string;
  navMetrics: string;
  navEnterStudio: string;
  themeLabelDark: string;
  themeLabelLight: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroLead: string;
  heroCtaGrok: string;
  heroCtaMuse: string;
  heroLiveBadge: string;
  stageTabGrok: string;
  stageTabMuse: string;
  stageFullscreenCta: string;
  stageInteractiveHint: string;
  casesEyebrow: string;
  casesTitle: string;
  casesLead: string;
  grokBadge: string;
  grokTitle: string;
  grokSubtitle: string;
  grokSwatchLabel: string;
  grokSpecs: SpecRow[];
  museBadge: string;
  museTitle: string;
  museSubtitle: string;
  musePill1: string;
  musePill2: string;
  musePill3: string;
  museAccentLabel: string;
  museSpecs: SpecRow[];
  launchSplit: string;
  launchDesktop: string;
  launchMobile: string;
  craftEyebrow: string;
  craftTitle: string;
  craftLead: string;
  craftPillars: CraftPillar[];
  metricsEyebrow: string;
  metrics: MetricItem[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  footerNote: string;
  footerDesignDna: string;
  footerGithub: string;
}

export function getLandingCopy(locale: LandingLocale): LandingCopy {
  if (locale === 'en') {
    return {
      bannerText:
        'Replicate Anything v2.0 · Two complete desktop + mobile 1:1 replicas: xAI Grok Bot & Meta Muse',
      bannerCta: 'Open Split Studio',
      brandSub: 'Studio',
      navCases: 'Cases',
      navCraft: 'Craft',
      navMetrics: 'Metrics',
      navEnterStudio: 'Open Studio',
      themeLabelDark: 'Obsidian',
      themeLabelLight: 'Ivory',
      heroTitleLine1: 'Replicate Anything.',
      heroTitleLine2:
        'Every pixel, interaction, and motion curve rebuilt 1:1 in the browser.',
      heroLead:
        'Built from real production sampling, paired with shared Zustand stores, bilingual switching, and dual-theme optical systems across desktop and mobile.',
      heroCtaGrok: 'Launch Grok Bot',
      heroCtaMuse: 'Launch Meta Muse',
      heroLiveBadge: 'Live · 2 interactive dual-device cases',
      stageTabGrok: '01 · xAI Grok Bot',
      stageTabMuse: '02 · Meta Muse',
      stageFullscreenCta: 'Open Full Split View',
      stageInteractiveHint: 'Live interactive workspace',
      casesEyebrow: '01 / FEATURED CASES',
      casesTitle: 'Two flagship AI products, reconstructed end to end.',
      casesLead:
        'Each case runs as an independent desktop client, mobile client, and real-time split studio sharing one unified state store.',
      grokBadge: 'Case 01 · xAI',
      grokTitle: 'xAI Grok Bot',
      grokSubtitle:
        'AI teammates and cloud computer agent workspace with native SVG blob avatars and approval workflows.',
      grokSwatchLabel: 'Sampled Palette',
      grokSpecs: [
        { label: 'Design Language', value: '68 tokens · 41-point spring curve' },
        { label: 'Desktop 1:1', value: '3-pane chat, cloud computer & command palette' },
        { label: 'Mobile 1:1', value: '390×844 swipe gestures & approval inbox' },
        { label: 'Cross-Device Sync', value: '0ms Zustand + BroadcastChannel relay' },
      ],
      museBadge: 'Case 02 · Meta',
      museTitle: 'Meta Muse',
      museSubtitle:
        'Next-generation personal AI companion and spatial studio with plush avatar presence and adaptive accents.',
      musePill1: 'Plan a weekend gallery walk',
      musePill2: 'Summarize my podcast queue',
      musePill3: 'Sketch a new goal',
      museAccentLabel: '8 Adaptive Accents',
      museSpecs: [
        { label: 'Design Language', value: 'Light/dark neutral canvas · 8 adaptive accents' },
        { label: 'Desktop 1:1', value: 'Left rail, chat, feed, ideas, goals & split create' },
        { label: 'Mobile 1:1', value: 'Fluid tab switcher, audio wave & plush voice mode' },
        { label: 'Cross-Device Sync', value: 'Isolated --muse-* store with instant mirror' },
      ],
      launchSplit: 'Launch Split View',
      launchDesktop: 'Desktop',
      launchMobile: 'Mobile',
      craftEyebrow: '02 / CRAFT',
      craftTitle: 'Engineered with restraint, verified against reality.',
      craftLead:
        'No mockups or static screenshots—every interface is compiled directly from real tokens, spring physics, and synchronized state machines.',
      craftPillars: [
        {
          index: '01',
          title: 'Production Token Sampling',
          description:
            'Every surface step, hairline opacity, radius, and font weight is measured from live rendering and isolated in scoped CSS variables.',
          meta: 'CSS Custom Properties',
        },
        {
          index: '02',
          title: 'Spring Physics & Optics',
          description:
            'Custom 41-point linear springs, frosted glass reserved strictly for floating controls, and zero-flicker reduced-motion compliance.',
          meta: 'Framer Motion · Optical Glass',
        },
        {
          index: '03',
          title: '0ms Dual-Device Sync',
          description:
            'Desktop and iPhone 16 Pro viewports subscribe to the same store so messages, approvals, theme, and locale update instantaneously.',
          meta: 'Zustand · BroadcastChannel',
        },
        {
          index: '04',
          title: 'Multi-Agent Verification',
          description:
            'Parallel implementation with isolated workspaces, strict TypeScript gates, and dual-viewport visual acceptance on desktop and mobile.',
          meta: 'TSC · Dual-Viewport QA',
        },
      ],
      metricsEyebrow: 'ARCHITECTURE SNAPSHOT',
      metrics: [
        {
          value: '2',
          label: 'Flagship Full-Stack Cases',
          detail: 'xAI Grok Bot & Meta Muse',
        },
        {
          value: '4',
          label: 'Independent Client Apps',
          detail: '2 Desktop + 2 Mobile runtimes',
        },
        {
          value: '100%',
          label: 'Bilingual & Dual Theme',
          detail: 'zh-CN / EN · Light / Dark',
        },
        {
          value: '0ms',
          label: 'Same-Origin Live Sync',
          detail: 'Shared state across viewports',
        },
      ],
      ctaTitle: 'Inspect the pixels yourself.',
      ctaSubtitle:
        'Jump straight into the split-screen studio to interact with desktop and mobile clients side by side.',
      ctaPrimary: 'Open Grok Bot Studio',
      ctaSecondary: 'Open Meta Muse Studio',
      footerNote: 'Replicate Anything · Built for precision UI engineering.',
      footerDesignDna: 'Design DNA · Linear Obsidian · Anthropic Ivory · Liquid Glass Grid',
      footerGithub: 'GitHub',
    };
  }

  return {
    bannerText:
      'Replicate Anything v2.0 · 已收录 xAI Grok Bot 与 Meta Muse 两套桌面 + 手机 1:1 实机复刻案例',
    bannerCta: '进入双端工作台',
    brandSub: '复刻万物',
    navCases: '精选案例',
    navCraft: '复刻工艺',
    navMetrics: '技术指标',
    navEnterStudio: '进入工作台',
    themeLabelDark: 'Obsidian',
    themeLabelLight: 'Ivory',
    heroTitleLine1: '复刻万物。',
    heroTitleLine2: '把顶级产品的像素、交互与物理动效，1:1 重建在浏览器里。',
    heroLead:
      '基于生产级视觉与样式实测采样，在浏览器中以同源状态机、完整中英双语与明暗双主题，实时还原桌面端与手机端的每一处细节。',
    heroCtaGrok: '体验 Grok Bot 案例',
    heroCtaMuse: '体验 Meta Muse 案例',
    heroLiveBadge: 'Live · 2 套双端案例均可直接交互',
    stageTabGrok: '01 · xAI Grok Bot',
    stageTabMuse: '02 · Meta Muse',
    stageFullscreenCta: '全屏双端联调',
    stageInteractiveHint: '实时可交互产品舞台',
    casesEyebrow: '01 / FEATURED CASES',
    casesTitle: '两套旗舰 AI 产品，桌面与手机完整重建。',
    casesLead:
      '每个案例都由独立的桌面端、手机端与同屏联调工作台组成，共用同一份状态源，任意点击即时双端同步。',
    grokBadge: '案例 01 · xAI',
    grokTitle: 'xAI Grok Bot',
    grokSubtitle:
      'AI 团队成员与云电脑代理工作台，完整还原原生几何 Blob 头像体系、审批流与多端指令面板。',
    grokSwatchLabel: '实测色板',
    grokSpecs: [
      { label: '设计语言', value: '68 项生产令牌 · 41 点物理弹簧曲线' },
      { label: '桌面端 1:1', value: '三栏对话、云电脑面板与全局指令板' },
      { label: '手机端 1:1', value: '390×844 手势切换与实时审批收件箱' },
      { label: '跨端同步', value: '0ms Zustand + BroadcastChannel 联动' },
    ],
    museBadge: '案例 02 · Meta',
    museTitle: 'Meta Muse',
    museSubtitle:
      '下一代跨端个人 AI 伴侣与空间工坊，呈现活体毛绒头像状态光环、虚线建议胶囊与 8 色自适应主题。',
    musePill1: '规划周末美术馆漫步',
    musePill2: '总结本周播客精选',
    musePill3: '起草一项新的季度目标',
    museAccentLabel: '8 套明暗自适应强调色',
    museSpecs: [
      { label: '设计语言', value: '独立 --muse-* 令牌 · 8 套明暗自适应强调色' },
      { label: '桌面端 1:1', value: '左侧轨、对话、信息流、灵感、目标与双栏创作' },
      { label: '手机端 1:1', value: '流体导航栏、声波呼吸与毛绒语音伴侣' },
      { label: '跨端同步', value: '桌面与 iPhone 样机同源镜像实时刷新' },
    ],
    launchSplit: '双端联动启动',
    launchDesktop: '桌面端',
    launchMobile: '手机端',
    craftEyebrow: '02 / CRAFT',
    craftTitle: '以克制的工程标准，忠实于每一个真实像素。',
    craftLead:
      '告别静态截图拼贴：所有界面均由真实设计令牌、弹簧物理曲线与可交互状态机编译而成。',
    craftPillars: [
      {
        index: '01',
        title: '生产级令牌采样',
        description:
          '从实测渲染中提取每一阶灰面、发丝描边、圆角与字重，严格隔离命名空间，明暗双主题零串色。',
        meta: 'CSS Custom Properties',
      },
      {
        index: '02',
        title: '物理动效与光学材质',
        description:
          '复刻 41 点线性弹簧曲线，贯彻「平面承载容器、玻璃专属控件」法则，完整支持减弱动效偏好。',
        meta: 'Framer Motion · Optical Glass',
      },
      {
        index: '03',
        title: '双端 0ms 同源联动',
        description:
          '桌面工作台与 390×844 手机样机订阅同一状态源，发消息、点审批、切主题与语言瞬时双向响应。',
        meta: 'Zustand · BroadcastChannel',
      },
      {
        index: '04',
        title: '多代理并行与视觉验收',
        description:
          '模块化边界隔离协作，叠加严格 TypeScript 类型门禁与桌面/移动双视口真实交互核验。',
        meta: 'TSC · Dual-Viewport QA',
      },
    ],
    metricsEyebrow: 'ARCHITECTURE SNAPSHOT',
    metrics: [
      {
        value: '2',
        label: '套全端旗舰案例',
        detail: 'xAI Grok Bot · Meta Muse',
      },
      {
        value: '4',
        label: '个独立客户端实现',
        detail: '2 套桌面端 + 2 套手机端',
      },
      {
        value: '100%',
        label: '中英文与明暗双主题',
        detail: 'zh-CN / EN · Obsidian / Ivory',
      },
      {
        value: '0ms',
        label: '同源跨端实时同步',
        detail: '共享状态机零延迟联动',
      },
    ],
    ctaTitle: '亲手检验每一处像素与手感。',
    ctaSubtitle:
      '直接进入双端联调工作台，在同一屏幕里同步操作桌面端与 iPhone 16 Pro 实机视口。',
    ctaPrimary: '打开 Grok Bot 工作台',
    ctaSecondary: '打开 Meta Muse 工作台',
    footerNote: 'Replicate Anything · 复刻万物 · 精密界面复刻工程实验室',
    footerDesignDna: 'Design DNA · Linear Obsidian · Anthropic Ivory · Liquid Glass Grid',
    footerGithub: 'GitHub',
  };
}
