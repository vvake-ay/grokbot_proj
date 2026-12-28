import { create } from 'zustand';
import {
  APPROVAL_TTL_MS,
  WORKSPACE_SCHEMA_VERSION,
  createInitialWorkspaceState,
} from './seedData';
import {
  CURSOR_WAYPOINTS,
  CURSOR_WAYPOINTS_ZH,
  buildSimulatedReply,
  clearAllScheduledTimers,
  createId,
  formatTimeLabel,
  getSceneForBot,
  getTransportAdapter,
  scheduleTimer,
} from './simulator';
import type {
  ApprovalRulePolicy,
  AuditLogEntry,
  Bot,
  BotSkill,
  DemoScenario,
  GrokBotStore,
  Locale,
  Message,
  NotificationItem,
  PushBannerEvent,
  ResolvedTheme,
  RoutineItem,
  ScreenContextPayload,
  SyncEnvelope,
  ThemePreference,
  WorkspaceSnapshot,
} from './types';

export const STORAGE_KEY = 'grok-bot-workspace-v1';
export const SYNC_CHANNEL_NAME = 'grok-bot-sync-v1';

const CLIENT_ID = `client-${Math.random().toString(36).slice(2, 10)}`;

let syncChannel: BroadcastChannel | null = null;
let teachTimerHandle: ReturnType<typeof setInterval> | null = null;
let cursorWaypointIndex = 0;
let isApplyingRemoteSync = false;
let listenersBound = false;

function normalizeLocale(value: unknown): Locale {
  return value === 'zh-CN' ? 'zh-CN' : 'en';
}

function applyDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = locale;
  }
}

function resolveThemeValue(pref: ThemePreference): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function stopTeachInterval(): void {
  if (teachTimerHandle !== null) {
    clearInterval(teachTimerHandle);
    teachTimerHandle = null;
  }
}

function extractSnapshot(state: GrokBotStore): WorkspaceSnapshot {
  return {
    version: state.version,
    locale: state.locale,
    themePreference: state.themePreference,
    activeDesktopBotId: state.activeDesktopBotId,
    activeMobileBotId: state.activeMobileBotId,
    sections: state.sections,
    bots: state.bots,
    messagesByBot: state.messagesByBot,
    cloudComputer: state.cloudComputer,
    routines: state.routines,
    auditLogs: state.auditLogs,
    phoneConnectors: state.phoneConnectors,
    appConnectors: state.appConnectors,
    approvalRules: state.approvalRules,
    autoReviewEnabled: state.autoReviewEnabled,
    exploreTemplates: state.exploreTemplates,
    notifications: state.notifications,
    activePushBanner: state.activePushBanner,
    meeting: state.meeting,
    lastSyncedAt: state.lastSyncedAt,
  };
}

function isValidSnapshot(value: unknown): value is WorkspaceSnapshot {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<WorkspaceSnapshot>;
  return (
    candidate.version === WORKSPACE_SCHEMA_VERSION &&
    Array.isArray(candidate.bots) &&
    candidate.bots.length > 0 &&
    Array.isArray(candidate.sections) &&
    typeof candidate.messagesByBot === 'object' &&
    candidate.messagesByBot !== null &&
    typeof candidate.cloudComputer === 'object' &&
    candidate.cloudComputer !== null
  );
}

function loadPersistedSnapshot(): WorkspaceSnapshot | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidSnapshot(parsed)) return null;
    return {
      ...parsed,
      locale: normalizeLocale((parsed as Partial<WorkspaceSnapshot>).locale),
    };
  } catch {
    return null;
  }
}

function getOrCreateSyncChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!syncChannel) {
    try {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return syncChannel;
}

function persistAndBroadcast(snapshot: WorkspaceSnapshot): void {
  if (isApplyingRemoteSync) return;

  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }

  const channel = getOrCreateSyncChannel();
  if (channel) {
    const envelope: SyncEnvelope = {
      clientId: CLIENT_ID,
      timestamp: Date.now(),
      snapshot,
    };
    try {
      channel.postMessage(envelope);
    } catch {
      // Ignore closed channel errors.
    }
  }
}

function computeBotStatusAfterApproval(messages: Message[]): Bot['status'] {
  const hasPending = messages.some((m) => m.approval?.status === 'pending' || m.approval?.status === 'submitting');
  return hasPending ? 'needs_approval' : 'completed';
}

function appendAuditLog(
  logs: AuditLogEntry[],
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>,
  locale: Locale = 'en'
): AuditLogEntry[] {
  const newEntry: AuditLogEntry = {
    id: createId('log'),
    timestamp: formatTimeLabel(new Date(), locale),
    ...entry,
  };
  return [newEntry, ...logs].slice(0, 60);
}

const initialSnapshot = loadPersistedSnapshot() ?? createInitialWorkspaceState();

export const useGrokBotStore = create<GrokBotStore>((set, get) => {
  const commit = (updater: (state: GrokBotStore) => Partial<GrokBotStore>, shouldBroadcast = true) => {
    set((state) => {
      const patch = updater(state);
      const nextLocale = patch.locale ?? state.locale;
      return {
        ...patch,
        lastSyncedAt: patch.lastSyncedAt ?? formatTimeLabel(new Date(), nextLocale),
        syncPulseAt: shouldBroadcast ? Date.now() : state.syncPulseAt,
      };
    });
    if (shouldBroadcast) {
      persistAndBroadcast(extractSnapshot(get()));
    }
  };

  return {
    ...initialSnapshot,
    resolvedTheme: resolveThemeValue(initialSnapshot.themePreference),
    highlightedApprovalId: null,
    syncPulseAt: Date.now(),
    isOffline: false,

    setLocale: (locale) => {
      const nextLocale = normalizeLocale(locale);
      applyDocumentLang(nextLocale);
      commit(() => ({
        locale: nextLocale,
      }));
    },

    toggleLocale: () => {
      const nextLocale: Locale = get().locale === 'zh-CN' ? 'en' : 'zh-CN';
      applyDocumentLang(nextLocale);
      commit(() => ({
        locale: nextLocale,
      }));
    },

    setThemePreference: (pref) => {
      commit(() => ({
        themePreference: pref,
        resolvedTheme: resolveThemeValue(pref),
      }));
    },

    setResolvedTheme: (theme) => {
      set({ resolvedTheme: theme });
    },

    setActiveDesktopBot: (botId) => {
      commit((state) => ({
        activeDesktopBotId: botId,
        bots: state.bots.map((b) => (b.id === botId ? { ...b, unreadCount: 0 } : b)),
      }));
    },

    setActiveMobileBot: (botId) => {
      commit((state) => ({
        activeMobileBotId: botId,
        bots: state.bots.map((b) => (b.id === botId ? { ...b, unreadCount: 0 } : b)),
      }));
    },

    setHighlightedApprovalId: (approvalId) => {
      set({ highlightedApprovalId: approvalId });
    },

    dismissPushBanner: () => {
      commit(() => ({ activePushBanner: null }));
    },

    openPushBanner: (banner) => {
      const target = banner ?? get().activePushBanner;
      if (!target) return;
      commit((state) => ({
        activePushBanner: null,
        activeMobileBotId: target.botId,
        highlightedApprovalId: target.approvalId ?? null,
        bots: state.bots.map((b) => (b.id === target.botId ? { ...b, unreadCount: 0 } : b)),
        notifications: target.approvalId
          ? state.notifications.map((n) => (n.approvalId === target.approvalId ? { ...n, read: true } : n))
          : state.notifications,
      }));
    },

    markNotificationRead: (notificationId) => {
      commit((state) => ({
        notifications: state.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      }));
    },

    markAllNotificationsRead: () => {
      commit((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      }));
    },

    sendMessage: (botId, text, options = {}) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const bot = get().bots.find((b) => b.id === botId);
      if (!bot) return;

      const locale = get().locale;
      const timeLabel = formatTimeLabel(new Date(), locale);
      const userMsg: Message = {
        id: createId('msg-u'),
        botId,
        kind: 'user',
        text: trimmed,
        timestamp: timeLabel,
        mentions: options.mentions,
      };

      const plan = buildSimulatedReply(bot, trimmed, {
        forceApproval: options.forceApproval,
        approvalCategory: options.approvalCategory,
        locale,
      });
      const sceneInfo = getSceneForBot(botId, locale);

      commit((state) => ({
        bots: state.bots.map((b) =>
          b.id === botId
            ? {
                ...b,
                status: 'working',
                workingLabel: plan.workingLabel,
                lastActivityAt: timeLabel,
                lastPreview: trimmed,
              }
            : b
        ),
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: [...(state.messagesByBot[botId] ?? []), userMsg],
        },
        cloudComputer: {
          ...state.cloudComputer,
          scene: sceneInfo.scene,
          url: sceneInfo.url,
          statusText: `${bot.name} · ${plan.workingLabel}`,
          inControl: false,
          agentCursor: {
            x: 38,
            y: 40,
            clicking: false,
            actor: 'bot',
            label: bot.name,
          },
        },
      }));

      const adapter = getTransportAdapter();
      if (adapter) {
        void adapter.sendPrompt({ botId, text: trimmed, mentions: options.mentions });
      }

      // Mid-step cursor & terminal feedback
      scheduleTimer(() => {
        const exists = get().bots.some((b) => b.id === botId);
        if (!exists) return;
        commit((state) => ({
          cloudComputer: {
            ...state.cloudComputer,
            agentCursor: {
              x: 58,
              y: 52,
              clicking: true,
              actor: 'bot',
              label: bot.name,
            },
            terminalLines: [...state.cloudComputer.terminalLines, plan.terminalLine].slice(-30),
          },
        }));
      }, 420);

      // Final simulated agent reply + receipt + optional approval card
      scheduleTimer(() => {
        const currentBot = get().bots.find((b) => b.id === botId);
        if (!currentBot) return;
        const replyLocale = get().locale;
        const replyIsZh = replyLocale === 'zh-CN';
        const replyTime = formatTimeLabel(new Date(), replyLocale);

        const agentMsg: Message = {
          id: createId('msg-a'),
          botId,
          kind: 'agent',
          text: plan.replyText,
          timestamp: replyTime,
        };

        const receiptMsg: Message = {
          id: createId('msg-r'),
          botId,
          kind: 'receipt',
          text: plan.receiptText,
          timestamp: replyTime,
          receiptItems: plan.receiptItems,
        };

        const appended: Message[] = [agentMsg, receiptMsg];
        let newNotification: NotificationItem | null = null;
        let newPushBanner: PushBannerEvent | null = null;

        if (plan.approval) {
          const approvalMsg: Message = {
            id: createId('msg-ap'),
            botId,
            kind: 'approval',
            timestamp: replyTime,
            approval: plan.approval,
          };
          appended.push(approvalMsg);

          newNotification = {
            id: createId('nt'),
            botId,
            messageId: approvalMsg.id,
            approvalId: plan.approval.id,
            title: `${plan.approval.eyebrow} · ${plan.approval.title}`,
            body: plan.approval.subtitle,
            timestamp: replyTime,
            kind: 'approval',
            read: false,
            expiresAt: plan.approval.expiresAt,
          };

          newPushBanner = {
            id: createId('push'),
            botId,
            botName: currentBot.name,
            botShape: currentBot.shape,
            botColor: currentBot.color,
            messageId: approvalMsg.id,
            approvalId: plan.approval.id,
            title: plan.approval.eyebrow,
            body: plan.approval.title,
            timestamp: Date.now(),
          };
        }

        commit((state) => ({
          bots: state.bots.map((b) =>
            b.id === botId
              ? {
                  ...b,
                  status: plan.approval ? 'needs_approval' : 'completed',
                  workingLabel: undefined,
                  unreadCount:
                    plan.approval && state.activeMobileBotId !== botId ? b.unreadCount + 1 : b.unreadCount,
                  lastActivityAt: replyTime,
                  lastPreview: plan.approval
                    ? replyIsZh
                      ? `待审批 · ${plan.approval.title}`
                      : `Needs OK · ${plan.approval.title}`
                    : plan.replyText,
                }
              : b
          ),
          messagesByBot: {
            ...state.messagesByBot,
            [botId]: [...(state.messagesByBot[botId] ?? []), ...appended],
          },
          cloudComputer: {
            ...state.cloudComputer,
            statusText: plan.approval
              ? replyIsZh
                ? `等待你的确认 · ${currentBot.name}`
                : `Waiting for your OK · ${currentBot.name}`
              : replyIsZh
                ? `空闲 · ${currentBot.name}`
                : `Idle · ${currentBot.name}`,
            agentCursor: {
              ...state.cloudComputer.agentCursor,
              clicking: false,
            },
            steps: [plan.stepEntry, ...state.cloudComputer.steps].slice(0, 12),
          },
          notifications: newNotification ? [newNotification, ...state.notifications] : state.notifications,
          activePushBanner: newPushBanner ?? state.activePushBanner,
          auditLogs: appendAuditLog(
            state.auditLogs,
            {
              channel: 'action',
              actor: currentBot.name,
              botId,
              action: plan.approval ? 'approval.requested' : 'message.completed',
              detail: plan.approval
                ? replyIsZh
                  ? `已加入审批队列：${plan.approval.title}`
                  : `Queued approval: ${plan.approval.title}`
                : trimmed,
              status: plan.approval ? 'warning' : 'ok',
            },
            replyLocale
          ),
        }));
      }, 950);
    },

    resolveApproval: (botId, messageId, decision, ruleChoice) => {
      const targetMsg = (get().messagesByBot[botId] ?? []).find((m) => m.id === messageId);
      const approval = targetMsg?.approval;
      if (!approval || approval.status !== 'pending') return;

      const resolvedRule = ruleChoice ?? (decision === 'approve' ? 'once' : 'deny_once');

      // Step 1: Enter submitting state
      commit((state) => ({
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: (state.messagesByBot[botId] ?? []).map((m) =>
            m.id === messageId && m.approval
              ? {
                  ...m,
                  approval: {
                    ...m.approval,
                    status: 'submitting',
                    ruleChoice: resolvedRule,
                  },
                }
              : m
          ),
        },
      }));

      const adapter = getTransportAdapter();
      if (adapter) {
        void adapter.resolveApproval({
          botId,
          messageId,
          approvalId: approval.id,
          decision,
          ruleChoice: resolvedRule,
        });
      }

      // Step 2: Settle to approved / denied after 450ms
      scheduleTimer(() => {
        const bot = get().bots.find((b) => b.id === botId);
        if (!bot) return;

        const locale = get().locale;
        const isZh = locale === 'zh-CN';
        const nowLabel = formatTimeLabel(new Date(), locale);
        const finalStatus = decision === 'approve' ? 'approved' : 'denied';
        const ruleLabelZh: Record<string, string> = {
          once: '仅本次',
          always: '始终允许',
          deny_once: '本次拒绝',
          never: '永不允许',
        };
        const receiptText = isZh
          ? decision === 'approve'
            ? approval.category === 'send'
              ? `已批准 · ${approval.title} 正在发送中。`
              : `已批准 · ${approval.title} 已执行并同步。`
            : `已拒绝 · ${approval.title} 已拦截，未发送任何更改。`
          : decision === 'approve'
            ? approval.category === 'send'
              ? `Approved · ${approval.title} is sending now.`
              : `Approved · ${approval.title} executed and synced.`
            : `Discarded · ${approval.title} held back with no changes sent.`;

        const followUpMsg: Message = {
          id: createId('msg-res'),
          botId,
          kind: 'receipt',
          text: receiptText,
          timestamp: nowLabel,
          receiptItems: [
            {
              id: createId('rc'),
              label: approval.title,
              detail: isZh
                ? decision === 'approve'
                  ? `已批准（${ruleLabelZh[resolvedRule] ?? resolvedRule}）`
                  : `已拒绝（${ruleLabelZh[resolvedRule] ?? resolvedRule}）`
                : decision === 'approve'
                  ? `approved (${resolvedRule})`
                  : `denied (${resolvedRule})`,
              done: decision === 'approve',
            },
          ],
        };

        let policyToAdd: ApprovalRulePolicy | null = null;
        if (resolvedRule === 'always') policyToAdd = 'always_allow';
        if (resolvedRule === 'never') policyToAdd = 'never';

        commit((state) => {
          const updatedThread = [
            ...(state.messagesByBot[botId] ?? []).map((m) =>
              m.id === messageId && m.approval
                ? {
                    ...m,
                    approval: {
                      ...m.approval,
                      status: finalStatus as 'approved' | 'denied',
                      resolvedAt: nowLabel,
                      ruleChoice: resolvedRule,
                    },
                  }
                : m
            ),
            followUpMsg,
          ];

          const nextRules = policyToAdd
            ? [
                {
                  id: createId('rule'),
                  pattern: approval.title,
                  scope: `${bot.name} · ${approval.category}`,
                  policy: policyToAdd,
                },
                ...state.approvalRules,
              ]
            : state.approvalRules;

          return {
            messagesByBot: {
              ...state.messagesByBot,
              [botId]: updatedThread,
            },
            bots: state.bots.map((b) =>
              b.id === botId
                ? {
                    ...b,
                    status: computeBotStatusAfterApproval(updatedThread),
                    lastActivityAt: nowLabel,
                    lastPreview: receiptText,
                  }
                : b
            ),
            approvalRules: nextRules,
            notifications: state.notifications.map((n) =>
              n.approvalId === approval.id ? { ...n, read: true } : n
            ),
            activePushBanner:
              state.activePushBanner?.approvalId === approval.id ? null : state.activePushBanner,
            highlightedApprovalId:
              state.highlightedApprovalId === approval.id ? null : state.highlightedApprovalId,
            auditLogs: appendAuditLog(
              state.auditLogs,
              {
                channel: 'action',
                actor: isZh ? '你' : 'You',
                botId,
                action: decision === 'approve' ? 'approval.approved' : 'approval.denied',
                detail: `${approval.title} (${resolvedRule})`,
                status: decision === 'approve' ? 'ok' : 'blocked',
              },
              locale
            ),
          };
        });
      }, 450);
    },

    toggleReaction: (botId, messageId, emoji) => {
      commit((state) => ({
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: (state.messagesByBot[botId] ?? []).map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions ?? [];
            const existing = current.find((r) => r.emoji === emoji);
            if (!existing) {
              return { ...m, reactions: [...current, { emoji, count: 1, byMe: true }] };
            }
            if (existing.byMe) {
              const nextCount = existing.count - 1;
              return {
                ...m,
                reactions:
                  nextCount <= 0
                    ? current.filter((r) => r.emoji !== emoji)
                    : current.map((r) => (r.emoji === emoji ? { ...r, count: nextCount, byMe: false } : r)),
              };
            }
            return {
              ...m,
              reactions: current.map((r) =>
                r.emoji === emoji ? { ...r, count: r.count + 1, byMe: true } : r
              ),
            };
          }),
        },
      }));
    },

    selectChoiceOption: (botId, messageId, optionId) => {
      commit((state) => ({
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: (state.messagesByBot[botId] ?? []).map((m) => {
            if (m.id !== messageId || !m.choiceOptions) return m;
            return {
              ...m,
              choiceOptions: m.choiceOptions.map((opt) => ({
                ...opt,
                selected: opt.id === optionId,
              })),
            };
          }),
        },
      }));
    },

    togglePinBot: (botId) => {
      commit((state) => ({
        bots: state.bots.map((b) =>
          b.id === botId
            ? {
                ...b,
                pinned: !b.pinned,
                sectionId: !b.pinned ? 'pinned' : 'workspace',
              }
            : b
        ),
      }));
    },

    toggleMuteBot: (botId) => {
      commit((state) => ({
        bots: state.bots.map((b) => (b.id === botId ? { ...b, muted: !b.muted } : b)),
      }));
    },

    toggleSectionCollapsed: (sectionId) => {
      commit((state) => ({
        sections: state.sections.map((s) => (s.id === sectionId ? { ...s, collapsed: !s.collapsed } : s)),
      }));
    },

    createBot: (input) => {
      const id = createId('bot');
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      const nowLabel = formatTimeLabel(new Date(), locale);
      const skill: BotSkill | null = input.defaultSkill
        ? {
            id: createId('sk'),
            title: input.defaultSkill,
            description: input.description,
            steps: isZh
              ? ['从工作区加载上下文', '执行任务并生成执行回执']
              : ['Load context from workspace', 'Execute task and post receipt'],
            source: 'built_in',
            createdAt: nowLabel,
          }
        : null;

      const newBot: Bot = {
        id,
        name: input.name,
        role: input.role,
        description: input.description,
        shape: input.shape,
        color: input.color,
        pinned: Boolean(input.pinned),
        muted: false,
        sectionId: input.pinned ? 'pinned' : input.sectionId ?? 'workspace',
        status: 'idle',
        unreadCount: 0,
        lastActivityAt: nowLabel,
        lastPreview: input.samplePrompt ?? input.description,
        originTag: input.originTag ?? (isZh ? '已同步 · macOS' : 'Synced · macOS'),
        memoryNotes: [],
        skills: skill ? [skill] : [],
      };

      const welcomeMessage: Message = {
        id: createId('msg-w'),
        botId: id,
        kind: 'agent',
        text: isZh
          ? input.samplePrompt
            ? `${input.name} 已就绪。可以试试：「${input.samplePrompt}」`
            : `${input.name} 已加入工作区，随时可以开始协作。`
          : input.samplePrompt
            ? `${input.name} is ready. Try: “${input.samplePrompt}”`
            : `${input.name} joined your workspace and is ready to help.`,
        timestamp: nowLabel,
        groupDivider: isZh ? '今天' : 'Today',
      };

      commit((state) => ({
        bots: [...state.bots, newBot],
        messagesByBot: {
          ...state.messagesByBot,
          [id]: [welcomeMessage],
        },
        auditLogs: appendAuditLog(
          state.auditLogs,
          {
            channel: 'audit',
            actor: isZh ? '你' : 'You',
            botId: id,
            action: 'bot.created',
            detail: isZh ? `已添加 ${newBot.name}（${newBot.role}）` : `Added ${newBot.name} (${newBot.role})`,
            status: 'ok',
          },
          locale
        ),
      }));

      return newBot;
    },

    installExploreBot: (templateId, options = {}) => {
      const template = get().exploreTemplates.find((t) => t.id === templateId);
      if (!template) return null;
      const isZh = get().locale === 'zh-CN';

      const existing = get().bots.find((b) => b.name.toLowerCase() === template.name.toLowerCase());
      if (existing) {
        commit(() => ({
          activeDesktopBotId: options.selectOnDesktop ? existing.id : get().activeDesktopBotId,
          activeMobileBotId: options.selectOnMobile ? existing.id : get().activeMobileBotId,
        }));
        return existing;
      }

      const installed = get().createBot({
        name: template.name,
        role:
          template.category === 'Featured'
            ? isZh
              ? `由 ${template.creator} 创建`
              : `By ${template.creator}`
            : isZh
              ? 'Grok Bot 团队'
              : 'Grok Bot Team',
        description: template.tagline,
        shape: template.shape,
        color: template.color,
        sectionId: 'workspace',
        pinned: false,
        originTag: isZh ? `探索 · ${template.creator}` : `Explore · ${template.creator}`,
        samplePrompt: template.samplePrompt,
        defaultSkill: template.defaultSkill,
      });

      commit(() => ({
        activeDesktopBotId: options.selectOnDesktop ? installed.id : get().activeDesktopBotId,
        activeMobileBotId: options.selectOnMobile ? installed.id : get().activeMobileBotId,
      }));

      return installed;
    },

    clearBotMemory: (botId, index) => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      commit((state) => ({
        bots: state.bots.map((b) =>
          b.id === botId
            ? {
                ...b,
                memoryNotes: b.memoryNotes.filter((_, i) => i !== index),
              }
            : b
        ),
        auditLogs: appendAuditLog(
          state.auditLogs,
          {
            channel: 'audit',
            actor: isZh ? '你' : 'You',
            botId,
            action: 'memory.removed',
            detail: isZh ? `已移除记忆条目 #${index + 1}` : `Removed memory note #${index + 1}`,
            status: 'ok',
          },
          locale
        ),
      }));
    },

    setDesktopCloudOpen: (open) => {
      commit((state) => ({
        cloudComputer: { ...state.cloudComputer, openDesktop: open },
      }));
    },

    setMobileCloudDetent: (detent) => {
      commit((state) => ({
        cloudComputer: { ...state.cloudComputer, mobileDetent: detent },
      }));
    },

    setCloudTab: (tab) => {
      commit((state) => ({
        cloudComputer: { ...state.cloudComputer, activeTab: tab },
      }));
    },

    setCloudScene: (scene) => {
      const urlMap = {
        zendesk: 'https://acme.zendesk.com/agent/tickets/4821',
        analytics: 'https://analytics.pendel.co/reports/weekly-funnel',
        presskit: 'https://drive.pendel.co/press-kit/v3',
        gmail: 'https://mail.google.com/mail/u/0/#drafts',
        invoices: 'https://app.pendel.co/finance/q4-invoices',
      } as const;
      commit((state) => ({
        cloudComputer: {
          ...state.cloudComputer,
          scene,
          url: urlMap[scene],
        },
      }));
    },

    toggleCloudControl: (forceValue) => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      commit((state) => {
        const nextControl = forceValue ?? !state.cloudComputer.inControl;
        return {
          cloudComputer: {
            ...state.cloudComputer,
            inControl: nextControl,
            statusText: nextControl
              ? isZh
                ? '等待 SSO / 二次验证确认'
                : 'Waiting for SSO / 2FA confirmation'
              : isZh
                ? '自主执行模式运行中'
                : 'Autonomous mode active',
            agentCursor: nextControl
              ? { x: 54, y: 44, clicking: false, actor: 'you', label: isZh ? '你' : 'You' }
              : { x: 42, y: 38, clicking: false, actor: 'bot', label: 'Launch Bot' },
          },
          auditLogs: appendAuditLog(
            state.auditLogs,
            {
              channel: 'action',
              actor: nextControl ? (isZh ? '你' : 'You') : isZh ? '云端电脑' : 'Cloud Computer',
              action: nextControl ? 'control.taken' : 'control.returned',
              detail: nextControl
                ? isZh
                  ? '人工操作员已接管云端电脑控制权。'
                  : 'Human operator took control of Cloud Computer.'
                : isZh
                  ? '控制权已交还 Bot。'
                  : 'Control returned to Bot.',
              status: nextControl ? 'warning' : 'ok',
            },
            locale
          ),
        };
      });
    },

    simulateAgentCursorStep: () => {
      const isZh = get().locale === 'zh-CN';
      const waypoints = isZh ? CURSOR_WAYPOINTS_ZH : CURSOR_WAYPOINTS;
      const waypoint = waypoints[cursorWaypointIndex % waypoints.length];
      cursorWaypointIndex += 1;
      const activeBot = get().bots.find((b) => b.id === get().activeDesktopBotId);
      commit((state) => ({
        cloudComputer: {
          ...state.cloudComputer,
          inControl: false,
          statusText: `${activeBot?.name ?? 'Bot'} · ${waypoint.label}`,
          agentCursor: {
            x: waypoint.x,
            y: waypoint.y,
            clicking: waypoint.clicking,
            actor: 'bot',
            label: activeBot?.name ?? 'Bot',
          },
        },
      }));
    },

    startTeachTask: (botId) => {
      stopTeachInterval();
      const isZh = get().locale === 'zh-CN';
      const bot = get().bots.find((b) => b.id === botId);
      const botName = bot?.name ?? (isZh ? '每周报表' : 'Weekly Reporting');

      commit((state) => ({
        cloudComputer: {
          ...state.cloudComputer,
          openDesktop: true,
          mobileDetent: state.cloudComputer.mobileDetent === 'collapsed' ? 'half' : state.cloudComputer.mobileDetent,
          activeTab: 'browser',
          scene: 'analytics',
          url: 'https://analytics.pendel.co/reports/weekly-funnel',
          inControl: false,
          statusText: isZh ? `${botName} 正在观看并学习` : `${botName} is watching and learning`,
          teachTask: {
            recording: true,
            elapsedSec: 0,
            botId,
            botName,
            capturedSteps: [isZh ? '已打开每周漏斗看板' : 'Opened weekly funnel dashboard'],
            lastDraftSkill: state.cloudComputer.teachTask.lastDraftSkill,
          },
        },
      }));

      if (typeof setInterval !== 'undefined') {
        teachTimerHandle = setInterval(() => {
          get().tickTeachTask();
        }, 1000);
      }
    },

    recordTeachStep: (step) => {
      const cleaned = step.trim();
      if (!cleaned) return;
      commit((state) => {
        if (!state.cloudComputer.teachTask.recording) return {};
        return {
          cloudComputer: {
            ...state.cloudComputer,
            teachTask: {
              ...state.cloudComputer.teachTask,
              capturedSteps: [...state.cloudComputer.teachTask.capturedSteps, cleaned],
            },
          },
        };
      });
    },

    tickTeachTask: () => {
      const teach = get().cloudComputer.teachTask;
      if (!teach.recording) return;
      set((state) => ({
        cloudComputer: {
          ...state.cloudComputer,
          teachTask: {
            ...state.cloudComputer.teachTask,
            elapsedSec: Math.min(600, state.cloudComputer.teachTask.elapsedSec + 1),
          },
        },
      }));
    },

    stopTeachTask: () => {
      stopTeachInterval();
      const state = get();
      const teach = state.cloudComputer.teachTask;
      if (!teach.recording) return;

      const locale = state.locale;
      const isZh = locale === 'zh-CN';
      const targetBotId = teach.botId ?? state.activeDesktopBotId;
      const nowLabel = formatTimeLabel(new Date(), locale);
      const steps =
        teach.capturedSteps.length > 0
          ? teach.capturedSteps
          : [isZh ? '已从云端电脑捕获工作流步骤' : 'Captured workflow steps from Cloud Computer'];
      const skillTitle = isZh ? `${teach.botName} 流程` : `${teach.botName} flow`;

      const draftSkill: BotSkill = {
        id: createId('sk-taught'),
        title: skillTitle,
        description: isZh
          ? `由「教它做任务」录制（耗时 ${teach.elapsedSec} 秒，共 ${steps.length} 步）。`
          : `Recorded from Teach a task (${teach.elapsedSec}s, ${steps.length} steps).`,
        trigger: `/${teach.botName.toLowerCase().replace(/\s+/g, '-')}`,
        steps,
        source: 'taught',
        createdAt: nowLabel,
      };

      const newRoutine: RoutineItem = {
        id: createId('rt'),
        botId: targetBotId,
        title: skillTitle,
        scheduleLabel: isZh ? '工作日 09:00' : 'Weekdays 09:00',
        dayIndices: [1, 2, 3, 4, 5],
        hour: 9,
        triggerType: 'cron',
        skillName: skillTitle,
        enabled: true,
        lastStatus: 'success',
        lastRunAt: isZh ? '刚刚录制' : 'Just recorded',
        nextRunAt: isZh ? '明天 9:00' : 'Tomorrow 9:00 AM',
      };

      const systemMsg: Message = {
        id: createId('msg-sys'),
        botId: targetBotId,
        kind: 'system',
        text: isZh
          ? `已创建定时任务 · ${skillTitle}（${steps.length} 步）`
          : `Created routine · ${skillTitle} (${steps.length} steps)`,
        timestamp: nowLabel,
      };

      commit((s) => ({
        bots: s.bots.map((b) =>
          b.id === targetBotId
            ? {
                ...b,
                skills: [draftSkill, ...b.skills],
                lastActivityAt: nowLabel,
                lastPreview: isZh ? `已创建定时任务 · ${skillTitle}` : `Created routine · ${skillTitle}`,
              }
            : b
        ),
        messagesByBot: {
          ...s.messagesByBot,
          [targetBotId]: [...(s.messagesByBot[targetBotId] ?? []), systemMsg],
        },
        routines: [newRoutine, ...s.routines],
        cloudComputer: {
          ...s.cloudComputer,
          statusText: isZh ? '技能草稿已就绪，待审阅' : 'Draft skill ready for review',
          teachTask: {
            recording: false,
            elapsedSec: 0,
            botId: null,
            botName: teach.botName,
            capturedSteps: [],
            lastDraftSkill: { title: skillTitle, steps },
          },
        },
        auditLogs: appendAuditLog(
          s.auditLogs,
          {
            channel: 'action',
            actor: teach.botName,
            botId: targetBotId,
            action: 'teach.saved_skill',
            detail: isZh
              ? `技能草稿「${skillTitle}」（${steps.length} 步）已保存并关联定时任务。`
              : `Draft skill "${skillTitle}" (${steps.length} steps) saved and linked to routine.`,
            status: 'ok',
          },
          locale
        ),
      }));
    },

    injectScreenSelection: (botId, payload: ScreenContextPayload) => {
      const bot = get().bots.find((b) => b.id === botId);
      if (!bot) return;
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      const nowLabel = formatTimeLabel(new Date(), locale);

      const ctxMsg: Message = {
        id: createId('msg-ctx'),
        botId,
        kind: 'screen_context',
        text: payload.excerpt,
        screenContext: payload,
        timestamp: nowLabel,
      };

      commit((state) => ({
        activeDesktopBotId: botId,
        bots: state.bots.map((b) =>
          b.id === botId
            ? {
                ...b,
                status: 'working',
                workingLabel: isZh ? `正在读取 ${payload.sourceApp}` : `Reading ${payload.sourceApp}`,
                lastActivityAt: nowLabel,
                lastPreview: isZh ? `圈选对话 · ${payload.regionLabel}` : `Point & Chat · ${payload.regionLabel}`,
              }
            : b
        ),
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: [...(state.messagesByBot[botId] ?? []), ctxMsg],
        },
        auditLogs: appendAuditLog(
          state.auditLogs,
          {
            channel: 'action',
            actor: isZh ? '你' : 'You',
            botId,
            action: 'screen.injected',
            detail: `${payload.sourceApp} · ${payload.regionLabel}`,
            status: 'ok',
          },
          locale
        ),
      }));

      scheduleTimer(() => {
        const currentBot = get().bots.find((b) => b.id === botId);
        if (!currentBot) return;
        const replyLocale = get().locale;
        const replyIsZh = replyLocale === 'zh-CN';
        const replyTime = formatTimeLabel(new Date(), replyLocale);
        const analysisMsg: Message = {
          id: createId('msg-ctx-r'),
          botId,
          kind: 'agent',
          text: replyIsZh
            ? `我已查看来自 ${payload.sourceApp} 的「${payload.regionLabel}」。提取到的关键信息：「${payload.excerpt.slice(0, 72)}」。需要将它转为后续待办动作吗？`
            : `I inspected “${payload.regionLabel}” from ${payload.sourceApp}. Key detail noted: “${payload.excerpt.slice(0, 72)}”. Want me to turn this into a follow-up action?`,
          timestamp: replyTime,
        };
        commit((state) => ({
          bots: state.bots.map((b) =>
            b.id === botId
              ? {
                  ...b,
                  status: 'idle',
                  workingLabel: undefined,
                  lastActivityAt: replyTime,
                  lastPreview: analysisMsg.text ?? '',
                }
              : b
          ),
          messagesByBot: {
            ...state.messagesByBot,
            [botId]: [...(state.messagesByBot[botId] ?? []), analysisMsg],
          },
        }));
      }, 650);
    },

    toggleRoutine: (routineId) => {
      const isZh = get().locale === 'zh-CN';
      commit((state) => ({
        routines: state.routines.map((r) =>
          r.id === routineId
            ? {
                ...r,
                enabled: !r.enabled,
                nextRunAt: !r.enabled
                  ? isZh
                    ? '已排期'
                    : 'Scheduled'
                  : isZh
                    ? '已暂停'
                    : 'Paused',
              }
            : r
        ),
      }));
    },

    runRoutineNow: (routineId) => {
      const routine = get().routines.find((r) => r.id === routineId);
      if (!routine) return;
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      const nowLabel = formatTimeLabel(new Date(), locale);

      const notification: NotificationItem = {
        id: createId('nt'),
        botId: routine.botId,
        title: isZh ? `定时任务已执行 · ${routine.title}` : `Routine executed · ${routine.title}`,
        body: isZh
          ? `技能「${routine.skillName}」已顺利完成。`
          : `Skill "${routine.skillName}" completed cleanly.`,
        timestamp: nowLabel,
        kind: 'routine',
        read: false,
      };

      const systemMsg: Message = {
        id: createId('msg-rt'),
        botId: routine.botId,
        kind: 'system',
        text: isZh ? `已运行定时任务 · ${routine.title}` : `Ran routine · ${routine.title}`,
        timestamp: nowLabel,
      };

      commit((state) => ({
        routines: state.routines.map((r) =>
          r.id === routineId
            ? { ...r, lastStatus: 'success', lastRunAt: isZh ? `今天 ${nowLabel}` : `Today ${nowLabel}` }
            : r
        ),
        messagesByBot: {
          ...state.messagesByBot,
          [routine.botId]: [...(state.messagesByBot[routine.botId] ?? []), systemMsg],
        },
        notifications: [notification, ...state.notifications],
        auditLogs: appendAuditLog(
          state.auditLogs,
          {
            channel: 'action',
            actor: routine.title,
            botId: routine.botId,
            action: 'routine.manual_run',
            detail: isZh
              ? `已手动触发技能「${routine.skillName}」。`
              : `Triggered skill "${routine.skillName}" manually.`,
            status: 'ok',
          },
          locale
        ),
      }));
    },

    togglePhoneConnector: (connectorId) => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      commit((state) => {
        const target = state.phoneConnectors.find((c) => c.id === connectorId);
        const nextEnabled = target ? !target.enabled : false;
        return {
          phoneConnectors: state.phoneConnectors.map((c) =>
            c.id === connectorId ? { ...c, enabled: nextEnabled } : c
          ),
          auditLogs: target
            ? appendAuditLog(
                state.auditLogs,
                {
                  channel: 'audit',
                  actor: isZh ? '你' : 'You',
                  action: nextEnabled ? 'connector.enabled' : 'connector.disabled',
                  detail: `${target.name} (${target.permission})`,
                  status: 'ok',
                },
                locale
              )
            : state.auditLogs,
        };
      });
    },

    toggleAppConnector: (connectorId) => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      commit((state) => {
        const target = state.appConnectors.find((c) => c.id === connectorId);
        const nextConnected = target ? !target.connected : false;
        return {
          appConnectors: state.appConnectors.map((c) =>
            c.id === connectorId
              ? {
                  ...c,
                  connected: nextConnected,
                  accountLabel: nextConnected
                    ? c.accountLabel ?? (isZh ? '已通过桌面端连接' : 'Connected via desktop')
                    : undefined,
                }
              : c
          ),
          auditLogs: target
            ? appendAuditLog(
                state.auditLogs,
                {
                  channel: 'audit',
                  actor: isZh ? '你' : 'You',
                  action: nextConnected ? 'app.connected' : 'app.disconnected',
                  detail: `${target.name} (${target.category})`,
                  status: 'ok',
                },
                locale
              )
            : state.auditLogs,
        };
      });
    },

    toggleAutoReview: () => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      commit((state) => ({
        autoReviewEnabled: !state.autoReviewEnabled,
        auditLogs: appendAuditLog(
          state.auditLogs,
          {
            channel: 'audit',
            actor: isZh ? '你' : 'You',
            action: 'policy.auto_review',
            detail: !state.autoReviewEnabled
              ? isZh
                ? '已启用自动复核'
                : 'Auto-review enabled'
              : isZh
                ? '已关闭自动复核'
                : 'Auto-review disabled',
            status: !state.autoReviewEnabled ? 'ok' : 'warning',
          },
          locale
        ),
      }));
    },

    addApprovalRule: (rule) => {
      commit((state) => ({
        approvalRules: [{ id: createId('rule'), ...rule }, ...state.approvalRules],
      }));
    },

    removeApprovalRule: (ruleId) => {
      commit((state) => ({
        approvalRules: state.approvalRules.filter((r) => r.id !== ruleId),
      }));
    },

    setMeetingActive: (active) => {
      commit((state) => ({
        meeting: { ...state.meeting, active },
      }));
    },

    setOffline: (offline) => {
      set({ isOffline: offline });
    },

    triggerDemoScenario: (scenario: DemoScenario) => {
      const locale = get().locale;
      const isZh = locale === 'zh-CN';
      const nowLabel = formatTimeLabel(new Date(), locale);
      if (scenario === 'approval_push') {
        const targetBotId = 'sales-outbound';
        const bot = get().bots.find((b) => b.id === targetBotId);
        if (!bot) return;

        const approvalId = createId('appr-demo');
        const msgId = createId('msg-demo-ap');
        const expiresAt = Date.now() + APPROVAL_TTL_MS;

        const eyebrow = isZh ? 'Sales Outbound 请求确认' : 'Sales Outbound asks';
        const title = isZh ? '发送 5 封跟进邮件？' : 'Send 5 warm follow-up emails?';

        const approvalMsg: Message = {
          id: msgId,
          botId: targetBotId,
          kind: 'approval',
          timestamp: nowLabel,
          approval: {
            id: approvalId,
            eyebrow,
            title,
            subtitle: isZh
              ? '由桌面端演示触发 · 等待移动端确认'
              : 'Triggered from desktop demo · Pending mobile OK',
            category: 'send',
            status: 'pending',
            primaryLabel: isZh ? '发送邮件' : 'Send email',
            secondaryLabel: isZh ? '拒绝' : 'Discard',
            expiresAt,
            detailPreview: isZh
              ? {
                  from: 'Sam <sam@pendel.co>',
                  to: '5 家入围客户的运营负责人',
                  subject: '关于 Pendel Arc 更新的简要同步',
                  body: '我们曾帮两支与贵司规模相当的团队将同类手工分诊耗时减半。下周方便聊 15 分钟吗？— Sam',
                  meta: ['5 位收件人', '自动复核：通过'],
                }
              : {
                  from: 'Sam <sam@pendel.co>',
                  to: 'Ops leads at 5 shortlisted accounts',
                  subject: 'Quick note after the Pendel Arc update',
                  body: 'We cut the same manual triage in half for two teams your size. Worth fifteen minutes next week? — Sam',
                  meta: ['5 recipients', 'Auto-review: Passed'],
                },
          },
        };

        const pushBanner: PushBannerEvent = {
          id: createId('push'),
          botId: targetBotId,
          botName: bot.name,
          botShape: bot.shape,
          botColor: bot.color,
          messageId: msgId,
          approvalId,
          title: eyebrow,
          body: title,
          timestamp: Date.now(),
        };

        const notification: NotificationItem = {
          id: createId('nt'),
          botId: targetBotId,
          messageId: msgId,
          approvalId,
          title: `${eyebrow} · ${title}`,
          body: isZh ? '点击即可直达对应审批卡片。' : 'Tap to jump directly to the approval card.',
          timestamp: nowLabel,
          kind: 'approval',
          read: false,
          expiresAt,
        };

        commit((state) => ({
          bots: state.bots.map((b) =>
            b.id === targetBotId
              ? {
                  ...b,
                  status: 'needs_approval',
                  unreadCount: b.unreadCount + 1,
                  lastActivityAt: nowLabel,
                  lastPreview: isZh ? `待审批 · ${title}` : `Needs OK · ${title}`,
                }
              : b
          ),
          messagesByBot: {
            ...state.messagesByBot,
            [targetBotId]: [...(state.messagesByBot[targetBotId] ?? []), approvalMsg],
          },
          notifications: [notification, ...state.notifications],
          activePushBanner: pushBanner,
          highlightedApprovalId: approvalId,
        }));
        return;
      }

      if (scenario === 'cloud_takeover') {
        commit((state) => ({
          cloudComputer: {
            ...state.cloudComputer,
            openDesktop: true,
            mobileDetent: 'half',
            activeTab: 'browser',
            scene: 'zendesk',
            url: 'https://acme.zendesk.com/agent/tickets/4821',
            inControl: true,
            statusText: isZh ? '等待 SSO / 二次验证确认' : 'Waiting for SSO / 2FA confirmation',
            agentCursor: { x: 54, y: 44, clicking: false, actor: 'you', label: isZh ? '你' : 'You' },
          },
        }));
        return;
      }

      if (scenario === 'teach_task') {
        get().startTeachTask('data-bot');
        get().recordTeachStep(
          isZh ? '已筛选最近 7 天（UTC）用户群组' : 'Filtered cohort to last 7 days (UTC)'
        );
        return;
      }

      if (scenario === 'proactive_ping') {
        const targetBotId = 'expense-bot';
        const bot = get().bots.find((b) => b.id === targetBotId);
        if (!bot) return;

        const pingMsg: Message = {
          id: createId('msg-pro'),
          botId: targetBotId,
          kind: 'proactive',
          text: isZh
            ? '主动跟进 · 早 8 点后已上传 3 张收据'
            : 'Proactive check-in · 3 receipts uploaded since 8 AM',
          timestamp: nowLabel,
          proactiveItems: isZh
            ? [
                { id: createId('pr'), label: 'Northwind Studio · #INV-412', checked: true },
                { id: createId('pr'), label: 'Helios Freight · #INV-419', checked: true },
                { id: createId('pr'), label: 'Marlow & Co · 待补 PDF', checked: false },
              ]
            : [
                { id: createId('pr'), label: 'Northwind Studio · #INV-412', checked: true },
                { id: createId('pr'), label: 'Helios Freight · #INV-419', checked: true },
                { id: createId('pr'), label: 'Marlow & Co · pending PDF', checked: false },
              ],
        };

        const pushBanner: PushBannerEvent = {
          id: createId('push'),
          botId: targetBotId,
          botName: bot.name,
          botShape: bot.shape,
          botColor: bot.color,
          messageId: pingMsg.id,
          title: isZh ? 'Expense Bot · 主动动态' : 'Expense Bot · Proactive update',
          body: isZh
            ? '已自动匹配 3 张收据 · 仍有 1 张缺失。'
            : '3 receipts matched automatically · 1 still missing.',
          timestamp: Date.now(),
        };

        commit((state) => ({
          bots: state.bots.map((b) =>
            b.id === targetBotId
              ? {
                  ...b,
                  unreadCount: b.unreadCount + 1,
                  lastActivityAt: nowLabel,
                  lastPreview: isZh
                    ? '主动跟进 · 已上传 3 张收据'
                    : 'Proactive check-in · 3 receipts uploaded',
                }
              : b
          ),
          messagesByBot: {
            ...state.messagesByBot,
            [targetBotId]: [...(state.messagesByBot[targetBotId] ?? []), pingMsg],
          },
          activePushBanner: pushBanner,
        }));
      }
    },

    resetWorkspace: () => {
      clearAllScheduledTimers();
      stopTeachInterval();
      const fresh = createInitialWorkspaceState();
      applyDocumentLang(fresh.locale);
      commit(
        () => ({
          ...fresh,
          resolvedTheme: resolveThemeValue(fresh.themePreference),
          highlightedApprovalId: null,
          isOffline: false,
        }),
        true
      );
    },
  };
});

export function initCrossTabSync(): () => void {
  if (typeof window === 'undefined' || listenersBound) {
    return () => {};
  }
  listenersBound = true;

  applyDocumentLang(useGrokBotStore.getState().locale);

  const applyRemoteSnapshot = (snapshot: WorkspaceSnapshot) => {
    if (!isValidSnapshot(snapshot)) return;
    const nextLocale = normalizeLocale((snapshot as Partial<WorkspaceSnapshot>).locale);
    applyDocumentLang(nextLocale);
    isApplyingRemoteSync = true;
    try {
      useGrokBotStore.setState((state) => ({
        ...snapshot,
        locale: nextLocale,
        resolvedTheme: resolveThemeValue(snapshot.themePreference),
        syncPulseAt: Date.now(),
        highlightedApprovalId: state.highlightedApprovalId,
      }));
    } finally {
      isApplyingRemoteSync = false;
    }
  };

  const channel = getOrCreateSyncChannel();
  const handleChannelMessage = (event: MessageEvent<SyncEnvelope>) => {
    const data = event.data;
    if (!data || data.clientId === CLIENT_ID) return;
    applyRemoteSnapshot(data.snapshot);
  };

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as unknown;
      if (isValidSnapshot(parsed)) {
        applyRemoteSnapshot(parsed);
      }
    } catch {
      // Ignore malformed JSON.
    }
  };

  channel?.addEventListener('message', handleChannelMessage);
  window.addEventListener('storage', handleStorageEvent);

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  const handleMediaChange = (e: MediaQueryListEvent) => {
    if (useGrokBotStore.getState().themePreference === 'system') {
      useGrokBotStore.getState().setResolvedTheme(e.matches ? 'dark' : 'light');
    }
  };

  mediaQuery?.addEventListener('change', handleMediaChange);

  return () => {
    channel?.removeEventListener('message', handleChannelMessage);
    window.removeEventListener('storage', handleStorageEvent);
    mediaQuery?.removeEventListener('change', handleMediaChange);
    listenersBound = false;
  };
}

// Auto-bind cross-tab sync and system theme listener in browser environments
if (typeof window !== 'undefined') {
  initCrossTabSync();
}
