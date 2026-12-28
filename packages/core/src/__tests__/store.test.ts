import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  createInitialWorkspaceState,
  formatRemainingMinutes,
  localizeText,
  setTransportAdapter,
  translateText,
  useGrokBotStore,
  type BotTransportAdapter,
} from '../index';

describe('@grok-bot/core workspace store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setTransportAdapter(null);
    useGrokBotStore.getState().resetWorkspace();
  });

  afterEach(() => {
    useGrokBotStore.getState().resetWorkspace();
    setTransportAdapter(null);
    vi.useRealTimers();
  });

  it('seeds complete 1:1 desktop & mobile official workspace data', () => {
    const state = useGrokBotStore.getState();

    expect(state.themePreference).toBe('light');
    expect(state.resolvedTheme).toBe('light');
    expect(state.activeDesktopBotId).toBe('launch-bot');
    expect(state.activeMobileBotId).toBe('sales-outbound');

    expect(state.bots).toHaveLength(7);
    expect(state.bots.filter((b) => b.pinned).map((b) => b.id)).toEqual([
      'launch-bot',
      'data-bot',
      'media-bot',
    ]);

    // Launch Bot exact spec check (1:1 aligned with grok-bot-desktop-hero-state2.png)
    const launchMessages = state.messagesByBot['launch-bot'];
    expect(launchMessages).toHaveLength(6);
    expect(launchMessages[0].kind).toBe('agent');
    expect(launchMessages[0].groupDivider).toBe('Friday 7:48 AM');
    expect(launchMessages[0].text).toContain('still say 32');
    expect(launchMessages[1].kind).toBe('user');
    expect(launchMessages[1].text).toBe('oh no, good catch. did engineering confirm 40?');
    expect(launchMessages[2].kind).toBe('agent');
    expect(launchMessages[2].mentions).toEqual(['Benji', 'Lena']);
    const launchReceipt = launchMessages.find((m) => m.kind === 'receipt');
    expect(launchReceipt?.text).toBeUndefined();
    expect(
      launchReceipt?.receiptItems?.some((i) => i.label === 'Product page' && i.detail === 'updated to 40 hours')
    ).toBe(true);
    expect(
      launchReceipt?.receiptItems?.some(
        (i) => i.label === 'Press kit' && i.detail === 'refreshed with the new spec'
      )
    ).toBe(true);
    expect(launchMessages[4].kind).toBe('agent');
    expect(launchMessages[4].text).toContain('hold the run');
    const launchApprovalMsg = launchMessages.find((m) => m.kind === 'approval');
    const launchApproval = launchApprovalMsg?.approval;
    expect(launchApproval?.eyebrow).toBe('Needs your OK');
    expect(launchApproval?.title).toBe('Retail shelf cards · v3');
    expect(launchApproval?.primaryLabel).toBe('Send it');
    expect(launchApproval?.secondaryLabel).toBe('Review first');
    expect(launchApproval?.status).toBe('pending');
    expect(launchApproval && launchApproval.expiresAt > Date.now()).toBe(true);
    expect(state.notifications.find((n) => n.id === 'nt-launch-approval')?.messageId).toBe(
      launchApprovalMsg?.id
    );

    // Sales Outbound iPhone mockup check
    const salesApproval = state.messagesByBot['sales-outbound'].find((m) => m.kind === 'approval')?.approval;
    expect(salesApproval?.primaryLabel).toBe('Send email');
    expect(salesApproval?.secondaryLabel).toBe('Discard');
    expect(salesApproval?.detailPreview?.body).toContain('We cut the same work in half');

    // Design Bot choice card & Expense Bot proactive list
    expect(state.messagesByBot['design-bot'].some((m) => m.kind === 'choice' && (m.choiceOptions?.length ?? 0) >= 3)).toBe(
      true
    );
    const expenseProactive = state.messagesByBot['expense-bot'].find((m) => m.kind === 'proactive');
    expect(expenseProactive?.proactiveItems?.map((p) => p.label)).toEqual([
      'Northwind Studio',
      'Helios Freight',
      'Marlow & Co',
      'Atlas Robotics',
    ]);

    // Catalog, connectors, routines, logs, cloud computer & meeting
    expect(state.exploreTemplates).toHaveLength(8);
    expect(state.exploreTemplates.filter((t) => t.featured)).toHaveLength(4);
    expect(state.phoneConnectors).toHaveLength(5);
    expect(state.appConnectors).toHaveLength(6);
    expect(state.routines).toHaveLength(4);
    expect(state.auditLogs).toHaveLength(6);
    expect(state.cloudComputer.openDesktop).toBe(false);
    expect(state.cloudComputer.scene).toBe('zendesk');
    expect(state.cloudComputer.inControl).toBe(true);
    expect(state.meeting.participants).toHaveLength(6);
    expect(state.meeting.participants.some((p) => p.isBot && p.name === 'Launch Bot')).toBe(true);
  });

  it('sends a message, runs staged simulation, and pushes an approval card when triggered', () => {
    const store = useGrokBotStore.getState();
    const initialCount = store.messagesByBot['launch-bot'].length;

    store.sendMessage('launch-bot', '请发送最终版发布邮件给渠道商并请求审批');

    let state = useGrokBotStore.getState();
    expect(state.messagesByBot['launch-bot']).toHaveLength(initialCount + 1);
    expect(state.bots.find((b) => b.id === 'launch-bot')?.status).toBe('working');
    expect(state.cloudComputer.inControl).toBe(false);

    // Mid-step cursor & terminal update
    vi.advanceTimersByTime(450);
    state = useGrokBotStore.getState();
    expect(state.cloudComputer.agentCursor.clicking).toBe(true);

    // Complete simulation
    vi.advanceTimersByTime(600);
    state = useGrokBotStore.getState();
    const thread = state.messagesByBot['launch-bot'];
    expect(thread).toHaveLength(initialCount + 4); // user + agent + receipt + approval
    expect(thread.at(-1)?.kind).toBe('approval');
    expect(thread.at(-1)?.approval?.status).toBe('pending');
    expect(state.bots.find((b) => b.id === 'launch-bot')?.status).toBe('needs_approval');
    expect(state.activePushBanner?.botId).toBe('launch-bot');
    expect(state.notifications[0].kind).toBe('approval');
  });

  it('runs full ApprovalCard state machine (pending -> submitting -> approved/denied) and writes approvalRules', () => {
    const initialLaunchApprovalMsg = useGrokBotStore
      .getState()
      .messagesByBot['launch-bot'].find((m) => m.kind === 'approval')!;
    const initialRuleCount = useGrokBotStore.getState().approvalRules.length;

    // Approve Launch Bot card with 'always'
    useGrokBotStore
      .getState()
      .resolveApproval('launch-bot', initialLaunchApprovalMsg.id, 'approve', 'always');

    let midState = useGrokBotStore.getState();
    const submittingApproval = midState.messagesByBot['launch-bot'].find(
      (m) => m.id === initialLaunchApprovalMsg.id
    )?.approval;
    expect(submittingApproval?.status).toBe('submitting');

    vi.advanceTimersByTime(450);

    let afterApprove = useGrokBotStore.getState();
    const approvedCard = afterApprove.messagesByBot['launch-bot'].find(
      (m) => m.id === initialLaunchApprovalMsg.id
    )?.approval;
    expect(approvedCard?.status).toBe('approved');
    expect(approvedCard?.resolvedAt).toBeTruthy();
    expect(approvedCard?.ruleChoice).toBe('always');
    expect(afterApprove.approvalRules).toHaveLength(initialRuleCount + 1);
    expect(afterApprove.approvalRules[0].policy).toBe('always_allow');
    expect(afterApprove.bots.find((b) => b.id === 'launch-bot')?.status).toBe('completed');
    expect(
      afterApprove.notifications.find((n) => n.approvalId === initialLaunchApprovalMsg.approval?.id)?.read
    ).toBe(true);
    expect(afterApprove.auditLogs[0].action).toBe('approval.approved');
    expect(afterApprove.messagesByBot['launch-bot'].at(-1)?.kind).toBe('receipt');

    // Deny Sales Outbound card with 'never'
    const salesApprovalMsg = afterApprove.messagesByBot['sales-outbound'].find((m) => m.kind === 'approval')!;
    afterApprove.resolveApproval('sales-outbound', salesApprovalMsg.id, 'deny', 'never');
    vi.advanceTimersByTime(450);

    const afterDeny = useGrokBotStore.getState();
    const deniedCard = afterDeny.messagesByBot['sales-outbound'].find((m) => m.id === salesApprovalMsg.id)?.approval;
    expect(deniedCard?.status).toBe('denied');
    expect(afterDeny.approvalRules[0].policy).toBe('never');
    expect(afterDeny.auditLogs[0].action).toBe('approval.denied');
  });

  it('installs an Explore Bot template into the roster and deduplicates repeated installs', () => {
    const initialBots = useGrokBotStore.getState().bots.length;
    const installed = useGrokBotStore
      .getState()
      .installExploreBot('tpl-dr-eggbot', { selectOnDesktop: true });

    expect(installed).not.toBeNull();
    expect(installed?.name).toBe('dr eggbot');
    expect(useGrokBotStore.getState().bots).toHaveLength(initialBots + 1);
    expect(useGrokBotStore.getState().activeDesktopBotId).toBe(installed?.id);

    // Installing again reuses existing bot
    const duplicate = useGrokBotStore.getState().installExploreBot('tpl-dr-eggbot');
    expect(duplicate?.id).toBe(installed?.id);
    expect(useGrokBotStore.getState().bots).toHaveLength(initialBots + 1);
  });

  it('records Teach a task, increments elapsed seconds, and saves Draft Skill + Routine', () => {
    const initialRoutines = useGrokBotStore.getState().routines.length;
    const initialSkills = useGrokBotStore.getState().bots.find((b) => b.id === 'data-bot')!.skills.length;

    useGrokBotStore.getState().startTeachTask('data-bot');
    let state = useGrokBotStore.getState();
    expect(state.cloudComputer.scene).toBe('analytics');
    expect(state.cloudComputer.teachTask.recording).toBe(true);
    expect(state.cloudComputer.teachTask.elapsedSec).toBe(0);

    vi.advanceTimersByTime(3000);
    expect(useGrokBotStore.getState().cloudComputer.teachTask.elapsedSec).toBe(3);

    useGrokBotStore.getState().recordTeachStep('Exported cohort CSV');
    useGrokBotStore.getState().stopTeachTask();

    state = useGrokBotStore.getState();
    expect(state.cloudComputer.teachTask.recording).toBe(false);
    expect(state.cloudComputer.teachTask.lastDraftSkill?.steps).toContain('Exported cohort CSV');
    expect(state.routines).toHaveLength(initialRoutines + 1);
    expect(state.bots.find((b) => b.id === 'data-bot')!.skills).toHaveLength(initialSkills + 1);
    expect(state.messagesByBot['data-bot'].at(-1)?.kind).toBe('system');
    expect(state.messagesByBot['data-bot'].at(-1)?.text).toContain('Created routine');
  });

  it('toggles Phone Connectors and App Connectors with audit logging', () => {
    const healthBefore = useGrokBotStore.getState().phoneConnectors.find((c) => c.id === 'pc-health')!.enabled;
    useGrokBotStore.getState().togglePhoneConnector('pc-health');
    expect(useGrokBotStore.getState().phoneConnectors.find((c) => c.id === 'pc-health')!.enabled).toBe(
      !healthBefore
    );
    expect(useGrokBotStore.getState().auditLogs[0].channel).toBe('audit');
    expect(useGrokBotStore.getState().auditLogs[0].action).toBe('connector.enabled');

    const linearBefore = useGrokBotStore.getState().appConnectors.find((c) => c.id === 'ac-linear')!.connected;
    useGrokBotStore.getState().toggleAppConnector('ac-linear');
    expect(useGrokBotStore.getState().appConnectors.find((c) => c.id === 'ac-linear')!.connected).toBe(
      !linearBefore
    );
  });

  it('injects Point and Chat screen context and triggers bot analysis reply', () => {
    const before = useGrokBotStore.getState().messagesByBot['design-bot'].length;
    useGrokBotStore.getState().injectScreenSelection('design-bot', {
      sourceApp: 'Figma',
      regionLabel: 'ApprovalCard / Dark',
      excerpt: 'Surface #262626 with 0.5px ring opacity 10%',
    });

    let state = useGrokBotStore.getState();
    expect(state.messagesByBot['design-bot']).toHaveLength(before + 1);
    expect(state.messagesByBot['design-bot'].at(-1)?.kind).toBe('screen_context');
    expect(state.activeDesktopBotId).toBe('design-bot');

    vi.advanceTimersByTime(700);
    state = useGrokBotStore.getState();
    expect(state.messagesByBot['design-bot']).toHaveLength(before + 2);
    expect(state.messagesByBot['design-bot'].at(-1)?.kind).toBe('agent');
    expect(state.messagesByBot['design-bot'].at(-1)?.text).toContain('ApprovalCard / Dark');
  });

  it('handles bot interactions, theme switching, demo scenarios, transport adapter, and resetWorkspace', () => {
    const sendPrompt = vi.fn().mockResolvedValue(undefined);
    const resolveApproval = vi.fn().mockResolvedValue(undefined);
    const adapter: BotTransportAdapter = {
      sendPrompt,
      resolveApproval,
      subscribeEvents: () => () => {},
    };
    setTransportAdapter(adapter);

    const store = useGrokBotStore.getState();
    store.setThemePreference('dark');
    expect(useGrokBotStore.getState().resolvedTheme).toBe('dark');

    store.togglePinBot('design-bot');
    expect(useGrokBotStore.getState().bots.find((b) => b.id === 'design-bot')?.pinned).toBe(true);

    store.toggleMuteBot('copy-bot');
    expect(useGrokBotStore.getState().bots.find((b) => b.id === 'copy-bot')?.muted).toBe(true);

    store.toggleSectionCollapsed('workspace');
    expect(useGrokBotStore.getState().sections.find((s) => s.id === 'workspace')?.collapsed).toBe(true);

    store.toggleReaction('launch-bot', 'm-launch-3', '🔥');
    expect(
      useGrokBotStore
        .getState()
        .messagesByBot['launch-bot'].find((m) => m.id === 'm-launch-3')
        ?.reactions?.some((r) => r.emoji === '🔥' && r.byMe)
    ).toBe(true);

    store.selectChoiceOption('design-bot', 'm-design-2', 'opt-design-2');
    expect(
      useGrokBotStore
        .getState()
        .messagesByBot['design-bot'].find((m) => m.id === 'm-design-2')
        ?.choiceOptions?.find((o) => o.id === 'opt-design-2')?.selected
    ).toBe(true);

    store.clearBotMemory('launch-bot', 0);
    expect(useGrokBotStore.getState().bots.find((b) => b.id === 'launch-bot')?.memoryNotes).toHaveLength(2);

    store.triggerDemoScenario('approval_push');
    expect(useGrokBotStore.getState().activePushBanner?.botId).toBe('sales-outbound');
    expect(useGrokBotStore.getState().cloudComputer.openDesktop).toBe(false);

    // Cloud Computer manual toggle and auto-open scenarios
    store.setDesktopCloudOpen(true);
    expect(useGrokBotStore.getState().cloudComputer.openDesktop).toBe(true);
    store.setDesktopCloudOpen(false);
    expect(useGrokBotStore.getState().cloudComputer.openDesktop).toBe(false);

    store.triggerDemoScenario('cloud_takeover');
    expect(useGrokBotStore.getState().cloudComputer.openDesktop).toBe(true);
    expect(useGrokBotStore.getState().cloudComputer.inControl).toBe(true);

    store.setDesktopCloudOpen(false);
    store.triggerDemoScenario('teach_task');
    expect(useGrokBotStore.getState().cloudComputer.openDesktop).toBe(true);
    expect(useGrokBotStore.getState().cloudComputer.teachTask.recording).toBe(true);

    store.sendMessage('launch-bot', 'Sync status');
    expect(sendPrompt).toHaveBeenCalledTimes(1);

    const launchApprovalMsg = useGrokBotStore
      .getState()
      .messagesByBot['launch-bot'].find((m) => m.kind === 'approval')!;
    store.resolveApproval('launch-bot', launchApprovalMsg.id, 'approve', 'once');
    expect(resolveApproval).toHaveBeenCalledTimes(1);

    // Reset restores clean seed state & cancels pending timers
    store.resetWorkspace();
    vi.advanceTimersByTime(2000);

    const resetState = useGrokBotStore.getState();
    expect(resetState.themePreference).toBe('light');
    expect(resetState.resolvedTheme).toBe('light');
    expect(resetState.cloudComputer.openDesktop).toBe(false);
    expect(resetState.bots.find((b) => b.id === 'design-bot')?.pinned).toBe(false);
    expect(resetState.bots.find((b) => b.id === 'copy-bot')?.muted).toBe(false);
    expect(resetState.bots.find((b) => b.id === 'launch-bot')?.memoryNotes).toHaveLength(3);
    expect(resetState.activePushBanner).toBeNull();
    expect(
      resetState.messagesByBot['launch-bot'].find((m) => m.kind === 'approval')?.approval?.status
    ).toBe('pending');
  });

  it('supports locale switching, default en, and backward-compatible snapshot restoration', async () => {
    const store = useGrokBotStore.getState();
    expect(store.locale).toBe('en');

    store.setLocale('zh-CN');
    expect(useGrokBotStore.getState().locale).toBe('zh-CN');

    store.toggleLocale();
    expect(useGrokBotStore.getState().locale).toBe('en');

    store.toggleLocale();
    expect(useGrokBotStore.getState().locale).toBe('zh-CN');

    // Reset restores default 'en'
    store.resetWorkspace();
    expect(useGrokBotStore.getState().locale).toBe('en');

    // Legacy snapshot missing `locale` should restore smoothly with default 'en'
    const legacySnapshot = { ...createInitialWorkspaceState() } as Record<string, unknown>;
    delete legacySnapshot.locale;
    legacySnapshot.activeDesktopBotId = 'design-bot';
    const fakeStorage = new Map<string, string>();
    fakeStorage.set(STORAGE_KEY, JSON.stringify(legacySnapshot));

    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => fakeStorage.get(k) ?? null,
        setItem: (k: string, v: string) => {
          fakeStorage.set(k, v);
        },
      },
      addEventListener: () => {},
      removeEventListener: () => {},
    };

    try {
      vi.resetModules();
      const reloaded = await import('../store');
      expect(reloaded.useGrokBotStore.getState().locale).toBe('en');
      expect(reloaded.useGrokBotStore.getState().activeDesktopBotId).toBe('design-bot');
    } finally {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it('translates all seed workspace text categories and dynamic patterns via localizeText', () => {
    expect(translateText('Team Bots', 'en')).toBe('Team Bots');
    expect(localizeText('Team Bots', 'zh-CN')).toBe('团队 Bot');
    expect(localizeText('Revenue & Ops', 'zh-CN')).toBe('营收与运营');
    expect(localizeText('Approved · 14:29', 'zh-CN')).toBe('已批准 · 14:29');
    expect(localizeText('Discarded · 14:29', 'zh-CN')).toBe('已拒绝 · 14:29');
    expect(localizeText('Friday 7:48 AM', 'zh-CN')).toBe('周五 7:48');
    expect(localizeText('Friday 9:20 AM', 'zh-CN')).toBe('周五 9:20');
    expect(localizeText('Thursday 4:15 PM', 'zh-CN')).toBe('周四 16:15');
    expect(localizeText('Synced · macOS', 'zh-CN')).toBe('已同步 · macOS');
    expect(localizeText('From Slack', 'zh-CN')).toBe('来自 Slack');
    expect(localizeText('Routine · 09:00', 'zh-CN')).toBe('定时任务 · 09:00');
    expect(localizeText('Read-only', 'zh-CN')).toBe('只读');
    expect(localizeText('Read & Write', 'zh-CN')).toBe('读写');
    expect(localizeText('Coordinates', 'zh-CN')).toBe('仅坐标');

    const seed = createInitialWorkspaceState();
    const shouldTranslate: string[] = [
      ...seed.sections.map((s) => s.title),
      ...seed.bots.flatMap((b) => [
        b.role,
        b.description,
        b.lastPreview,
        ...(b.workingLabel ? [b.workingLabel] : []),
        ...(b.originTag ? [b.originTag] : []),
        ...b.memoryNotes,
        ...b.skills.flatMap((sk) => [sk.title, sk.description, ...sk.steps]),
      ]),
      ...Object.values(seed.messagesByBot).flatMap((msgs) =>
        msgs.flatMap((m) => [
          ...(m.text ? [m.text] : []),
          ...(m.groupDivider ? [m.groupDivider] : []),
          ...(m.choicePrompt ? [m.choicePrompt] : []),
          ...(m.choiceOptions ? m.choiceOptions.flatMap((o) => [o.label, o.description ?? '']) : []),
          ...(m.receiptItems ? m.receiptItems.flatMap((r) => [r.label, r.detail]) : []),
          ...(m.approval
            ? [
                m.approval.eyebrow,
                m.approval.title,
                m.approval.subtitle,
                m.approval.primaryLabel,
                m.approval.secondaryLabel,
                ...(m.approval.detailPreview
                  ? [
                      m.approval.detailPreview.subject ?? '',
                      m.approval.detailPreview.body,
                      ...(m.approval.detailPreview.meta ?? []),
                    ]
                  : []),
              ]
            : []),
        ])
      ),
      seed.cloudComputer.statusText,
      seed.cloudComputer.agentCursor.label,
      seed.cloudComputer.teachTask.botName,
      ...seed.cloudComputer.terminalLines.map((t) => t.output),
      ...seed.cloudComputer.steps.flatMap((st) => [st.title, st.detail]),
      ...seed.cloudComputer.files.map((f) => f.preview),
      ...seed.routines.flatMap((r) => [r.title, r.scheduleLabel, r.skillName, r.lastRunAt, r.nextRunAt]),
      ...seed.auditLogs.flatMap((l) => [l.action, l.detail]),
      ...seed.phoneConnectors.flatMap((c) => [c.name, c.description, c.permission, c.platform]),
      ...seed.appConnectors.map((c) => c.category),
      ...seed.approvalRules.flatMap((r) => [r.pattern, r.scope]),
      ...seed.exploreTemplates.flatMap((t) => [t.tagline, t.samplePrompt, t.defaultSkill, t.category]),
      ...seed.notifications.flatMap((n) => [n.title, n.body, n.timestamp]),
      seed.meeting.title,
      seed.meeting.transcriptSnippet,
      ...seed.meeting.participants.map((p) => p.role),
    ].filter(Boolean);

    // Intentionally preserved brand/technical/code/CSV literals
    const preservedLiterals = new Set([
      'iPhone',
      '16:9 4K ProRes · 1.8 GB',
      'week,activation_rate,nrr,active_bots\n2026-W50,41.8%,118.4%,284\n2026-W51,47.7%,121.2%,319',
      'export const followUpDelayDays = 3;\nexport const maxBatchWithoutApproval = 5;',
    ]);

    const untranslated = shouldTranslate.filter(
      (s) => !preservedLiterals.has(s) && localizeText(s, 'zh-CN') === s
    );
    expect(untranslated).toEqual([]);
  });

  it('formats remaining minutes in both en and zh-CN', () => {
    const now = 1_700_000_000_000;
    const future = now + 24 * 60 * 1000;
    expect(formatRemainingMinutes(future, now)).toBe('24m left');
    expect(formatRemainingMinutes(future, now, 'en')).toBe('24m left');
    expect(formatRemainingMinutes(future, now, 'zh-CN')).toBe('24 分钟剩余');
    expect(formatRemainingMinutes(now - 1000, now, 'en')).toBe('Expired');
    expect(formatRemainingMinutes(now - 1000, now, 'zh-CN')).toBe('已过期');
    expect(formatRemainingMinutes(Date.now() + 5 * 60 * 1000, 'zh-CN')).toBe('5 分钟剩余');
  });

  it('produces Chinese simulated replies, approvals, teach tasks, routines, and demo scenarios in zh-CN mode', () => {
    const store = useGrokBotStore.getState();
    store.setLocale('zh-CN');

    // Send message triggering approval
    store.sendMessage('launch-bot', '请发送最终版渠道邮件并审批');
    expect(useGrokBotStore.getState().bots.find((b) => b.id === 'launch-bot')?.workingLabel).toBe('正在生成审批');
    vi.advanceTimersByTime(1100);

    let state = useGrokBotStore.getState();
    const lastThree = state.messagesByBot['launch-bot'].slice(-3);
    expect(lastThree[0].kind).toBe('agent');
    expect(lastThree[0].text).toContain('已为');
    expect(lastThree[1].kind).toBe('receipt');
    expect(lastThree[1].text).toBe('执行检查：');
    expect(lastThree[2].kind).toBe('approval');
    expect(lastThree[2].approval?.eyebrow).toContain('请求确认');
    expect(lastThree[2].approval?.primaryLabel).toBe('发送邮件');
    expect(lastThree[2].approval?.secondaryLabel).toBe('拒绝');
    expect(state.activePushBanner?.title).toContain('请求确认');
    expect(state.notifications[0].title).toContain('请求确认');

    // Resolve approval in zh-CN
    store.resolveApproval('launch-bot', lastThree[2].id, 'approve', 'once');
    vi.advanceTimersByTime(500);
    state = useGrokBotStore.getState();
    expect(state.messagesByBot['launch-bot'].at(-1)?.text).toContain('已批准 ·');

    // Demo scenario: approval_push
    store.triggerDemoScenario('approval_push');
    state = useGrokBotStore.getState();
    expect(state.activePushBanner?.title).toBe('Sales Outbound 请求确认');
    expect(state.activePushBanner?.body).toBe('发送 5 封跟进邮件？');
    expect(state.messagesByBot['sales-outbound'].at(-1)?.approval?.primaryLabel).toBe('发送邮件');

    // Demo scenario: cloud_takeover & proactive_ping
    store.triggerDemoScenario('cloud_takeover');
    expect(useGrokBotStore.getState().cloudComputer.statusText).toBe('等待 SSO / 二次验证确认');
    store.triggerDemoScenario('proactive_ping');
    expect(useGrokBotStore.getState().activePushBanner?.title).toBe('Expense Bot · 主动动态');

    // Teach a task in zh-CN
    store.startTeachTask('data-bot');
    expect(useGrokBotStore.getState().cloudComputer.statusText).toContain('正在观看并学习');
    store.recordTeachStep('导出群组 CSV');
    store.stopTeachTask();
    expect(useGrokBotStore.getState().messagesByBot['data-bot'].at(-1)?.text).toContain('已创建定时任务 ·');

    // Screen selection in zh-CN
    store.injectScreenSelection('design-bot', {
      sourceApp: 'Figma',
      regionLabel: '审批卡片 / 深色',
      excerpt: '背景 #262626 与 0.5px 描边',
    });
    vi.advanceTimersByTime(700);
    expect(useGrokBotStore.getState().messagesByBot['design-bot'].at(-1)?.text).toContain('我已查看来自 Figma');

    // Run routine in zh-CN
    store.runRoutineNow('rt-weekly-report');
    expect(useGrokBotStore.getState().messagesByBot['data-bot'].at(-1)?.text).toContain('已运行定时任务 ·');
  });
});
