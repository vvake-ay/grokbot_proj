import { create } from 'zustand';
import {
  DEFAULT_PROMPT_BUILDER_STATE,
  GOAL_CATEGORIES,
  SEED_CONNECTIONS,
  SEED_CONNECTORS,
  SEED_DOCUMENTS,
  SEED_FEED_ITEMS,
  SEED_GOALS,
  SEED_IDEAS_ITEMS,
  SEED_IMAGES,
  SEED_MESSAGES,
  SEED_PERMISSIONS,
  SEED_PODCAST_SHALOTT,
  SEED_SPACES,
  SEED_SYSTEM_FILES,
  SEED_THREADS,
  SEED_VIDEOS,
} from './seedData';
import {
  buildSmartReply,
  createSentinelApprovalMessage,
  createVmBrowserMessage,
  formatTimeNow,
} from './simulator';
import type {
  MuseAccentId,
  MuseConnectorItem,
  MuseDemoScenario,
  MuseFeedItem,
  MuseFriendConnection,
  MuseGoalCategoryId,
  MuseGoalItem,
  MuseIdeaItem,
  MuseLibrarySection,
  MuseLocale,
  MuseMediaDocument,
  MuseMediaImage,
  MuseMediaVideo,
  MuseMessage,
  MuseNavTab,
  MuseNotificationBanner,
  MusePermissionRule,
  MusePodcastPlayerState,
  MusePromptBuilderState,
  MuseResolvedTheme,
  MuseSettingsSection,
  MuseSpaceItem,
  MuseSuggestion,
  MuseSystemFileNode,
  MuseThemePreference,
  MuseThread,
} from './types';

const STORAGE_KEY = 'muse-replica-state-v1';
const CHANNEL_NAME = 'muse-sync-v1';
const INSTANCE_ID = `muse-${Math.random().toString(36).slice(2, 10)}`;

function resolveSystemTheme(): MuseResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function computeResolvedTheme(pref: MuseThemePreference): MuseResolvedTheme {
  return pref === 'system' ? resolveSystemTheme() : pref;
}

const activeTimers = new Set<ReturnType<typeof setTimeout>>();

function clearAllTimers() {
  for (const timer of activeTimers) {
    clearTimeout(timer);
  }
  activeTimers.clear();
}

function schedule(fn: () => void, ms: number) {
  const timer = setTimeout(() => {
    activeTimers.delete(timer);
    fn();
  }, ms);
  activeTimers.add(timer);
  return timer;
}

let syncChannel: BroadcastChannel | null = null;
let isApplyingRemote = false;

export interface MuseState {
  // 界面与主题偏好
  locale: MuseLocale;
  themePreference: MuseThemePreference;
  resolvedTheme: MuseResolvedTheme;
  accentId: MuseAccentId;
  activeTab: MuseNavTab;
  activeLibrarySection: MuseLibrarySection;
  activeSpaceId: string | null;
  sideChatsOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  settingsOpen: boolean;
  settingsSection: MuseSettingsSection;
  inviteOpen: boolean;
  shortcutsOpen: boolean;
  goalsSidebarOpen: boolean;
  voiceMode: boolean;
  isOffline: boolean;
  usagePercent: number;
  inviteCodeRedeemed: boolean;
  syncPulseAt: number;
  toastMessage: string | null;
  banner: MuseNotificationBanner | null;

  // 业务数据
  threads: MuseThread[];
  activeThreadId: string;
  messages: MuseMessage[];
  feedItems: MuseFeedItem[];
  feedFilter: 'all' | 'art' | 'tools';
  ideas: MuseIdeaItem[];
  goals: MuseGoalItem[];
  connections: MuseFriendConnection[];
  spaces: MuseSpaceItem[];
  documents: MuseMediaDocument[];
  images: MuseMediaImage[];
  videos: MuseMediaVideo[];
  systemFiles: MuseSystemFileNode[];
  connectors: MuseConnectorItem[];
  permissions: MusePermissionRule[];
  isThinking: boolean;
  composerDraft: string;
  splitDraft: string;

  // 播客播放器
  podcastPlayer: MusePodcastPlayerState;

  // 古典油画提示词工坊
  promptBuilder: MusePromptBuilderState;

  // 基础 UI Actions
  setLocale: (locale: MuseLocale) => void;
  toggleLocale: () => void;
  setThemePreference: (pref: MuseThemePreference) => void;
  setAccentId: (accent: MuseAccentId) => void;
  setActiveTab: (tab: MuseNavTab) => void;
  setActiveLibrarySection: (section: MuseLibrarySection) => void;
  setActiveSpaceId: (spaceId: string | null) => void;
  setSideChatsOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSettingsOpen: (open: boolean, section?: MuseSettingsSection) => void;
  setSettingsSection: (section: MuseSettingsSection) => void;
  setInviteOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setGoalsSidebarOpen: (open: boolean) => void;
  setVoiceMode: (enabled: boolean) => void;
  setOffline: (offline: boolean) => void;
  setComposerDraft: (text: string) => void;
  setSplitDraft: (text: string) => void;
  showToast: (text: string | null) => void;
  dismissBanner: () => void;
  redeemInviteCode: (code: string) => boolean;

  // 聊天与旁聊
  selectThread: (threadId: string) => void;
  createSideChat: (title?: string) => string;
  sendMessage: (text: string, options?: { threadId?: string; isSplit?: boolean }) => void;
  triggerSuggestion: (suggestion: MuseSuggestion, threadId?: string) => void;
  resolveApproval: (approvalId: string, decision: 'approved' | 'denied') => void;

  // 播客播放器
  togglePodcastPlay: (podcastId?: string) => void;
  seekPodcast: (sec: number) => void;
  skipPodcast: (deltaSec: number) => void;
  cyclePodcastSpeed: () => void;
  tickPodcast: () => void;

  // 动态 / 点子 / 目标 / 互联
  toggleFeedLike: (feedId: string) => void;
  setFeedFilter: (filter: 'all' | 'art' | 'tools') => void;
  actOnFeedItem: (feedId: string) => void;
  startIdea: (ideaId: string) => void;
  createGoalFromCategory: (category: MuseGoalCategoryId, customTitle?: string) => void;
  toggleGoalActive: (goalId: string) => void;
  toggleConnectionShare: (connectionId: string, field: 'shareCalendar' | 'requireApproval') => void;
  addSimulatedConnection: () => void;

  // 空间与提示词工坊
  createSpace: (title: string, subtitle?: string) => string;
  updatePromptBuilder: (key: keyof MusePromptBuilderState, value: string) => void;

  // 设置
  toggleConnector: (connectorId: string) => void;
  setPermissionMode: (ruleId: string, mode: 'ask' | 'allow' | 'deny') => void;

  // 演示与重置
  triggerDemoScenario: (scenario: MuseDemoScenario) => void;
  resetWorkspace: () => void;
}

function buildInitialData() {
  return {
    locale: 'zh-CN' as MuseLocale,
    themePreference: 'light' as MuseThemePreference,
    resolvedTheme: 'light' as MuseResolvedTheme,
    accentId: 'blue' as MuseAccentId,
    activeTab: 'chat' as MuseNavTab,
    activeLibrarySection: 'spaces' as MuseLibrarySection,
    activeSpaceId: null as string | null,
    sideChatsOpen: false,
    searchOpen: false,
    searchQuery: '',
    settingsOpen: false,
    settingsSection: 'general' as MuseSettingsSection,
    inviteOpen: false,
    shortcutsOpen: false,
    goalsSidebarOpen: true,
    voiceMode: false,
    isOffline: false,
    usagePercent: 5,
    inviteCodeRedeemed: false,
    syncPulseAt: 0,
    toastMessage: null as string | null,
    banner: null as MuseNotificationBanner | null,
    threads: SEED_THREADS.map((t) => ({ ...t })),
    activeThreadId: 'thread-main',
    messages: SEED_MESSAGES.map((m) => ({ ...m })),
    feedItems: SEED_FEED_ITEMS.map((f) => ({ ...f })),
    feedFilter: 'all' as const,
    ideas: SEED_IDEAS_ITEMS.map((i) => ({ ...i })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    connections: SEED_CONNECTIONS.map((c) => ({ ...c })),
    spaces: SEED_SPACES.map((s) => ({ ...s })),
    documents: SEED_DOCUMENTS.map((d) => ({ ...d })),
    images: SEED_IMAGES.map((img) => ({ ...img })),
    videos: SEED_VIDEOS.map((v) => ({ ...v })),
    systemFiles: SEED_SYSTEM_FILES.map((f) => ({ ...f })),
    connectors: SEED_CONNECTORS.map((c) => ({ ...c })),
    permissions: SEED_PERMISSIONS.map((p) => ({ ...p })),
    isThinking: false,
    composerDraft: '',
    splitDraft: '我想创建一个空间，关于',
    podcastPlayer: {
      podcastId: SEED_PODCAST_SHALOTT.id,
      playing: false,
      currentSec: 0,
      speed: 1 as const,
    },
    promptBuilder: { ...DEFAULT_PROMPT_BUILDER_STATE },
  };
}

type PersistedSlice = Pick<
  MuseState,
  | 'locale'
  | 'themePreference'
  | 'accentId'
  | 'usagePercent'
  | 'inviteCodeRedeemed'
  | 'threads'
  | 'activeThreadId'
  | 'messages'
  | 'feedItems'
  | 'goals'
  | 'connections'
  | 'spaces'
  | 'documents'
  | 'images'
  | 'connectors'
  | 'permissions'
  | 'podcastPlayer'
  | 'promptBuilder'
>;

function extractPersistedSlice(state: MuseState): PersistedSlice {
  return {
    locale: state.locale,
    themePreference: state.themePreference,
    accentId: state.accentId,
    usagePercent: state.usagePercent,
    inviteCodeRedeemed: state.inviteCodeRedeemed,
    threads: state.threads,
    activeThreadId: state.activeThreadId,
    messages: state.messages,
    feedItems: state.feedItems,
    goals: state.goals,
    connections: state.connections,
    spaces: state.spaces,
    documents: state.documents,
    images: state.images,
    connectors: state.connectors,
    permissions: state.permissions,
    podcastPlayer: state.podcastPlayer,
    promptBuilder: state.promptBuilder,
  };
}

function broadcastState(state: MuseState) {
  if (isApplyingRemote) return;
  const payload = extractPersistedSlice(state);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // 忽略隐私模式或配额限制
  }
  try {
    syncChannel?.postMessage({
      sender: INSTANCE_ID,
      timestamp: Date.now(),
      payload,
    });
  } catch {
    // 忽略频道已关闭情况
  }
}

function runVmBrowserSimulation(
  threadId: string,
  set: (partial: Partial<MuseState> | ((s: MuseState) => Partial<MuseState>)) => void,
  get: () => MuseState
) {
  const idSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const vmMsg = createVmBrowserMessage(threadId, idSuffix);
  set((s) => ({
    messages: [...s.messages, vmMsg],
    isThinking: true,
    syncPulseAt: Date.now(),
  }));

  schedule(() => {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === vmMsg.id && m.vmBrowser
          ? {
              ...m,
              vmBrowser: {
                ...m.vmBrowser,
                progress: 64,
                cursorX: 62,
                cursorY: 54,
                steps: m.vmBrowser.steps.map((st, idx) =>
                  idx <= 1 ? { ...st, done: true } : st
                ),
                extractedNote: {
                  zh: '已提取 3 组拉斐尔前派烛光色温参数，正在检查书签访问权限…',
                  en: 'Extracted 3 Pre-Raphaelite lighting palettes; checking bookmark access…',
                },
              },
            }
          : m
      ),
      syncPulseAt: Date.now(),
    }));
  }, 900);

  schedule(() => {
    const approvalMsg = createSentinelApprovalMessage(threadId, idSuffix);
    set((s) => ({
      messages: [
        ...s.messages.map((m) =>
          m.id === vmMsg.id && m.vmBrowser
            ? {
                ...m,
                vmBrowser: {
                  ...m.vmBrowser,
                  status: 'awaiting_approval' as const,
                  progress: 86,
                  cursorX: 74,
                  cursorY: 42,
                  steps: m.vmBrowser.steps.map((st) => ({ ...st, done: true })),
                  extractedNote: {
                    zh: '网页读取完成，需要 Sentinel 授权后才能保存只读登录信息。',
                    en: 'Page read complete; Sentinel approval is required before saving credentials.',
                  },
                },
              }
            : m
        ),
        approvalMsg,
      ],
      isThinking: false,
      syncPulseAt: Date.now(),
      banner: {
        id: `bn-${idSuffix}`,
        title: { zh: 'Sentinel 权限确认', en: 'Sentinel Approval' },
        body: {
          zh: 'Muse 请求保存艺术参考站的只读登录信息',
          en: 'Muse wants to save read-only login for artarchive.example.org',
        },
        targetTab: 'chat',
        threadId,
        timestamp: Date.now(),
      },
    }));
    broadcastState(get());
  }, 1900);
}

export const useMuseStore = create<MuseState>((set, get) => ({
  ...buildInitialData(),

  setLocale: (locale) => {
    set({
      locale,
      splitDraft:
        locale === 'zh-CN' ? '我想创建一个空间，关于' : 'I want to create a Space about ',
      syncPulseAt: Date.now(),
    });
    broadcastState(get());
  },

  toggleLocale: () => {
    const next: MuseLocale = get().locale === 'zh-CN' ? 'en' : 'zh-CN';
    get().setLocale(next);
  },

  setThemePreference: (themePreference) => {
    set({
      themePreference,
      resolvedTheme: computeResolvedTheme(themePreference),
      syncPulseAt: Date.now(),
    });
    broadcastState(get());
  },

  setAccentId: (accentId) => {
    set({ accentId, syncPulseAt: Date.now() });
    broadcastState(get());
  },

  setActiveTab: (activeTab) => {
    if (activeTab === 'search') {
      set({ searchOpen: true });
      return;
    }
    set({
      activeTab,
      searchOpen: false,
      sideChatsOpen: activeTab === 'chat' ? get().sideChatsOpen : false,
    });
  },

  setActiveLibrarySection: (activeLibrarySection) =>
    set({ activeLibrarySection, activeSpaceId: null }),

  setActiveSpaceId: (activeSpaceId) => set({ activeSpaceId }),

  setSideChatsOpen: (sideChatsOpen) => set({ sideChatsOpen }),

  setSearchOpen: (searchOpen) => set({ searchOpen }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setSettingsOpen: (settingsOpen, section) =>
    set((s) => ({
      settingsOpen,
      settingsSection: section ?? s.settingsSection,
    })),

  setSettingsSection: (settingsSection) => set({ settingsSection }),

  setInviteOpen: (inviteOpen) => set({ inviteOpen }),

  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),

  setGoalsSidebarOpen: (goalsSidebarOpen) => set({ goalsSidebarOpen }),

  setVoiceMode: (voiceMode) => set({ voiceMode }),

  setOffline: (isOffline) => set({ isOffline }),

  setComposerDraft: (composerDraft) => set({ composerDraft }),

  setSplitDraft: (splitDraft) => set({ splitDraft }),

  showToast: (toastMessage) => set({ toastMessage }),

  dismissBanner: () => set({ banner: null }),

  redeemInviteCode: (code) => {
    if (!code.trim()) return false;
    set((s) => ({
      inviteCodeRedeemed: true,
      usagePercent: Math.max(2, s.usagePercent - 2),
      toastMessage:
        s.locale === 'zh-CN' ? '邀请码已兑现，额度已更新' : 'Invite code redeemed',
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
    return true;
  },

  selectThread: (threadId) =>
    set({ activeThreadId: threadId, activeTab: 'chat', sideChatsOpen: false }),

  createSideChat: (title) => {
    const id = `thread-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const count = get().threads.filter((t) => !t.isMain).length + 1;
    const newThread: MuseThread = {
      id,
      title: {
        zh: title?.trim() || `新旁聊 ${count}`,
        en: title?.trim() || `Side chat ${count}`,
      },
      isMain: false,
      updatedAt: '刚刚',
      preview: {
        zh: '按主题整理的新对话，随时展开探索',
        en: 'A fresh topic thread ready to explore',
      },
    };
    const introMsg: MuseMessage = {
      id: `msg-intro-${id}`,
      threadId: id,
      kind: 'assistant',
      timestamp: formatTimeNow(),
      text: {
        zh: '旁聊已建好！我们可以专注聊这个主题，不会打乱主聊天记录。',
        en: 'Side chat ready! We can focus on this topic without cluttering your main chat.',
      },
    };
    set((s) => ({
      threads: [s.threads[0], newThread, ...s.threads.slice(1)],
      activeThreadId: id,
      messages: [...s.messages, introMsg],
      activeTab: 'chat',
      sideChatsOpen: false,
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
    return id;
  },

  sendMessage: (rawText, options) => {
    const text = rawText.trim();
    if (!text) return;
    const threadId = options?.threadId ?? get().activeThreadId;
    const userMsg: MuseMessage = {
      id: `msg-u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      threadId,
      kind: 'user',
      timestamp: formatTimeNow(),
      text: { zh: text, en: text },
    };

    set((s) => ({
      messages: [...s.messages, userMsg],
      composerDraft: options?.isSplit ? s.composerDraft : '',
      splitDraft: options?.isSplit ? '' : s.splitDraft,
      isThinking: true,
      usagePercent: Math.min(96, s.usagePercent + 1),
      threads: s.threads.map((t) =>
        t.id === threadId
          ? { ...t, updatedAt: '刚刚', preview: { zh: text, en: text } }
          : t
      ),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());

    const reply = buildSmartReply(text);
    schedule(() => {
      let createdSpace: MuseSpaceItem | null = null;
      if (reply.isSpaceCreation && reply.spaceTitle) {
        const spaceId = `space-${Date.now()}`;
        createdSpace = {
          id: spaceId,
          emoji: '✨',
          title: reply.spaceTitle,
          subtitle: { zh: '空间 · 刚刚创建', en: 'Space · Just created' },
          category: 'custom',
          coverKey: 'myth',
          updatedAt: { zh: '刚刚', en: 'Just now' },
          description: {
            zh: '由 Muse 根据你的对话实时构建并持续同步的个人交互空间。',
            en: 'Interactive personal Space scaffolded live from your conversation.',
          },
        };
      }

      const assistantMsg: MuseMessage = {
        id: `msg-a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        threadId,
        kind: createdSpace ? 'space_card' : 'assistant',
        timestamp: formatTimeNow(),
        text: reply.text,
        spaceCard: createdSpace
          ? {
              spaceId: createdSpace.id,
              title: createdSpace.title,
              subtitle: createdSpace.subtitle,
              emoji: createdSpace.emoji,
            }
          : undefined,
      };

      set((s) => ({
        messages: [...s.messages, assistantMsg],
        spaces: createdSpace ? [createdSpace, ...s.spaces] : s.spaces,
        activeSpaceId: createdSpace && options?.isSplit ? createdSpace.id : s.activeSpaceId,
        isThinking: false,
        syncPulseAt: Date.now(),
      }));
      broadcastState(get());
    }, 520);
  },

  triggerSuggestion: (suggestion, threadIdArg) => {
    const threadId = threadIdArg ?? get().activeThreadId;
    const label = suggestion.label;
    const userMsg: MuseMessage = {
      id: `msg-su-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      threadId,
      kind: 'user',
      timestamp: formatTimeNow(),
      text: label,
    };

    set((s) => ({
      messages: [...s.messages, userMsg],
      activeTab: 'chat',
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());

    if (suggestion.action === 'demo_browser') {
      runVmBrowserSimulation(threadId, set, get);
      return;
    }

    if (suggestion.action === 'schedule_podcast') {
      set({ isThinking: true });
      schedule(() => {
        const confirmMsg: MuseMessage = {
          id: `msg-sched-${Date.now()}`,
          threadId,
          kind: 'schedule_confirm',
          timestamp: formatTimeNow(),
          title: {
            zh: '已建立每周排期：油画小故事播客',
            en: 'Weekly routine saved: Painting Story Podcast',
          },
          text: {
            zh: '每周一早上 08:30 我会为你生成一期 4–5 分钟的油画小故事播客，并在结尾附上可直接复用的提示词拆解。',
            en: 'Every Monday at 08:30 AM I’ll generate a 4–5 minute painting story podcast with a reusable prompt breakdown.',
          },
        };
        const newGoal: MuseGoalItem = {
          id: `goal-pod-${Date.now()}`,
          category: 'hobbies',
          title: { zh: '每周一早 08:30 油画小故事播客', en: 'Monday 08:30 painting story podcast' },
          cadence: { zh: '每周一 08:30', en: 'Mondays 08:30' },
          progress: 20,
          nextStep: { zh: '下一期主题：维米尔的窗边北光', en: 'Next episode: Vermeer’s north window light' },
          active: true,
        };
        set((s) => ({
          messages: [...s.messages, confirmMsg],
          goals: [newGoal, ...s.goals],
          isThinking: false,
          syncPulseAt: Date.now(),
          banner: {
            id: `bn-pod-${Date.now()}`,
            title: { zh: '定时播客已开启', en: 'Podcast Routine Saved' },
            body: { zh: '每周一 08:30 自动推送新期', en: 'Delivers every Monday at 08:30 AM' },
            targetTab: 'goals',
            timestamp: Date.now(),
          },
        }));
        broadcastState(get());
      }, 480);
      return;
    }

    if (suggestion.action === 'generate_shalott') {
      set({ isThinking: true });
      schedule(() => {
        const imgId = `img-gen-${Date.now()}`;
        const imgMsg: MuseMessage = {
          id: `msg-img-${Date.now()}`,
          threadId,
          kind: 'image',
          timestamp: formatTimeNow(),
          text: {
            zh: '已按播客里的拉斐尔前派提示词生成，并同步归档至「空间 → 图片」与「古典油画提示词工坊」。',
            en: 'Generated from the podcast’s Pre-Raphaelite prompt and saved to Library → Images.',
          },
          image: {
            id: imgId,
            title: { zh: '夏洛特夫人 · 三烛暮河', en: 'Lady of Shalott · Candlelit River' },
            prompt:
              'Pre-Raphaelite oil painting, woman in ivory embroidered gown seated in wooden boat with three lit white candles, misty weeping willows',
            assetKey: 'shalott',
            ratio: '1:1',
          },
        };
        set((s) => ({
          messages: [...s.messages, imgMsg],
          images: [
            {
              id: imgId,
              title: imgMsg.image!.title,
              assetKey: 'shalott',
              prompt: imgMsg.image!.prompt,
              createdAt: { zh: '刚刚', en: 'Just now' },
            },
            ...s.images,
          ],
          isThinking: false,
          syncPulseAt: Date.now(),
        }));
        broadcastState(get());
      }, 680);
    }
  },

  resolveApproval: (approvalId, decision) => {
    const resolvedAt = formatTimeNow();
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.kind === 'approval' && m.approval?.id === approvalId) {
          return {
            ...m,
            approval: { ...m.approval, status: decision, resolvedAt },
          };
        }
        if (m.kind === 'vm_browser' && m.vmBrowser?.status === 'awaiting_approval') {
          return {
            ...m,
            vmBrowser: {
              ...m.vmBrowser,
              status: 'completed',
              progress: 100,
              extractedNote:
                decision === 'approved'
                  ? {
                      zh: 'Sentinel 已批准保存只读凭据，浏览器任务已完成并归档。',
                      en: 'Approved by Sentinel. Read-only credential saved and task completed.',
                    }
                  : {
                      zh: '已按你的决定跳过保存登录信息，仅保留本次只读摘录。',
                      en: 'Skipped saving login per your choice; kept read-only excerpt only.',
                    },
            },
          };
        }
        return m;
      }),
      banner: null,
      toastMessage:
        decision === 'approved'
          ? s.locale === 'zh-CN'
            ? '已批准 Sentinel 请求'
            : 'Sentinel request approved'
          : s.locale === 'zh-CN'
          ? '已拒绝 Sentinel 请求'
          : 'Sentinel request denied',
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  togglePodcastPlay: (podcastId) => {
    set((s) => {
      const targetId = podcastId ?? s.podcastPlayer.podcastId ?? SEED_PODCAST_SHALOTT.id;
      const isSame = s.podcastPlayer.podcastId === targetId;
      return {
        podcastPlayer: {
          ...s.podcastPlayer,
          podcastId: targetId,
          playing: isSame ? !s.podcastPlayer.playing : true,
          currentSec: isSame ? s.podcastPlayer.currentSec : 0,
        },
        syncPulseAt: Date.now(),
      };
    });
    broadcastState(get());
  },

  seekPodcast: (sec) => {
    const clamped = Math.max(0, Math.min(SEED_PODCAST_SHALOTT.durationSec, Math.floor(sec)));
    set((s) => ({
      podcastPlayer: { ...s.podcastPlayer, currentSec: clamped },
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  skipPodcast: (deltaSec) => {
    const cur = get().podcastPlayer.currentSec;
    get().seekPodcast(cur + deltaSec);
  },

  cyclePodcastSpeed: () => {
    const speeds: Array<1 | 1.25 | 1.5 | 2> = [1, 1.25, 1.5, 2];
    set((s) => {
      const idx = speeds.indexOf(s.podcastPlayer.speed);
      const next = speeds[(idx + 1) % speeds.length];
      return {
        podcastPlayer: { ...s.podcastPlayer, speed: next },
        syncPulseAt: Date.now(),
      };
    });
    broadcastState(get());
  },

  tickPodcast: () => {
    const player = get().podcastPlayer;
    if (!player.playing) return;
    const nextSec = player.currentSec + player.speed;
    if (nextSec >= SEED_PODCAST_SHALOTT.durationSec) {
      set({
        podcastPlayer: {
          ...player,
          currentSec: SEED_PODCAST_SHALOTT.durationSec,
          playing: false,
        },
      });
      return;
    }
    set({ podcastPlayer: { ...player, currentSec: nextSec } });
  },

  toggleFeedLike: (feedId) => {
    set((s) => ({
      feedItems: s.feedItems.map((item) =>
        item.id === feedId ? { ...item, liked: !item.liked } : item
      ),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  setFeedFilter: (feedFilter) => set({ feedFilter }),

  actOnFeedItem: (feedId) => {
    const item = get().feedItems.find((f) => f.id === feedId);
    if (!item) return;
    const prompt =
      item.actionType === 'start'
        ? `${get().locale === 'zh-CN' ? '帮我把这条动态整理成清单：' : 'Turn this feed item into a checklist: '}${
            get().locale === 'zh-CN' ? item.title.zh : item.title.en
          }`
        : `${get().locale === 'zh-CN' ? '我想讨论：' : 'Let’s discuss: '}${
            get().locale === 'zh-CN' ? item.title.zh : item.title.en
          }`;
    set({ activeTab: 'chat', activeThreadId: 'thread-main' });
    get().sendMessage(prompt, { threadId: 'thread-main' });
  },

  startIdea: (ideaId) => {
    const idea = get().ideas.find((i) => i.id === ideaId);
    if (!idea) return;
    const text = get().locale === 'zh-CN' ? idea.starterPrompt.zh : idea.starterPrompt.en;
    if (idea.opensSplit) {
      set({ activeTab: 'split', splitDraft: text });
      return;
    }
    set({ activeTab: 'chat', activeThreadId: 'thread-main' });
    get().sendMessage(text, { threadId: 'thread-main' });
  },

  createGoalFromCategory: (category, customTitle) => {
    const meta = GOAL_CATEGORIES.find((c) => c.id === category) ?? GOAL_CATEGORIES[0];
    const newGoal: MuseGoalItem = {
      id: `goal-${Date.now()}`,
      category,
      title: customTitle?.trim()
        ? { zh: customTitle.trim(), en: customTitle.trim() }
        : meta.sampleTitle,
      cadence: { zh: '每周巡检', en: 'Weekly check-in' },
      progress: 12,
      nextStep: meta.sampleStep,
      active: true,
    };
    set((s) => ({
      goals: [newGoal, ...s.goals],
      toastMessage:
        s.locale === 'zh-CN'
          ? `已创建「${meta.label.zh}」目标计划`
          : `Created ${meta.label.en} goal plan`,
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  toggleGoalActive: (goalId) => {
    set((s) => ({
      goals: s.goals.map((g) => (g.id === goalId ? { ...g, active: !g.active } : g)),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  toggleConnectionShare: (connectionId, field) => {
    set((s) => ({
      connections: s.connections.map((c) =>
        c.id === connectionId ? { ...c, [field]: !c[field] } : c
      ),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  addSimulatedConnection: () => {
    const id = `conn-${Date.now()}`;
    const newConn: MuseFriendConnection = {
      id,
      name: '小满 · Muse',
      handle: '@xiaoman.ai',
      city: { zh: '杭州', en: 'Hangzhou' },
      status: 'connected',
      shareCalendar: true,
      requireApproval: true,
      lastSynced: { zh: '刚刚', en: 'Just now' },
    };
    set((s) => ({
      connections: [newConn, ...s.connections],
      toastMessage:
        s.locale === 'zh-CN'
          ? '已生成互联链接并模拟对方 Muse 接受'
          : 'Invite link copied & friend Muse connected',
      banner: {
        id: `bn-conn-${Date.now()}`,
        title: { zh: 'Muse 互联已建立', en: 'Muse Connected' },
        body: { zh: '已与「小满 · Muse」建立协同连接', en: 'Connected with Xiaoman’s Muse' },
        targetTab: 'connect',
        timestamp: Date.now(),
      },
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  createSpace: (title, subtitle) => {
    const id = `space-${Date.now()}`;
    const clean = title.trim() || (get().locale === 'zh-CN' ? '新灵感空间' : 'New Space');
    const item: MuseSpaceItem = {
      id,
      emoji: '🧩',
      title: { zh: clean, en: clean },
      subtitle: {
        zh: subtitle?.trim() || '空间 · 刚刚创建',
        en: subtitle?.trim() || 'Space · Just created',
      },
      category: 'custom',
      coverKey: 'myth',
      updatedAt: { zh: '刚刚', en: 'Just now' },
      description: {
        zh: '支持在聊天中持续添加组件、文档与自动刷新任务。',
        en: 'Continuously add widgets, documents, and refreshing tasks via chat.',
      },
    };
    set((s) => ({
      spaces: [item, ...s.spaces],
      activeLibrarySection: 'spaces',
      toastMessage:
        s.locale === 'zh-CN' ? `已创建空间「${clean}」` : `Created Space “${clean}”`,
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
    return id;
  },

  updatePromptBuilder: (key, value) => {
    set((s) => ({
      promptBuilder: { ...s.promptBuilder, [key]: value },
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  toggleConnector: (connectorId) => {
    set((s) => ({
      connectors: s.connectors.map((c) =>
        c.id === connectorId ? { ...c, connected: !c.connected } : c
      ),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  setPermissionMode: (ruleId, mode) => {
    set((s) => ({
      permissions: s.permissions.map((p) => (p.id === ruleId ? { ...p, mode } : p)),
      syncPulseAt: Date.now(),
    }));
    broadcastState(get());
  },

  triggerDemoScenario: (scenario) => {
    if (scenario === 'vm_browser_approval') {
      set({ activeTab: 'chat', activeThreadId: 'thread-main' });
      runVmBrowserSimulation('thread-main', set, get);
      return;
    }
    if (scenario === 'podcast_generate') {
      set({ activeTab: 'chat', activeThreadId: 'thread-main' });
      get().togglePodcastPlay(SEED_PODCAST_SHALOTT.id);
      set({
        banner: {
          id: `bn-pod-play-${Date.now()}`,
          title: { zh: '正在播放播客', en: 'Playing Podcast' },
          body: SEED_PODCAST_SHALOTT.title,
          targetTab: 'chat',
          threadId: 'thread-main',
          timestamp: Date.now(),
        },
      });
      return;
    }
    if (scenario === 'split_space_build') {
      set({
        activeTab: 'split',
        activeSpaceId: 'space-classical-prompts',
        splitDraft:
          get().locale === 'zh-CN'
            ? '我想创建一个空间，关于本周美术馆展览清单'
            : 'I want to create a Space for this week’s museum guide',
      });
      return;
    }
    if (scenario === 'muse_connect_sync') {
      set({ activeTab: 'connect' });
      get().addSimulatedConnection();
    }
  },

  resetWorkspace: () => {
    clearAllTimers();
    const initial = buildInitialData();
    set({
      ...initial,
      resolvedTheme: computeResolvedTheme(initial.themePreference),
      syncPulseAt: Date.now(),
    });
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // 忽略
    }
    broadcastState(get());
  },
}));

export function initMuseCrossTabSync(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  // 从 localStorage 恢复一次状态
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
      isApplyingRemote = true;
      useMuseStore.setState((s) => ({
        ...s,
        ...parsed,
        resolvedTheme: computeResolvedTheme(parsed.themePreference ?? s.themePreference),
      }));
      isApplyingRemote = false;
    }
  } catch {
    isApplyingRemote = false;
  }

  if (typeof BroadcastChannel !== 'undefined' && !syncChannel) {
    syncChannel = new BroadcastChannel(CHANNEL_NAME);
  }

  const onMessage = (event: MessageEvent) => {
    const data = event.data as { sender?: string; payload?: Partial<PersistedSlice> } | null;
    if (!data || data.sender === INSTANCE_ID || !data.payload) return;
    isApplyingRemote = true;
    useMuseStore.setState((s) => ({
      ...s,
      ...data.payload,
      resolvedTheme: computeResolvedTheme(data.payload?.themePreference ?? s.themePreference),
      syncPulseAt: Date.now(),
    }));
    isApplyingRemote = false;
  };

  syncChannel?.addEventListener('message', onMessage);

  const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onThemeChange = () => {
    const cur = useMuseStore.getState();
    if (cur.themePreference === 'system') {
      useMuseStore.setState({ resolvedTheme: resolveSystemTheme() });
    }
  };
  mediaQuery?.addEventListener?.('change', onThemeChange);

  return () => {
    syncChannel?.removeEventListener('message', onMessage);
    mediaQuery?.removeEventListener?.('change', onThemeChange);
  };
}
