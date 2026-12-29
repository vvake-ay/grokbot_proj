import type {
  MuseBiText,
  MuseConnectorItem,
  MuseFeedItem,
  MuseFriendConnection,
  MuseGoalCategoryId,
  MuseGoalItem,
  MuseIdeaItem,
  MuseMediaDocument,
  MuseMediaImage,
  MuseMediaVideo,
  MuseMessage,
  MusePermissionRule,
  MusePodcastPayload,
  MusePromptBuilderState,
  MuseSpaceItem,
  MuseSystemFileNode,
  MuseThread,
} from './types';

export const PROMPT_BUILDER_DIMENSIONS: Array<{
  key: keyof MusePromptBuilderState;
  label: MuseBiText;
  options: Array<{ id: string; zh: string; en: string }>;
}> = [
  {
    key: 'style',
    label: { zh: '艺术风格', en: 'Art Style' },
    options: [
      { id: 'pre_raphaelite', zh: '拉斐尔前派', en: 'Pre-Raphaelite oil painting' },
      { id: 'baroque', zh: '巴洛克戏剧光影', en: 'Baroque chiaroscuro painting' },
      { id: 'romantic', zh: '浪漫主义', en: '19th-century Romantic oil painting' },
      { id: 'neoclassical', zh: '新古典主义', en: 'Neoclassical salon masterpiece' },
    ],
  },
  {
    key: 'appearance',
    label: { zh: '人物外观', en: 'Appearance' },
    options: [
      { id: 'auburn_curls', zh: '栗色长卷发', en: 'flowing auburn wavy hair, serene gaze' },
      { id: 'golden_braid', zh: '金发编辫', en: 'soft braided golden hair, porcelain skin' },
      { id: 'ebony_waves', zh: '乌黑波浪发', en: 'dark chestnut waves, contemplative expression' },
    ],
  },
  {
    key: 'outfit',
    label: { zh: '古典服饰', en: 'Attire' },
    options: [
      { id: 'ivory_gown', zh: '象牙白亚麻长裙', en: 'ivory embroidered medieval linen gown' },
      { id: 'velvet_cloak', zh: '深绿天鹅绒披风', en: 'emerald velvet cloak with gold trim' },
      { id: 'burgundy_silk', zh: '酒红丝绸礼裙', en: 'deep burgundy silk draped dress' },
    ],
  },
  {
    key: 'pose',
    label: { zh: '姿态构图', en: 'Pose' },
    options: [
      { id: 'boat_seated', zh: '端坐小舟', en: 'seated gracefully in a weathered wooden boat' },
      { id: 'window_gaze', zh: '倚窗眺望', en: 'leaning gently by an arched stone window' },
      { id: 'lantern_hold', zh: '手执烛台', en: 'holding a brass taper candle near her chest' },
    ],
  },
  {
    key: 'scene',
    label: { zh: '环境场景', en: 'Setting' },
    options: [
      { id: 'willow_river', zh: '暮色垂柳河畔', en: 'misty river framed by weeping willows and reeds' },
      { id: 'stone_chapel', zh: '藤蔓石砌庭院', en: 'ivy-covered medieval stone courtyard at dusk' },
      { id: 'candle_library', zh: '烛光古典书房', en: 'quiet timber study lined with leather-bound tomes' },
    ],
  },
  {
    key: 'lighting',
    label: { zh: '光线氛围', en: 'Lighting' },
    options: [
      { id: 'three_candles', zh: '三支暖金烛光', en: 'warm flickering glow of three lit white candles' },
      { id: 'tyndall_rays', zh: '云隙丁达尔光', en: 'dramatic golden Tyndall rays breaking through dusk clouds' },
      { id: 'twilight_mist', zh: '幽蓝黄昏薄雾', en: 'soft silver twilight reflecting across still water' },
    ],
  },
];

export const DEFAULT_PROMPT_BUILDER_STATE: MusePromptBuilderState = {
  style: 'pre_raphaelite',
  appearance: 'auburn_curls',
  outfit: 'ivory_gown',
  pose: 'boat_seated',
  scene: 'willow_river',
  lighting: 'three_candles',
};

export function assembleClassicalPrompt(state: MusePromptBuilderState): {
  zh: string;
  en: string;
} {
  const partsZh: string[] = [];
  const partsEn: string[] = [];
  for (const dim of PROMPT_BUILDER_DIMENSIONS) {
    const found = dim.options.find((o) => o.id === state[dim.key]) ?? dim.options[0];
    partsZh.push(found.zh);
    partsEn.push(found.en);
  }
  return {
    zh: `${partsZh.join('，')}，细腻可见的古典油画笔触肌理，克制典雅的明暗对比，博物馆收藏级质感`,
    en: `${partsEn.join(', ')}, rich impasto oil brushstroke texture, subtle craquelure, museum-grade classical composition`,
  };
}

export const SEED_PODCAST_SHALOTT: MusePodcastPayload = {
  id: 'pod-shalott-01',
  title: {
    zh: '周一油画小故事：夏洛特夫人',
    en: 'Monday Painting Story: The Lady of Shalott',
  },
  subtitle: { zh: '播客', en: 'Podcast' },
  durationSec: 273, // 4:33
  coverKey: 'shalott',
  scriptSummary: {
    zh: '解析沃特豪斯笔下三支蜡烛的象征，以及可直接复用的拉斐尔前派提示词结构。',
    en: 'Unpacking the three candles in Waterhouse’s boat and the reusable Pre-Raphaelite prompt structure.',
  },
};

export const SEED_THREADS: MuseThread[] = [
  {
    id: 'thread-main',
    title: { zh: '主聊天', en: 'Main chat' },
    isMain: true,
    updatedAt: '2小时前',
    preview: {
      zh: '小贴士 3：我能真正使用网站，不只是搜索 我有自己的电脑，可以像你一…',
      en: 'Tip 3: I can actually use websites, not just search. I have my own computer…',
    },
  },
];

export const SEED_MESSAGES: MuseMessage[] = [
  {
    id: 'msg-intro-1',
    threadId: 'thread-main',
    kind: 'assistant',
    timestamp: '14:15',
    text: {
      zh: '三支蜡烛的故事，结尾还拆好了可直接复用的拉斐尔前派提示词结构。通勤或吃早餐时听正好；非英语音频可能略有不完美。',
      en: 'The story behind the three candles, wrapping up with a ready-to-reuse Pre-Raphaelite prompt structure. Great for a commute or breakfast.',
    },
  },
  {
    id: 'msg-podcast-1',
    threadId: 'thread-main',
    kind: 'podcast',
    timestamp: '14:16',
    podcast: SEED_PODCAST_SHALOTT,
  },
  {
    id: 'msg-suggest-1',
    threadId: 'thread-main',
    kind: 'assistant',
    timestamp: '14:16',
    text: {
      zh: '原来我也能把你喜欢的主题做成播客，不只是文字和图片。要不要把这个形式留下来？',
      en: 'Turns out I can turn topics you love into podcasts, not just text and images. Should we keep this format?',
    },
    suggestions: [
      {
        id: 'sug-weekly-pod',
        action: 'schedule_podcast',
        label: {
          zh: '以后每周一早上给我一期油画小故事播客',
          en: 'Send me a painting story podcast every Monday morning',
        },
      },
      {
        id: 'sug-gen-shalott',
        action: 'generate_shalott',
        label: {
          zh: '用播客里拆好的提示词帮我生成一张夏洛特夫人风格的图',
          en: 'Generate a Lady of Shalott style image using the prompt from the podcast',
        },
      },
    ],
  },
  {
    id: 'msg-tip-3',
    threadId: 'thread-main',
    kind: 'tip',
    timestamp: '14:19',
    groupTime: '14:19',
    emoji: '💻',
    title: {
      zh: '小贴士 3：我能真正使用网站，不只是搜索',
      en: 'Tip 3: I can actually use websites, not just search',
    },
    text: {
      zh: '我有自己的电脑，可以像你一样使用网站——填写表单、比较航班、购物下单、预订餐厅。我也可以帮你浏览艺术和提示词参考网站，把值得复用的例子整理出来。\n如果网站需要登录，我会给你一个安全保存登录信息的方式，这样我就能替你登录。买任何东西之前，我都会先和你确认。\n想看看我的浏览器实际是怎么工作的吗？',
      en: 'I have my own computer and can use websites just like you—filling out forms, comparing flights, shopping, and booking tables. I can also browse art and prompt reference sites and gather reusable examples.\nIf a site needs a login, I’ll give you a secure way to save it. Before buying anything, I’ll always check with you first.\nWant to see how my browser actually works?',
    },
    suggestions: [
      {
        id: 'sug-demo-browser',
        action: 'demo_browser',
        label: {
          zh: '给我看看你的浏览器是怎么工作的',
          en: 'Show me how your browser works',
        },
      },
    ],
  },
];

export const SEED_FEED_ITEMS: MuseFeedItem[] = [
  {
    id: 'feed-myth-1',
    emoji: '🎨',
    title: {
      zh: '把 AI 神话画的尺度、象征与构图指南做成一张清单',
      en: 'Turn the scale, symbol & composition guide for AI myth art into a checklist',
    },
    timeAgo: { zh: '1分钟前', en: '1m ago' },
    linkLabel: { zh: '12月8日的指南', en: 'The Dec 8 guide' },
    linkUrl: 'https://muse.meta.com/notes/myth-composition',
    bodySuffix: {
      zh: '把神的高度写到凡人的八到十倍，头顶直接出画框。每个神系只挑一组两样象征，跨体系混搭反而会把权威感冲散。',
      en: 'recommends making deities eight to ten times taller than mortals, letting the crown crop out of frame. Pick just one pair of symbols per pantheon so authority stays crisp.',
    },
    mediaKind: 'image',
    imageKey: 'myth',
    actionType: 'start',
    liked: false,
    category: 'art',
  },
  {
    id: 'feed-repo-2',
    emoji: '🖼️',
    title: {
      zh: '开源角色参考台把角色卡、姿势、服装和人像合在一处',
      en: 'Open-source character workbench unifies sheets, poses, outfits, and portraits',
    },
    timeAgo: { zh: '3小时前', en: '3h ago' },
    linkLabel: { zh: '这个开源工作台', en: 'This open-source workbench' },
    linkUrl: 'https://github.com/anhao/ai-pose-gallery-zh',
    bodySuffix: {
      zh: '收了 7,162 条参考，姿势还配了深度图。选好素材后，它会自动组装中文提示词，省掉把姿势和服装逐项翻成词的功夫。',
      en: 'collects 7,162 references with paired depth maps. Once you pick shots, it assembles Chinese prompts automatically—no more translating every pose and outfit by hand.',
    },
    mediaKind: 'repo',
    repo: {
      name: 'anhao/ai-pose-gallery-zh',
      description:
        'Open-source AI Character Reference Workbench & ComfyUI Plugin — 4-in-1 gallery with 1,000 Original Character Sheets (3-view + outfit breakdown),...',
      contributors: 11,
      issues: 18,
      stars: '12k',
      forks: '3k',
    },
    actionType: 'discuss',
    liked: false,
    category: 'tools',
  },
  {
    id: 'feed-brush-3',
    emoji: '🖌️',
    title: {
      zh: '油画笔触肌理有四个可控变量',
      en: 'Four controllable variables for believable oil brushstroke texture',
    },
    timeAgo: { zh: '10小时前', en: '10h ago' },
    bodyPrefix: {
      zh: '从厚涂方向、颜料堆积高光、画布织纹到边缘羽化，写清这四项比堆砌「超高清 masterpiece」更稳。',
      en: 'Specifying impasto direction, ridge speculars, linen weave, and feathered edges gives far steadier results than stacking buzzwords.',
    },
    mediaKind: 'none',
    actionType: 'discuss',
    liked: true,
    category: 'art',
  },
];

export const SEED_IDEAS_ITEMS: MuseIdeaItem[] = [
  {
    id: 'idea-tour',
    emoji: '🪄',
    section: 'featured',
    title: {
      zh: '初次使用 Muse？来看看这段生动有趣的动画导览，了解一下我能做些什么吧。',
      en: 'New to Muse? Take an animated tour to see what I can do for you.',
    },
    description: {
      zh: '每个房间都显示一项活动，例如浏览网页、连接你的应用或按排期运行任务。',
      en: 'Each room showcases a capability—browsing the web, connecting apps, or running routines.',
    },
    starterPrompt: {
      zh: '带我快速逛一遍你最擅长的 3 个日常用法',
      en: 'Give me a quick tour of your 3 most useful daily workflows',
    },
  },
  {
    id: 'idea-holiday',
    emoji: '🎄',
    section: 'featured',
    title: {
      zh: '和我一同出镜关于我们这一年回忆的节日视频',
      en: 'Star alongside me in a year-in-review holiday reel',
    },
    description: {
      zh: '我会把我们共同取得的成就转化成节日树上的装饰，然后拉远镜头在水晶球中呈现这一年的精彩瞬间。',
      en: 'I’ll turn our milestones into ornaments and pull back to frame the year inside a snow globe.',
    },
    starterPrompt: {
      zh: '帮我策划一段这一年的回忆视频分镜脚本',
      en: 'Plan a storyboard for our year-in-review video reel',
    },
  },
  {
    id: 'idea-bloopers',
    emoji: '🎬',
    section: 'featured',
    title: {
      zh: '我可以根据你的视频制作一个花絮合集',
      en: 'Cut a behind-the-scenes blooper reel from your videos',
    },
    description: {
      zh: '我将构想片段背后的剧组人员和实景特效，然后使用原片中的片段，制作错过提示和道具失误的花絮镜头。',
      en: 'Imagine the crew and practical effects behind each clip, turning raw takes into playful outtakes.',
    },
    starterPrompt: {
      zh: '我有一段短视频，帮我设计创意花絮合集',
      en: 'Help me storyboard a creative blooper reel for my short video',
    },
  },
  {
    id: 'idea-subs',
    emoji: '🧾',
    section: 'featured',
    title: {
      zh: '我可以帮你找出并取消那些忘了关掉的订阅。',
      en: 'Find and cancel forgotten recurring subscriptions',
    },
    description: {
      zh: '绑定你的收件箱。我会查找每项订阅，确保在再次扣费前取消你不想要的订阅。',
      en: 'Link your inbox and I’ll audit every active charge before the next renewal hits.',
    },
    starterPrompt: {
      zh: '帮我检查最近 3 个月的订阅账单，标出可以取消的项',
      en: 'Audit my subscriptions over the past 3 months and flag ones to cancel',
    },
  },
  {
    id: 'idea-site-clone',
    emoji: '🔗',
    section: 'productivity',
    title: {
      zh: '粘贴你喜爱的网站，我会为你打造专属版本。',
      en: 'Paste a favorite website and I’ll craft your personal version.',
    },
    description: {
      zh: '作品集、游戏或精彩的演示。我会分析它的逻辑，并与你一起微调，直到完全符合你的心意。',
      en: 'Portfolios, mini-games, or demos—I’ll dissect its flow and refine it with you.',
    },
    starterPrompt: {
      zh: '我想创建一个空间，关于参考我喜欢的网页打造专属工作台',
      en: 'I want to create a Space modeled after my favorite web workspace',
    },
    opensSplit: true,
  },
  {
    id: 'idea-dashboard',
    emoji: '📊',
    section: 'productivity',
    title: {
      zh: '我可以为你构建个人 Muse 面板，把我为你处理的所有事项集中在一处展示。',
      en: 'Build a personal Muse dashboard for everything I handle.',
    },
    description: {
      zh: '无需设置。需要你处理的事项置顶显示，每天早上静默刷新。',
      en: 'Zero setup. Priorities stay pinned on top and refresh quietly each morning.',
    },
    starterPrompt: {
      zh: '我想创建一个空间，关于个人每日事项总览面板',
      en: 'I want to create a Space for my daily Muse command dashboard',
    },
    opensSplit: true,
  },
  {
    id: 'idea-inbox-plan',
    emoji: '📅',
    section: 'productivity',
    title: {
      zh: '我可以把你的收件箱变成当天的完整计划。',
      en: 'Turn your morning inbox into a structured daily plan.',
    },
    description: {
      zh: '每天早上，我会阅读你的收件箱、日历和任务，然后规划你的日程并标记需要回复的事项。',
      en: 'Each morning I’ll review mail, calendar, and tasks to draft your timeline and replies.',
    },
    starterPrompt: {
      zh: '把今天的邮件和日程整理成一张可执行的时间块计划',
      en: 'Turn today’s emails and calendar into a time-blocked schedule',
    },
  },
  {
    id: 'idea-triage',
    emoji: '📥',
    section: 'productivity',
    title: {
      zh: '让我帮你分拣收件箱，只留下核心要务邮件。',
      en: 'Triage your inbox down to what truly matters.',
    },
    description: {
      zh: '我可以关闭电子简报和提醒通知，只保留一份按优先级排序的简短清单，仅显示需要你处理的事项。',
      en: 'Mute newsletters and noise, leaving a crisp ranked shortlist needing your attention.',
    },
    starterPrompt: {
      zh: '帮我筛选未读邮件，仅保留高优先级和需要我回复的项',
      en: 'Triage unread mail and keep only high-priority threads needing replies',
    },
  },
  {
    id: 'idea-run-plan',
    emoji: '🏃',
    section: 'health',
    title: {
      zh: '根据本周睡眠与天气，动态调整晨跑与恢复计划',
      en: 'Adapt weekly running and recovery plans to sleep and weather',
    },
    description: {
      zh: '结合天气预报与你的作息节奏，自动把长跑安排在体感最舒适的清晨。',
      en: 'Pairs forecast windows with your schedule so key runs land on comfortable mornings.',
    },
    starterPrompt: {
      zh: '帮我制定一份轻松可持续的 4 周晨跑与拉伸计划',
      en: 'Draft a sustainable 4-week morning run and mobility plan',
    },
  },
];

export const GOAL_CATEGORIES: Array<{
  id: MuseGoalCategoryId;
  label: MuseBiText;
  description: MuseBiText;
  sampleTitle: MuseBiText;
  sampleStep: MuseBiText;
}> = [
  {
    id: 'health',
    label: { zh: '健康', en: 'Health' },
    description: { zh: '睡眠、运动、营养与恢复节奏', en: 'Sleep, training, nutrition, and recovery' },
    sampleTitle: { zh: '每周 3 次 30 分钟有氧', en: 'Three 30-min cardio sessions weekly' },
    sampleStep: { zh: '周三早 7:30 轻跑 4 公里', en: 'Wed 7:30 AM easy 4 km jog' },
  },
  {
    id: 'relationships',
    label: { zh: '人际关系', en: 'Relationships' },
    description: { zh: '重要日期、联络频率与共度时光', en: 'Important dates, check-ins, and quality time' },
    sampleTitle: { zh: '每月和老友聚餐一次', en: 'Monthly dinner with close friends' },
    sampleStep: { zh: '周五前发起周末时间投票', en: 'Send weekend availability poll by Friday' },
  },
  {
    id: 'finance',
    label: { zh: '金融', en: 'Finance' },
    description: { zh: '订阅巡检、储蓄预算与账单提醒', en: 'Subscriptions, budgets, and savings targets' },
    sampleTitle: { zh: '精简重复软件订阅', en: 'Trim duplicate software subscriptions' },
    sampleStep: { zh: '复核本月 4 项自动续费记录', en: 'Review 4 auto-renewing charges this month' },
  },
  {
    id: 'career',
    label: { zh: '职业', en: 'Career' },
    description: { zh: '项目里程碑、写作沉淀与技能拓展', en: 'Milestones, writing habits, and new skills' },
    sampleTitle: { zh: '每两周输出一篇作品复盘', en: 'Publish one case study every two weeks' },
    sampleStep: { zh: '整理上周设计迭代要点', en: 'Outline key takeaways from last week’s sprint' },
  },
  {
    id: 'hobbies',
    label: { zh: '兴趣', en: 'Hobbies' },
    description: { zh: '油画鉴赏、提示词研究与创意实践', en: 'Painting studies, prompts, and creative play' },
    sampleTitle: { zh: '每周一收听一期油画小故事', en: 'Listen to a painting story every Monday' },
    sampleStep: { zh: '用夏洛特夫人提示词做 3 组光影试验', en: 'Test 3 lighting variations on Shalott prompt' },
  },
  {
    id: 'productivity',
    label: { zh: '效率提升', en: 'Productivity' },
    description: { zh: '收件箱分拣、日程保护与自动周报', en: 'Inbox triage, focus blocks, and weekly digests' },
    sampleTitle: { zh: '每天 10 分钟清空核心收件箱', en: '10-min daily inbox zero routine' },
    sampleStep: { zh: '开启早 9 点自动摘要推送', en: 'Enable 9:00 AM digest notification' },
  },
  {
    id: 'other',
    label: { zh: '其他', en: 'Other' },
    description: { zh: '任何你想交给 Muse 持续跟进的计划', en: 'Anything else you want Muse to keep moving' },
    sampleTitle: { zh: '筹备春季京都艺术短途旅行', en: 'Plan a spring Kyoto art trip' },
    sampleStep: { zh: '比较直飞航班与美术馆开放时间', en: 'Compare flights and museum opening days' },
  },
];

export const SEED_GOALS: MuseGoalItem[] = [
  {
    id: 'goal-art-1',
    category: 'hobbies',
    title: { zh: '每周一期古典油画提示词拆解', en: 'Weekly classical painting prompt study' },
    cadence: { zh: '每周一 08:30', en: 'Mondays 08:30' },
    progress: 38,
    nextStep: { zh: '整理拉斐尔前派光线变量卡', en: 'Organize Pre-Raphaelite lighting cards' },
    active: true,
  },
];

export const SEED_CONNECTIONS: MuseFriendConnection[] = [
  {
    id: 'conn-lin',
    name: '林深 · Muse',
    handle: '@linshen',
    city: { zh: '上海', en: 'Shanghai' },
    status: 'connected',
    shareCalendar: true,
    requireApproval: true,
    lastSynced: { zh: '刚刚', en: 'Just now' },
  },
  {
    id: 'conn-maya',
    name: 'Maya · Muse',
    handle: '@maya.studio',
    city: { zh: '旧金山', en: 'San Francisco' },
    status: 'pending',
    shareCalendar: false,
    requireApproval: true,
    lastSynced: { zh: '等待对方确认', en: 'Awaiting approval' },
  },
];

export const SEED_SPACES: MuseSpaceItem[] = [
  {
    id: 'space-classical-prompts',
    emoji: '🎨',
    title: { zh: '古典油画提示词工坊', en: 'Classical Oil Prompt Studio' },
    subtitle: { zh: '空间 · 无近期动态', en: 'Space · No recent activity' },
    category: 'prompt_studio',
    coverKey: 'shalott',
    updatedAt: { zh: '今天 14:16', en: 'Today 14:16' },
    description: {
      zh: '按艺术风格、人物外观、古典服饰、姿态、场景与光线实时拼接可复用油画提示词，并支持一键发回聊天生图。',
      en: 'Mix art styles, appearance, attire, pose, scene, and lighting into reusable classical oil prompts and send straight to chat.',
    },
  },
];

export const SEED_DOCUMENTS: MuseMediaDocument[] = [
  {
    id: 'doc-myth-guide',
    title: { zh: 'AI 神话画尺度与象征构图清单', en: 'AI Myth Art Scale & Symbolism Checklist' },
    excerpt: {
      zh: '神明高度控制在凡人 8–10 倍，头顶自然出画框；每个神系只保留一组核心象征以保持画面权威感。',
      en: 'Frame deities at 8–10× mortal height with cropped crowns; keep one crisp symbol pair per pantheon.',
    },
    updatedAt: { zh: '1分钟前', en: '1m ago' },
    kind: 'guide',
  },
  {
    id: 'doc-shalott-notes',
    title: { zh: '《夏洛特夫人》播客文稿与提示词模板', en: 'The Lady of Shalott Script & Prompt Notes' },
    excerpt: {
      zh: '含 00:00–04:33 完整章节时间戳、三支蜡烛光线拆解以及中英双语提示词骨架。',
      en: 'Includes 00:00–04:33 timestamps, three-candle lighting breakdown, and bilingual prompt templates.',
    },
    updatedAt: { zh: '2小时前', en: '2h ago' },
    kind: 'notes',
  },
];

export const SEED_IMAGES: MuseMediaImage[] = [
  {
    id: 'img-shalott',
    title: { zh: '夏洛特夫人 · 暮色三烛', en: 'Lady of Shalott · Three Candles' },
    assetKey: 'shalott',
    prompt: 'Pre-Raphaelite oil painting, woman in ivory linen gown in wooden boat, three lit white candles, misty willow river',
    createdAt: { zh: '今天 14:16', en: 'Today 14:16' },
  },
  {
    id: 'img-myth',
    title: { zh: '云海青铜巨像 · 丁达尔光', en: 'Bronze Colossus · Tyndall Rays' },
    assetKey: 'myth',
    prompt: 'Monumental classical myth oil painting, bronze colossus standing above storm clouds, dramatic golden Tyndall light rays',
    createdAt: { zh: '1分钟前', en: '1m ago' },
  },
];

export const SEED_VIDEOS: MuseMediaVideo[] = [
  {
    id: 'vid-tour',
    title: { zh: 'Muse 动画导览 · 认识我的三个房间', en: 'Muse Animated Tour · Three Rooms' },
    duration: '01:28',
    coverKey: 'connect',
    createdAt: { zh: '昨天', en: 'Yesterday' },
  },
];

export const SEED_SYSTEM_FILES: MuseSystemFileNode[] = [
  { id: 'sf-1', name: 'Prompts', path: '/MuseVM/Prompts', kind: 'folder', modified: '2026-12-28' },
  { id: 'sf-2', name: 'Podcasts', path: '/MuseVM/Podcasts', kind: 'folder', modified: '2026-12-28' },
  { id: 'sf-3', name: 'shalott_prompt_v2.md', path: '/MuseVM/Prompts/shalott_prompt_v2.md', kind: 'file', size: '4.2 KB', modified: '14:16' },
  { id: 'sf-4', name: 'myth_scale_checklist.md', path: '/MuseVM/Prompts/myth_scale_checklist.md', kind: 'file', size: '2.8 KB', modified: '16:38' },
  { id: 'sf-5', name: 'monday_painting_ep01.mp3', path: '/MuseVM/Podcasts/monday_painting_ep01.mp3', kind: 'file', size: '6.4 MB', modified: '14:16' },
];

export const SEED_CONNECTORS: MuseConnectorItem[] = [
  {
    id: 'con-gmail',
    name: 'Gmail',
    description: { zh: '整理收件箱、发现遗忘订阅并起草回复', en: 'Triage inbox, flag subscriptions, draft replies' },
    category: 'communication',
    connected: true,
  },
  {
    id: 'con-gcal',
    name: 'Google Calendar',
    description: { zh: '规划晨间日程并保护专注时间块', en: 'Plan daily schedules and protect focus blocks' },
    category: 'productivity',
    connected: true,
  },
  {
    id: 'con-notion',
    name: 'Notion',
    description: { zh: '同步空间文档与提示词笔记库', en: 'Sync Space documents and prompt notebooks' },
    category: 'productivity',
    connected: false,
  },
  {
    id: 'con-figma',
    name: 'Figma',
    description: { zh: '读取视觉稿并生成交互原型建议', en: 'Inspect frames and suggest interactive specs' },
    category: 'creative',
    connected: false,
  },
  {
    id: 'con-whatsapp',
    name: 'WhatsApp',
    description: { zh: '随时在聊天中向 Muse 派发任务', en: 'Message Muse tasks directly from WhatsApp' },
    category: 'communication',
    connected: true,
  },
  {
    id: 'con-stripe',
    name: 'Subscription Audit',
    description: { zh: '自动追踪月度续费与账单变动', en: 'Track recurring renewals and billing changes' },
    category: 'finance',
    connected: false,
  },
];

export const SEED_PERMISSIONS: MusePermissionRule[] = [
  {
    id: 'perm-purchase',
    label: { zh: '购物与支付确认', en: 'Purchases & checkout' },
    description: { zh: '任何扣款或下单操作前强制暂停并由你确认', en: 'Always pause for explicit confirmation before spending' },
    mode: 'ask',
  },
  {
    id: 'perm-login',
    label: { zh: '保存与填充登录凭据', en: 'Saved site logins' },
    description: { zh: '使用安全存储自动登录已授权网站', en: 'Use vault credentials on approved websites' },
    mode: 'ask',
  },
  {
    id: 'perm-email',
    label: { zh: '代表你发送外部邮件', en: 'Sending external emails' },
    description: { zh: '向他人发送邮件或分享连接信息前先预览确认', en: 'Preview and confirm before sending to others' },
    mode: 'ask',
  },
  {
    id: 'perm-read-art',
    label: { zh: '浏览公开艺术与参考网站', en: 'Public art & reference browsing' },
    description: { zh: '只读浏览非敏感网页并整理提示词笔记', en: 'Read-only browsing for art and prompt references' },
    mode: 'allow',
  },
];
