import { create } from 'zustand';
import {
  APPROVAL_TTL_MS,
  WORKSPACE_SCHEMA_VERSION,
  createInitialWorkspaceState,
} from './seedData';
import {
  CURSOR_WAYPOINTS,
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
    return isValidSnapshot(parsed) ? parsed : null;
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

function appendAuditLog(logs: AuditLogEntry[], entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry[] {
  const newEntry: AuditLogEntry = {
    id: createId('log'),
    timestamp: formatTimeLabel(),
    ...entry,
  };
  return [newEntry, ...logs].slice(0, 60);
}

const initialSnapshot = loadPersistedSnapshot() ?? createInitialWorkspaceState();

export const useGrokBotStore = create<GrokBotStore>((set, get) => {
  const commit = (updater: (state: GrokBotStore) => Partial<GrokBotStore>, shouldBroadcast = true) => {
    set((state) => {
      const patch = updater(state);
      return {
        ...patch,
        lastSyncedAt: patch.lastSyncedAt ?? formatTimeLabel(),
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

      const timeLabel = formatTimeLabel();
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
      });
      const sceneInfo = getSceneForBot(botId);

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
        const replyTime = formatTimeLabel();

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
                  lastPreview: plan.approval ? `Needs OK · ${plan.approval.title}` : plan.replyText,
                }
              : b
          ),
          messagesByBot: {
            ...state.messagesByBot,
            [botId]: [...(state.messagesByBot[botId] ?? []), ...appended],
          },
          cloudComputer: {
            ...state.cloudComputer,
            statusText: plan.approval ? `Waiting for your OK · ${currentBot.name}` : `Idle · ${currentBot.name}`,
            agentCursor: {
              ...state.cloudComputer.agentCursor,
              clicking: false,
            },
            steps: [plan.stepEntry, ...state.cloudComputer.steps].slice(0, 12),
          },
          notifications: newNotification ? [newNotification, ...state.notifications] : state.notifications,
          activePushBanner: newPushBanner ?? state.activePushBanner,
          auditLogs: appendAuditLog(state.auditLogs, {
            channel: 'action',
            actor: currentBot.name,
            botId,
            action: plan.approval ? 'approval.requested' : 'message.completed',
            detail: plan.approval ? `Queued approval: ${plan.approval.title}` : trimmed,
            status: plan.approval ? 'warning' : 'ok',
          }),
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

        const nowLabel = formatTimeLabel();
        const finalStatus = decision === 'approve' ? 'approved' : 'denied';
        const receiptText =
          decision === 'approve'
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
              detail: decision === 'approve' ? `approved (${resolvedRule})` : `denied (${resolvedRule})`,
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
            auditLogs: appendAuditLog(state.auditLogs, {
              channel: 'action',
              actor: 'You',
              botId,
              action: decision === 'approve' ? 'approval.approved' : 'approval.denied',
              detail: `${approval.title} (${resolvedRule})`,
              status: decision === 'approve' ? 'ok' : 'blocked',
            }),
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
      const nowLabel = formatTimeLabel();
      const skill: BotSkill | null = input.defaultSkill
        ? {
            id: createId('sk'),
            title: input.defaultSkill,
            description: input.description,
            steps: ['Load context from workspace', 'Execute task and post receipt'],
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
        originTag: input.originTag ?? 'Synced · macOS',
        memoryNotes: [],
        skills: skill ? [skill] : [],
      };

      const welcomeMessage: Message = {
        id: createId('msg-w'),
        botId: id,
        kind: 'agent',
        text: input.samplePrompt
          ? `${input.name} is ready. Try: “${input.samplePrompt}”`
          : `${input.name} joined your workspace and is ready to help.`,
        timestamp: nowLabel,
        groupDivider: 'Today',
      };

      commit((state) => ({
        bots: [...state.bots, newBot],
        messagesByBot: {
          ...state.messagesByBot,
          [id]: [welcomeMessage],
        },
        auditLogs: appendAuditLog(state.auditLogs, {
          channel: 'audit',
          actor: 'You',
          botId: id,
          action: 'bot.created',
          detail: `Added ${newBot.name} (${newBot.role})`,
          status: 'ok',
        }),
      }));

      return newBot;
    },

    installExploreBot: (templateId, options = {}) => {
      const template = get().exploreTemplates.find((t) => t.id === templateId);
      if (!template) return null;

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
        role: template.category === 'Featured' ? `By ${template.creator}` : 'Grok Bot Team',
        description: template.tagline,
        shape: template.shape,
        color: template.color,
        sectionId: 'workspace',
        pinned: false,
        originTag: `Explore · ${template.creator}`,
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
      commit((state) => ({
        bots: state.bots.map((b) =>
          b.id === botId
            ? {
                ...b,
                memoryNotes: b.memoryNotes.filter((_, i) => i !== index),
              }
            : b
        ),
        auditLogs: appendAuditLog(state.auditLogs, {
          channel: 'audit',
          actor: 'You',
          botId,
          action: 'memory.removed',
          detail: `Removed memory note #${index + 1}`,
          status: 'ok',
        }),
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
      commit((state) => {
        const nextControl = forceValue ?? !state.cloudComputer.inControl;
        return {
          cloudComputer: {
            ...state.cloudComputer,
            inControl: nextControl,
            statusText: nextControl
              ? 'Waiting for SSO / 2FA confirmation'
              : 'Autonomous mode active',
            agentCursor: nextControl
              ? { x: 54, y: 44, clicking: false, actor: 'you', label: 'You' }
              : { x: 42, y: 38, clicking: false, actor: 'bot', label: 'Launch Bot' },
          },
          auditLogs: appendAuditLog(state.auditLogs, {
            channel: 'action',
            actor: nextControl ? 'You' : 'Cloud Computer',
            action: nextControl ? 'control.taken' : 'control.returned',
            detail: nextControl ? 'Human operator took control of Cloud Computer.' : 'Control returned to Bot.',
            status: nextControl ? 'warning' : 'ok',
          }),
        };
      });
    },

    simulateAgentCursorStep: () => {
      const waypoint = CURSOR_WAYPOINTS[cursorWaypointIndex % CURSOR_WAYPOINTS.length];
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
      const bot = get().bots.find((b) => b.id === botId);
      const botName = bot?.name ?? 'Weekly Reporting';

      commit((state) => ({
        cloudComputer: {
          ...state.cloudComputer,
          openDesktop: true,
          mobileDetent: state.cloudComputer.mobileDetent === 'collapsed' ? 'half' : state.cloudComputer.mobileDetent,
          activeTab: 'browser',
          scene: 'analytics',
          url: 'https://analytics.pendel.co/reports/weekly-funnel',
          inControl: false,
          statusText: `${botName} is watching and learning`,
          teachTask: {
            recording: true,
            elapsedSec: 0,
            botId,
            botName,
            capturedSteps: ['Opened weekly funnel dashboard'],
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

      const targetBotId = teach.botId ?? state.activeDesktopBotId;
      const nowLabel = formatTimeLabel();
      const steps =
        teach.capturedSteps.length > 0
          ? teach.capturedSteps
          : ['Captured workflow steps from Cloud Computer'];
      const skillTitle = `${teach.botName} flow`;

      const draftSkill: BotSkill = {
        id: createId('sk-taught'),
        title: skillTitle,
        description: `Recorded from Teach a task (${teach.elapsedSec}s, ${steps.length} steps).`,
        trigger: `/${teach.botName.toLowerCase().replace(/\s+/g, '-')}`,
        steps,
        source: 'taught',
        createdAt: nowLabel,
      };

      const newRoutine: RoutineItem = {
        id: createId('rt'),
        botId: targetBotId,
        title: skillTitle,
        scheduleLabel: 'Weekdays 09:00',
        dayIndices: [1, 2, 3, 4, 5],
        hour: 9,
        triggerType: 'cron',
        skillName: skillTitle,
        enabled: true,
        lastStatus: 'success',
        lastRunAt: 'Just recorded',
        nextRunAt: 'Tomorrow 9:00 AM',
      };

      const systemMsg: Message = {
        id: createId('msg-sys'),
        botId: targetBotId,
        kind: 'system',
        text: `Created routine · ${skillTitle} (${steps.length} steps)`,
        timestamp: nowLabel,
      };

      commit((s) => ({
        bots: s.bots.map((b) =>
          b.id === targetBotId
            ? {
                ...b,
                skills: [draftSkill, ...b.skills],
                lastActivityAt: nowLabel,
                lastPreview: `Created routine · ${skillTitle}`,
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
          statusText: 'Draft skill ready for review',
          teachTask: {
            recording: false,
            elapsedSec: 0,
            botId: null,
            botName: teach.botName,
            capturedSteps: [],
            lastDraftSkill: { title: skillTitle, steps },
          },
        },
        auditLogs: appendAuditLog(s.auditLogs, {
          channel: 'action',
          actor: teach.botName,
          botId: targetBotId,
          action: 'teach.saved_skill',
          detail: `Draft skill "${skillTitle}" (${steps.length} steps) saved and linked to routine.`,
          status: 'ok',
        }),
      }));
    },

    injectScreenSelection: (botId, payload: ScreenContextPayload) => {
      const bot = get().bots.find((b) => b.id === botId);
      if (!bot) return;
      const nowLabel = formatTimeLabel();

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
                workingLabel: `Reading ${payload.sourceApp}`,
                lastActivityAt: nowLabel,
                lastPreview: `Point & Chat · ${payload.regionLabel}`,
              }
            : b
        ),
        messagesByBot: {
          ...state.messagesByBot,
          [botId]: [...(state.messagesByBot[botId] ?? []), ctxMsg],
        },
        auditLogs: appendAuditLog(state.auditLogs, {
          channel: 'action',
          actor: 'You',
          botId,
          action: 'screen.injected',
          detail: `${payload.sourceApp} · ${payload.regionLabel}`,
          status: 'ok',
        }),
      }));

      scheduleTimer(() => {
        const currentBot = get().bots.find((b) => b.id === botId);
        if (!currentBot) return;
        const replyTime = formatTimeLabel();
        const analysisMsg: Message = {
          id: createId('msg-ctx-r'),
          botId,
          kind: 'agent',
          text: `I inspected “${payload.regionLabel}” from ${payload.sourceApp}. Key detail noted: “${payload.excerpt.slice(0, 72)}”. Want me to turn this into a follow-up action?`,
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
      commit((state) => ({
        routines: state.routines.map((r) =>
          r.id === routineId
            ? {
                ...r,
                enabled: !r.enabled,
                nextRunAt: !r.enabled ? 'Scheduled' : 'Paused',
              }
            : r
        ),
      }));
    },

    runRoutineNow: (routineId) => {
      const routine = get().routines.find((r) => r.id === routineId);
      if (!routine) return;
      const nowLabel = formatTimeLabel();

      const notification: NotificationItem = {
        id: createId('nt'),
        botId: routine.botId,
        title: `Routine executed · ${routine.title}`,
        body: `Skill "${routine.skillName}" completed cleanly.`,
        timestamp: nowLabel,
        kind: 'routine',
        read: false,
      };

      const systemMsg: Message = {
        id: createId('msg-rt'),
        botId: routine.botId,
        kind: 'system',
        text: `Ran routine · ${routine.title}`,
        timestamp: nowLabel,
      };

      commit((state) => ({
        routines: state.routines.map((r) =>
          r.id === routineId ? { ...r, lastStatus: 'success', lastRunAt: `Today ${nowLabel}` } : r
        ),
        messagesByBot: {
          ...state.messagesByBot,
          [routine.botId]: [...(state.messagesByBot[routine.botId] ?? []), systemMsg],
        },
        notifications: [notification, ...state.notifications],
        auditLogs: appendAuditLog(state.auditLogs, {
          channel: 'action',
          actor: routine.title,
          botId: routine.botId,
          action: 'routine.manual_run',
          detail: `Triggered skill "${routine.skillName}" manually.`,
          status: 'ok',
        }),
      }));
    },

    togglePhoneConnector: (connectorId) => {
      commit((state) => {
        const target = state.phoneConnectors.find((c) => c.id === connectorId);
        const nextEnabled = target ? !target.enabled : false;
        return {
          phoneConnectors: state.phoneConnectors.map((c) =>
            c.id === connectorId ? { ...c, enabled: nextEnabled } : c
          ),
          auditLogs: target
            ? appendAuditLog(state.auditLogs, {
                channel: 'audit',
                actor: 'You',
                action: nextEnabled ? 'connector.enabled' : 'connector.disabled',
                detail: `${target.name} (${target.permission})`,
                status: 'ok',
              })
            : state.auditLogs,
        };
      });
    },

    toggleAppConnector: (connectorId) => {
      commit((state) => {
        const target = state.appConnectors.find((c) => c.id === connectorId);
        const nextConnected = target ? !target.connected : false;
        return {
          appConnectors: state.appConnectors.map((c) =>
            c.id === connectorId
              ? {
                  ...c,
                  connected: nextConnected,
                  accountLabel: nextConnected ? c.accountLabel ?? 'Connected via desktop' : undefined,
                }
              : c
          ),
          auditLogs: target
            ? appendAuditLog(state.auditLogs, {
                channel: 'audit',
                actor: 'You',
                action: nextConnected ? 'app.connected' : 'app.disconnected',
                detail: `${target.name} (${target.category})`,
                status: 'ok',
              })
            : state.auditLogs,
        };
      });
    },

    toggleAutoReview: () => {
      commit((state) => ({
        autoReviewEnabled: !state.autoReviewEnabled,
        auditLogs: appendAuditLog(state.auditLogs, {
          channel: 'audit',
          actor: 'You',
          action: 'policy.auto_review',
          detail: !state.autoReviewEnabled ? 'Auto-review enabled' : 'Auto-review disabled',
          status: !state.autoReviewEnabled ? 'ok' : 'warning',
        }),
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
      const nowLabel = formatTimeLabel();
      if (scenario === 'approval_push') {
        const targetBotId = 'sales-outbound';
        const bot = get().bots.find((b) => b.id === targetBotId);
        if (!bot) return;

        const approvalId = createId('appr-demo');
        const msgId = createId('msg-demo-ap');
        const expiresAt = Date.now() + APPROVAL_TTL_MS;

        const approvalMsg: Message = {
          id: msgId,
          botId: targetBotId,
          kind: 'approval',
          timestamp: nowLabel,
          approval: {
            id: approvalId,
            eyebrow: 'Sales Outbound asks',
            title: 'Send 5 warm follow-up emails?',
            subtitle: 'Triggered from desktop demo · Pending mobile OK',
            category: 'send',
            status: 'pending',
            primaryLabel: 'Send email',
            secondaryLabel: 'Discard',
            expiresAt,
            detailPreview: {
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
          title: 'Sales Outbound asks',
          body: 'Send 5 warm follow-up emails?',
          timestamp: Date.now(),
        };

        const notification: NotificationItem = {
          id: createId('nt'),
          botId: targetBotId,
          messageId: msgId,
          approvalId,
          title: 'Sales Outbound asks · Send 5 warm follow-up emails?',
          body: 'Tap to jump directly to the approval card.',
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
                  lastPreview: 'Needs OK · Send 5 warm follow-up emails?',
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
            statusText: 'Waiting for SSO / 2FA confirmation',
            agentCursor: { x: 54, y: 44, clicking: false, actor: 'you', label: 'You' },
          },
        }));
        return;
      }

      if (scenario === 'teach_task') {
        get().startTeachTask('data-bot');
        get().recordTeachStep('Filtered cohort to last 7 days (UTC)');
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
          text: 'Proactive check-in · 3 receipts uploaded since 8 AM',
          timestamp: nowLabel,
          proactiveItems: [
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
          title: 'Expense Bot · Proactive update',
          body: '3 receipts matched automatically · 1 still missing.',
          timestamp: Date.now(),
        };

        commit((state) => ({
          bots: state.bots.map((b) =>
            b.id === targetBotId
              ? {
                  ...b,
                  unreadCount: b.unreadCount + 1,
                  lastActivityAt: nowLabel,
                  lastPreview: 'Proactive check-in · 3 receipts uploaded',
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

  const applyRemoteSnapshot = (snapshot: WorkspaceSnapshot) => {
    if (!isValidSnapshot(snapshot)) return;
    isApplyingRemoteSync = true;
    try {
      useGrokBotStore.setState((state) => ({
        ...snapshot,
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
