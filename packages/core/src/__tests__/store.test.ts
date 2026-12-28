import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  setTransportAdapter,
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
});
