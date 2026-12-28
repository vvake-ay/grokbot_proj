import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  ChevronDown,
  Monitor,
  MonitorSmartphone,
  Moon,
  MousePointerClick,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Video,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import type { DemoScenario } from '@grok-bot/core';
import { useGrokBotStore } from '@grok-bot/core';
import {
  BotAvatar,
  GROK_SPRING_POP,
  GROK_SPRING_TAB,
  PillButton,
  StatusBadge,
} from '@grok-bot/design-system';

export type StudioViewMode = 'split' | 'desktop' | 'mobile';

export interface StudioToolbarProps {
  mode: StudioViewMode;
  onModeChange: (mode: StudioViewMode) => void;
  showPhoneFrame: boolean;
  onTogglePhoneFrame: () => void;
}

const VIEW_MODES: Array<{
  id: StudioViewMode;
  label: string;
  shortLabel: string;
  icon: typeof MonitorSmartphone;
}> = [
  { id: 'split', label: '双端联动', shortLabel: '双端', icon: MonitorSmartphone },
  { id: 'desktop', label: '桌面端 1:1', shortLabel: '桌面', icon: Monitor },
  { id: 'mobile', label: '手机端 1:1', shortLabel: '手机', icon: Smartphone },
];

const DEMO_SCENARIOS: Array<{
  id: DemoScenario;
  title: string;
  caption: string;
  icon: typeof BellRing;
}> = [
  {
    id: 'approval_push',
    title: '桌面派发审批 → 手机端实时推送',
    caption: '触发高风险审批并弹出移动端横幅',
    icon: BellRing,
  },
  {
    id: 'cloud_takeover',
    title: "云电脑人工接管（You're in control）",
    caption: '打开云端浏览器并移交光标控制权',
    icon: MousePointerClick,
  },
  {
    id: 'teach_task',
    title: '录屏教学（Teach a task）',
    caption: '启动操作录制并实时同步步骤流',
    icon: Video,
  },
  {
    id: 'proactive_ping',
    title: 'Bot 主动发现并汇报（Proactive）',
    caption: '模拟后台巡检后主动推送待办卡片',
    icon: Zap,
  },
];

export function StudioToolbar({
  mode,
  onModeChange,
  showPhoneFrame,
  onTogglePhoneFrame,
}: StudioToolbarProps) {
  const resolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const syncPulseAt = useGrokBotStore((s) => s.syncPulseAt);
  const isOffline = useGrokBotStore((s) => s.isOffline);
  const setThemePreference = useGrokBotStore((s) => s.setThemePreference);
  const triggerDemoScenario = useGrokBotStore((s) => s.triggerDemoScenario);
  const setOffline = useGrokBotStore((s) => s.setOffline);
  const resetWorkspace = useGrokBotStore((s) => s.resetWorkspace);

  const [menuOpen, setMenuOpen] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [feedbackLabel, setFeedbackLabel] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 每次跨端状态变更触发一次绿色同步脉冲
  useEffect(() => {
    if (!syncPulseAt) return;
    setPulseKey((prev) => prev + 1);
  }, [syncPulseAt]);

  // 清理轻反馈计时器
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // 点击外部或 Esc 关闭演示剧本下拉菜单
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const showQuickFeedback = (text: string) => {
    setFeedbackLabel(text);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => {
      setFeedbackLabel(null);
    }, 1800);
  };

  const handleRunScenario = (scenario: DemoScenario, title: string) => {
    setMenuOpen(false);
    triggerDemoScenario(scenario);
    showQuickFeedback(`已触发：${title.split('（')[0]}`);
  };

  const handleToggleOffline = () => {
    setMenuOpen(false);
    const nextOffline = !isOffline;
    setOffline(nextOffline);
    showQuickFeedback(nextOffline ? '已切换至离线态' : '已恢复联网');
  };

  const handleReset = () => {
    setMenuOpen(false);
    resetWorkspace();
    showQuickFeedback('已恢复初始状态');
  };

  const handleToggleTheme = () => {
    setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="studio-toolbar relative z-50 flex w-full shrink-0 items-center justify-between gap-2 px-3 sm:px-4">
      {/* 左侧：几何图标 + 标题 + 实时同步脉冲微点 */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2">
          <BotAvatar
            shape="launch"
            color={resolvedTheme === 'dark' ? '#E8E6E1' : '#181816'}
            size={22}
            title="Grok Bot"
          />
          <span
            className="truncate text-[13px] font-semibold tracking-[-0.015em]"
            style={{ color: 'var(--grok-bot-text-primary)' }}
          >
            Grok Bot 1:1 复刻工作台
          </span>
        </div>

        {/* 跨端实时同步状态指示（轻反馈，零噪音） */}
        <div className="hidden items-center gap-1.5 sm:flex">
          <span
            className="h-3.5 w-px"
            style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
          />
          <StatusBadge
            variant={isOffline ? 'control' : 'success'}
            dot={false}
            className="!h-[20px] !bg-transparent !px-1.5 !text-[11px]"
            icon={
              <span className="relative inline-flex h-2 w-2 items-center justify-center">
                {!isOffline && pulseKey > 0 && (
                  <span
                    key={pulseKey}
                    aria-hidden="true"
                    className="studio-sync-ping absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--grok-bot-text-success)' }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className="relative h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: isOffline
                      ? 'var(--grok-bot-text-warning)'
                      : 'var(--grok-bot-text-success)',
                  }}
                />
              </span>
            }
          >
            {feedbackLabel ?? (isOffline ? '已离线' : '已同步')}
          </StatusBadge>
        </div>
      </div>

      {/* 中间：三段式视图切换器（layoutId 弹性滑块） */}
      <nav
        aria-label="视图模式"
        className="flex shrink-0 items-center rounded-full p-[3px]"
        style={{
          backgroundColor: 'var(--grok-bot-bg-tertiary)',
          border: '0.5px solid var(--grok-bot-border-default)',
        }}
      >
        {VIEW_MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onModeChange(item.id)}
              aria-pressed={active}
              className="relative flex h-[26px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors sm:px-3"
              style={{
                color: active
                  ? 'var(--grok-bot-text-primary)'
                  : 'var(--grok-bot-text-secondary)',
              }}
            >
              {active && (
                <motion.span
                  layoutId="studio-view-tab"
                  transition={GROK_SPRING_TAB}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-elevated)',
                    boxShadow:
                      '0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 0.5px var(--grok-bot-border-default)',
                  }}
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
              <span className="relative z-10 hidden md:inline">{item.label}</span>
              <span className="relative z-10 md:hidden">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* 右侧：样机切换（仅手机模式）+ 演示剧本菜单 + 主题切换药丸 */}
      <div className="flex shrink-0 items-center gap-1.5">
        {mode === 'mobile' && (
          <PillButton
            variant="ghost"
            size="xs"
            onClick={onTogglePhoneFrame}
            className="hidden sm:inline-flex"
            title={showPhoneFrame ? '切换至纯净 390×844 视口' : '显示 iPhone 16 Pro 外框'}
          >
            <Smartphone className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{showPhoneFrame ? '纯净视口' : '带手机外框'}</span>
          </PillButton>
        )}

        {/* 演示剧本下拉菜单 */}
        <div ref={menuRef} className="relative">
          <PillButton
            variant="secondary"
            size="xs"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="!h-[28px] !px-2.5 !text-[12px]"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span className="hidden sm:inline">演示剧本</span>
            <ChevronDown
              className="h-3 w-3 shrink-0 transition-transform duration-150"
              style={{ transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              strokeWidth={2}
            />
          </PillButton>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                aria-label="演示剧本"
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                transition={GROK_SPRING_POP}
                className="absolute right-0 top-[calc(100%+6px)] z-50 w-[304px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl p-1.5"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-elevated)',
                  border: '0.5px solid var(--grok-bot-border-default)',
                  boxShadow: 'var(--grok-shadow-popover)',
                }}
              >
                <div className="space-y-0.5">
                  {DEMO_SCENARIOS.map((scenario) => {
                    const Icon = scenario.icon;
                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleRunScenario(scenario.id, scenario.title)}
                        className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                      >
                        <span
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: 'var(--grok-bot-bg-tertiary)',
                            color: 'var(--grok-bot-text-primary)',
                          }}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className="block truncate text-[12.5px] font-medium leading-tight"
                            style={{ color: 'var(--grok-bot-text-primary)' }}
                          >
                            {scenario.title}
                          </span>
                          <span
                            className="mt-0.5 block truncate text-[11px] leading-tight"
                            style={{ color: 'var(--grok-bot-text-tertiary)' }}
                          >
                            {scenario.caption}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="my-1.5 h-px"
                  style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
                />

                <div className="space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleToggleOffline}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                    style={{
                      color: isOffline
                        ? 'var(--grok-bot-text-success)'
                        : 'var(--grok-bot-text-primary)',
                    }}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-tertiary)',
                        color: isOffline
                          ? 'var(--grok-bot-text-success)'
                          : 'var(--grok-bot-text-warning)',
                      }}
                    >
                      {isOffline ? (
                        <Wifi className="h-3.5 w-3.5" strokeWidth={1.8} />
                      ) : (
                        <WifiOff className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                    </span>
                    <span>{isOffline ? '恢复联网' : '模拟离线'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleReset}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                    style={{ color: 'var(--grok-bot-text-secondary)' }}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-tertiary)',
                        color: 'var(--grok-bot-text-secondary)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </span>
                    <span>恢复官方初始演示状态</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 主题切换药丸（双端实时同步浅色/暗色） */}
        <PillButton
          variant="secondary"
          size="xs"
          onClick={handleToggleTheme}
          aria-label={resolvedTheme === 'dark' ? '切换为浅色主题' : '切换为暗色主题'}
          className="!h-[28px] !px-2.5 !text-[12px]"
        >
          {resolvedTheme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span className="hidden lg:inline">浅色</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span className="hidden lg:inline">暗色</span>
            </>
          )}
        </PillButton>
      </div>
    </header>
  );
}
