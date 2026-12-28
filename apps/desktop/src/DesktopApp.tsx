import { useCallback, useEffect, useRef, useState } from 'react';
import { initCrossTabSync, useGrokBotStore, useLocale } from '@grok-bot/core';
import { Sidebar } from './components/Sidebar';
import { ChatWorkspace } from './components/ChatWorkspace';
import { CloudComputerPanel } from './components/CloudComputerPanel';
import { BotDetailsDrawer, type DetailsTab } from './components/BotDetailsDrawer';
import { ExploreModal } from './components/ExploreModal';
import { CommandPalette } from './components/CommandPalette';
import { CreateBotModal } from './components/CreateBotModal';
import { PointAndChatOverlay } from './components/PointAndChatOverlay';
import { MeetingModal } from './components/MeetingModal';
import { SettingsModal, type SettingsSection } from './components/SettingsModal';
import { Toast, type ToastMessage } from './components/Toast';
import type { ComposerHandle } from './components/Composer';

export interface DesktopAppProps {
  /** true 时铺满父容器 100% 宽高；false 时在全屏视口优雅展示 */
  embedded?: boolean;
  /** 默认 true（macOS 三色圆点） */
  showTrafficLights?: boolean;
  className?: string;
}

export function DesktopApp({
  embedded = false,
  showTrafficLights = true,
  className = '',
}: DesktopAppProps): React.JSX.Element {
  const { tx } = useLocale();

  // 从共享 Store 读取状态与动作
  const resolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const themePreference = useGrokBotStore((s) => s.themePreference);
  const bots = useGrokBotStore((s) => s.bots);
  const activeDesktopBotId = useGrokBotStore((s) => s.activeDesktopBotId);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const cloudComputer = useGrokBotStore((s) => s.cloudComputer);
  const routines = useGrokBotStore((s) => s.routines);
  const auditLogs = useGrokBotStore((s) => s.auditLogs);
  const appConnectors = useGrokBotStore((s) => s.appConnectors);
  const approvalRules = useGrokBotStore((s) => s.approvalRules);
  const autoReviewEnabled = useGrokBotStore((s) => s.autoReviewEnabled);
  const exploreTemplates = useGrokBotStore((s) => s.exploreTemplates);
  const meeting = useGrokBotStore((s) => s.meeting);
  const highlightedApprovalId = useGrokBotStore((s) => s.highlightedApprovalId);

  const setThemePreference = useGrokBotStore((s) => s.setThemePreference);
  const setActiveDesktopBot = useGrokBotStore((s) => s.setActiveDesktopBot);
  const sendMessage = useGrokBotStore((s) => s.sendMessage);
  const resolveApproval = useGrokBotStore((s) => s.resolveApproval);
  const toggleReaction = useGrokBotStore((s) => s.toggleReaction);
  const selectChoiceOption = useGrokBotStore((s) => s.selectChoiceOption);
  const togglePinBot = useGrokBotStore((s) => s.togglePinBot);
  const toggleMuteBot = useGrokBotStore((s) => s.toggleMuteBot);
  const createBot = useGrokBotStore((s) => s.createBot);
  const installExploreBot = useGrokBotStore((s) => s.installExploreBot);
  const clearBotMemory = useGrokBotStore((s) => s.clearBotMemory);
  const setDesktopCloudOpen = useGrokBotStore((s) => s.setDesktopCloudOpen);
  const setCloudTab = useGrokBotStore((s) => s.setCloudTab);
  const setCloudScene = useGrokBotStore((s) => s.setCloudScene);
  const toggleCloudControl = useGrokBotStore((s) => s.toggleCloudControl);
  const simulateAgentCursorStep = useGrokBotStore((s) => s.simulateAgentCursorStep);
  const startTeachTask = useGrokBotStore((s) => s.startTeachTask);
  const recordTeachStep = useGrokBotStore((s) => s.recordTeachStep);
  const stopTeachTask = useGrokBotStore((s) => s.stopTeachTask);
  const injectScreenSelection = useGrokBotStore((s) => s.injectScreenSelection);
  const toggleRoutine = useGrokBotStore((s) => s.toggleRoutine);
  const runRoutineNow = useGrokBotStore((s) => s.runRoutineNow);
  const toggleAppConnector = useGrokBotStore((s) => s.toggleAppConnector);
  const toggleAutoReview = useGrokBotStore((s) => s.toggleAutoReview);
  const addApprovalRule = useGrokBotStore((s) => s.addApprovalRule);
  const removeApprovalRule = useGrokBotStore((s) => s.removeApprovalRule);
  const triggerDemoScenario = useGrokBotStore((s) => s.triggerDemoScenario);

  // 初始化跨标签页状态同步
  useEffect(() => {
    const cleanup = initCrossTabSync();
    return () => {
      cleanup?.();
    };
  }, []);

  // 面板宽度与拖拽状态
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [cloudWidth, setCloudWidth] = useState(410);
  const [cloudExpanded, setCloudExpanded] = useState(false);
  const [draggingSide, setDraggingSide] = useState<'none' | 'sidebar' | 'cloud'>('none');
  const [containerWidth, setContainerWidth] = useState(1440);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = shellRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    setContainerWidth(el.clientWidth || 1440);
    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width;
      if (nextWidth && nextWidth > 0) setContainerWidth(nextWidth);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isCompactDual = embedded && cloudComputer.openDesktop && containerWidth < 1100;
  const effectiveSidebarWidth = isCompactDual ? Math.min(sidebarWidth, 224) : sidebarWidth;
  const effectiveCloudWidth = isCompactDual ? Math.min(cloudWidth, 340) : cloudWidth;

  // 抽屉与弹窗状态
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsTab, setDetailsTab] = useState<DetailsTab>('overview');
  const [exploreOpen, setExploreOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [createBotOpen, setCreateBotOpen] = useState(false);
  const [pointChatOpen, setPointChatOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('appearance');

  // 轻提示 Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const composerRef = useRef<ComposerHandle | null>(null);

  const showToast = useCallback((text: string, tone: 'neutral' | 'success' = 'neutral') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: `${Date.now()}-${Math.random()}`, text, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activeBot = bots.find((b) => b.id === activeDesktopBotId) ?? bots[0];
  const activeMessages = activeBot ? messagesByBot[activeBot.id] ?? [] : [];

  const handleToggleTheme = useCallback(() => {
    setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setThemePreference]);

  // 拖拽调整侧栏 / 云电脑面板宽度
  useEffect(() => {
    if (draggingSide === 'none') return;
    const handleMove = (e: MouseEvent) => {
      if (draggingSide === 'sidebar') {
        const next = Math.min(360, Math.max(220, e.clientX - (embedded ? 0 : 24)));
        setSidebarWidth(next);
      } else if (draggingSide === 'cloud') {
        const rightEdge = embedded ? window.innerWidth : window.innerWidth - 24;
        const next = Math.min(540, Math.max(380, rightEdge - e.clientX));
        setCloudWidth(next);
      }
    };
    const handleUp = () => setDraggingSide('none');
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingSide, embedded]);

  // 全局快捷键监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (mod && key === 'n') {
        e.preventDefault();
        setCreateBotOpen(true);
        return;
      }
      if (mod && key === 'd') {
        e.preventDefault();
        composerRef.current?.toggleDictation();
        return;
      }
      if (mod && e.key === '/') {
        e.preventDefault();
        setSettingsSection('shortcuts');
        setSettingsOpen(true);
        return;
      }
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setPointChatOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        if (pointChatOpen) setPointChatOpen(false);
        else if (paletteOpen) setPaletteOpen(false);
        else if (createBotOpen) setCreateBotOpen(false);
        else if (exploreOpen) setExploreOpen(false);
        else if (meetingOpen) setMeetingOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (detailsOpen) setDetailsOpen(false);
        else if (cloudExpanded) setCloudExpanded(false);
        else if (cloudComputer.teachTask.recording) {
          stopTeachTask();
          showToast(tx('已停止录制并生成技能草稿', 'Recording stopped · Draft skill created'), 'success');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    pointChatOpen,
    paletteOpen,
    createBotOpen,
    exploreOpen,
    meetingOpen,
    settingsOpen,
    detailsOpen,
    cloudExpanded,
    cloudComputer.teachTask.recording,
    stopTeachTask,
    showToast,
    tx,
  ]);

  if (!activeBot) {
    return (
      <div className="w-full h-full flex items-center justify-center text-sm">
        {tx('暂无可用 Bot', 'No bots available')}
      </div>
    );
  }

  const dataTheme = resolvedTheme === 'dark' ? 'cursor-dark' : 'light';

  const windowShell = (
    <div
      ref={shellRef}
      className={`relative flex w-full h-full overflow-hidden ${
        embedded ? '' : 'rounded-3xl grok-window-float'
      }`}
      style={{
        backgroundColor: 'var(--grok-bot-bg-editor)',
        border: embedded ? undefined : '0.5px solid var(--grok-bot-border-default)',
      }}
    >
      {/* 左：Bot Roster 侧边栏 */}
      <Sidebar
        width={effectiveSidebarWidth}
        bots={bots}
        activeBotId={activeBot.id}
        showTrafficLights={showTrafficLights}
        resolvedTheme={resolvedTheme}
        onSelectBot={(botId) => {
          setActiveDesktopBot(botId);
        }}
        onTogglePin={togglePinBot}
        onToggleMute={toggleMuteBot}
        onOpenSearch={() => setPaletteOpen(true)}
        onOpenCreateBot={() => setCreateBotOpen(true)}
        onOpenExplore={() => setExploreOpen(true)}
        onOpenRoutines={() => {
          setDetailsTab('routines');
          setDetailsOpen(true);
        }}
        onOpenMeeting={() => setMeetingOpen(true)}
        onOpenPointChat={() => setPointChatOpen(true)}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => {
          setSettingsSection('appearance');
          setSettingsOpen(true);
        }}
      />

      {/* 左侧栏拖拽热区 */}
      <div
        className="gb-resize-handle"
        data-dragging={draggingSide === 'sidebar' ? 'true' : undefined}
        onMouseDown={(e) => {
          e.preventDefault();
          setDraggingSide('sidebar');
        }}
        role="separator"
        aria-orientation="vertical"
        aria-label={tx('调整侧栏宽度', 'Resize sidebar')}
      />

      {/* 中：Teammate 对话主画布 */}
      <ChatWorkspace
        activeBot={activeBot}
        allBots={bots}
        messages={activeMessages}
        cloudOpen={cloudComputer.openDesktop}
        highlightedApprovalId={highlightedApprovalId}
        composerRef={composerRef}
        onOpenDetails={() => {
          setDetailsTab('overview');
          setDetailsOpen(true);
        }}
        onToggleCloud={() => {
          if (cloudExpanded) setCloudExpanded(false);
          setDesktopCloudOpen(!cloudComputer.openDesktop);
        }}
        onOpenPointChat={() => setPointChatOpen(true)}
        onSend={(text, options) => sendMessage(activeBot.id, text, options)}
        onResolveApproval={(messageId, decision, ruleChoice) => {
          resolveApproval(activeBot.id, messageId, decision, ruleChoice);
          showToast(
            decision === 'approve' ? tx('已批准执行', 'Approved') : tx('已拒绝此操作', 'Denied'),
            decision === 'approve' ? 'success' : 'neutral'
          );
        }}
        onToggleReaction={(messageId, emoji) => toggleReaction(activeBot.id, messageId, emoji)}
        onSelectChoice={(messageId, optionId) => selectChoiceOption(activeBot.id, messageId, optionId)}
        onTriggerApprovalDemo={() => {
          triggerDemoScenario('approval_push');
          showToast(tx('已模拟生成一条待审批卡片', 'Simulated a pending approval card'));
        }}
        onToast={(text) => showToast(text)}
      />

      {/* 右：Cloud Computer 检视器 */}
      {cloudComputer.openDesktop && (
        <>
          {!cloudExpanded && (
            <div
              className="gb-resize-handle"
              data-dragging={draggingSide === 'cloud' ? 'true' : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                setDraggingSide('cloud');
              }}
              role="separator"
              aria-orientation="vertical"
              aria-label={tx('调整云电脑面板宽度', 'Resize Cloud Computer panel')}
            />
          )}
          <CloudComputerPanel
            width={effectiveCloudWidth}
            expanded={cloudExpanded}
            resolvedTheme={resolvedTheme}
            activeBot={activeBot}
            cloud={cloudComputer}
            onToggleExpand={() => setCloudExpanded((prev) => !prev)}
            onClose={() => {
              setCloudExpanded(false);
              setDesktopCloudOpen(false);
            }}
            onSelectTab={setCloudTab}
            onSelectScene={setCloudScene}
            onToggleControl={() => toggleCloudControl()}
            onSimulateCursor={simulateAgentCursorStep}
            onStartTeach={() => {
              startTeachTask(activeBot.id);
              showToast(
                tx('已开始录制教学，点击浏览器元素可记录步骤', 'Recording started · click browser elements to capture steps')
              );
            }}
            onStopTeach={() => {
              stopTeachTask();
              showToast(tx('已生成技能草稿与定时任务', 'Draft skill & routine created'), 'success');
            }}
            onRecordStep={recordTeachStep}
            onToast={(text) => showToast(text)}
          />
        </>
      )}

      {/* 抽屉与弹窗 */}
      <BotDetailsDrawer
        open={detailsOpen}
        initialTab={detailsTab}
        bot={activeBot}
        routines={routines}
        auditLogs={auditLogs}
        onClose={() => setDetailsOpen(false)}
        onClearMemory={clearBotMemory}
        onToggleRoutine={toggleRoutine}
        onRunRoutineNow={runRoutineNow}
        onToast={(text) => showToast(text, 'success')}
      />

      <ExploreModal
        open={exploreOpen}
        templates={exploreTemplates}
        installedBots={bots}
        onClose={() => setExploreOpen(false)}
        onInstall={(tplId) => {
          const added = installExploreBot(tplId, { selectOnDesktop: true });
          if (added) {
            showToast(tx(`已将 ${added.name} 加入侧栏`, `Added ${added.name} to sidebar`), 'success');
            setExploreOpen(false);
          }
        }}
      />

      <CommandPalette
        open={paletteOpen}
        bots={bots}
        resolvedTheme={resolvedTheme}
        onClose={() => setPaletteOpen(false)}
        onSelectBot={(botId) => setActiveDesktopBot(botId)}
        onOpenCreateBot={() => setCreateBotOpen(true)}
        onOpenExplore={() => setExploreOpen(true)}
        onOpenRoutines={() => {
          setDetailsTab('routines');
          setDetailsOpen(true);
        }}
        onOpenMeeting={() => setMeetingOpen(true)}
        onOpenPointChat={() => setPointChatOpen(true)}
        onOpenSettings={() => {
          setSettingsSection('appearance');
          setSettingsOpen(true);
        }}
        onToggleTheme={handleToggleTheme}
      />

      <CreateBotModal
        open={createBotOpen}
        onClose={() => setCreateBotOpen(false)}
        onCreate={(input) => {
          const created = createBot(input);
          setActiveDesktopBot(created.id);
          showToast(tx(`已创建 ${created.name}`, `Created ${created.name}`), 'success');
        }}
      />

      <PointAndChatOverlay
        open={pointChatOpen}
        activeBot={activeBot}
        onClose={() => setPointChatOpen(false)}
        onInject={(payload) => {
          injectScreenSelection(activeBot.id, payload);
          showToast(
            tx(`已注入 ${payload.sourceApp} 选区至 ${activeBot.name}`, `Sent ${payload.sourceApp} excerpt to ${activeBot.name}`),
            'success'
          );
        }}
      />

      <MeetingModal
        open={meetingOpen}
        meeting={meeting}
        onClose={() => setMeetingOpen(false)}
        onToast={(text) => showToast(text)}
      />

      <SettingsModal
        open={settingsOpen}
        initialSection={settingsSection}
        themePreference={themePreference}
        appConnectors={appConnectors}
        bots={bots}
        autoReviewEnabled={autoReviewEnabled}
        approvalRules={approvalRules}
        onClose={() => setSettingsOpen(false)}
        onSetThemePreference={setThemePreference}
        onToggleConnector={toggleAppConnector}
        onClearMemory={clearBotMemory}
        onToggleAutoReview={toggleAutoReview}
        onAddRule={addApprovalRule}
        onRemoveRule={removeApprovalRule}
        onToast={(text) => showToast(text, 'success')}
      />

      {/* 极简轻提示 Toast */}
      <Toast toast={toast} />
    </div>
  );

  return (
    <div
      data-theme={dataTheme}
      className={`gb-desktop-root ${
        embedded ? 'w-full h-full' : 'w-screen h-screen p-3 sm:p-5 flex items-center justify-center'
      } ${className}`}
    >
      {windowShell}
    </div>
  );
}
