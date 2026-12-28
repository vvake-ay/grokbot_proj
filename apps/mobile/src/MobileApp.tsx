import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { initCrossTabSync, useGrokBotStore, useLocale } from '@grok-bot/core';
import { GROK_SPRING_DRAWER } from '@grok-bot/design-system';
import { StatusBar } from './components/StatusBar';
import { BottomTabBar, type MobileTabId } from './components/BottomTabBar';
import { PushNotificationBanner } from './components/PushNotificationBanner';
import { BotsTab } from './components/BotsTab';
import { ThreadsTab } from './components/ThreadsTab';
import { ActivityTab } from './components/ActivityTab';
import { SettingsTab } from './components/SettingsTab';
import { ChatView } from './components/ChatView';
import { CloudComputerSheet } from './components/CloudComputerSheet';

export interface MobileAppProps {
  embedded?: boolean;
  showStatusBar?: boolean;
  className?: string;
}

export function MobileApp({
  embedded = false,
  showStatusBar = true,
  className,
}: MobileAppProps) {
  const { tx, localize } = useLocale();
  const themePreference = useGrokBotStore((s) => s.themePreference);
  const resolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const setResolvedTheme = useGrokBotStore((s) => s.setResolvedTheme);
  const activeMobileBotId = useGrokBotStore((s) => s.activeMobileBotId);
  const setActiveMobileBot = useGrokBotStore((s) => s.setActiveMobileBot);
  const setHighlightedApprovalId = useGrokBotStore((s) => s.setHighlightedApprovalId);
  const bots = useGrokBotStore((s) => s.bots);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const cloudInControl = useGrokBotStore((s) => s.cloudComputer.inControl);
  const isOffline = useGrokBotStore((s) => s.isOffline);
  const activePushBanner = useGrokBotStore((s) => s.activePushBanner);

  // 默认进入单 Bot 对话页 Sales Outbound（1:1 还原官方 iPhone 样机首屏），点左上角 < 回 4-Tab 顶层页
  const [viewMode, setViewMode] = useState<'chat' | 'tabs'>('chat');
  const [activeTab, setActiveTab] = useState<MobileTabId>('bots');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // 初始化跨标签页 BroadcastChannel + localStorage 同步
  useEffect(() => {
    const cleanup = initCrossTabSync();
    return () => {
      cleanup?.();
    };
  }, []);

  // 跟随系统外观偏好实时解析主题
  useEffect(() => {
    if (themePreference !== 'system') {
      setResolvedTheme(themePreference);
      return;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setResolvedTheme(mql.matches ? 'dark' : 'light');
    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, [themePreference, setResolvedTheme]);

  // 轻量 Toast 提示（用完即走，无大横幅）
  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // 外部（如 Studio 演示按钮）触发推送打开或高亮审批卡时，自动切入对话页
  const highlightedApprovalId = useGrokBotStore((s) => s.highlightedApprovalId);
  useEffect(() => {
    if (highlightedApprovalId) {
      setViewMode('chat');
    }
  }, [highlightedApprovalId]);

  // 导航与未读统计
  const botsHasUnread = useMemo(() => bots.some((b) => b.unreadCount > 0), [bots]);
  const botsHasApproval = useMemo(
    () => bots.some((b) => b.status === 'needs_approval'),
    [bots],
  );
  const threadsUnreadCount = useMemo(
    () => bots.reduce((sum, b) => sum + (b.unreadCount > 0 ? 1 : 0), 0),
    [bots],
  );
  const workingAny = useMemo(() => bots.some((b) => b.status === 'working'), [bots]);

  const pendingApprovalCount = useMemo(() => {
    let count = 0;
    for (const bot of bots) {
      const msgs = messagesByBot[bot.id] ?? [];
      for (const m of msgs) {
        if (m.approval && (m.approval.status === 'pending' || m.approval.status === 'submitting')) {
          count += 1;
        }
      }
    }
    return count;
  }, [bots, messagesByBot]);

  const openBotChat = useCallback(
    (botId: string, approvalId?: string) => {
      setActiveMobileBot(botId);
      if (approvalId) {
        setHighlightedApprovalId(approvalId);
      }
      setViewMode('chat');
    },
    [setActiveMobileBot, setHighlightedApprovalId],
  );

  const handleBackToTabs = useCallback(() => {
    setViewMode('tabs');
  }, []);

  const dataTheme = resolvedTheme === 'dark' ? 'cursor-dark' : 'light';

  const phoneScreen = (
    <div
      data-theme={dataTheme}
      className={`mobile-phone-screen relative flex h-full w-full min-w-0 flex-col overflow-hidden ${
        embedded ? '' : 'sm:rounded-[48px]'
      } ${className ?? ''}`}
      style={{
        backgroundColor: 'var(--mobile-phone-bg)',
        color: 'var(--mobile-phone-text)',
      }}
    >
      {/* iOS 状态栏 + Dynamic Island */}
      <StatusBar
        visible={showStatusBar}
        working={workingAny}
        inControl={cloudInControl}
      />

      {/* 离线极简中性微条 */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 22, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex shrink-0 items-center justify-center overflow-hidden text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--mobile-phone-control-bg)',
              color: 'var(--mobile-phone-muted)',
            }}
          >
            {tx('已离线 · 待发送', 'Offline · queued')}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 主视图区（4-Tab 顶层页 ⇄ 单 Bot 对话详情页） */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        {/* 顶层 4-Tab 视图（常驻作为对话页背页，支持微视差退场） */}
        <motion.div
          animate={{
            x: viewMode === 'chat' ? '-18%' : '0%',
            opacity: viewMode === 'chat' ? 0.65 : 1,
          }}
          transition={GROK_SPRING_DRAWER}
          className="absolute inset-0 flex flex-col overflow-hidden"
          style={{
            pointerEvents: viewMode === 'chat' ? 'none' : 'auto',
          }}
        >
          <div className="min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full"
              >
                {activeTab === 'bots' && (
                  <BotsTab onSelectBot={(id) => openBotChat(id)} onToast={showToast} />
                )}
                {activeTab === 'threads' && (
                  <ThreadsTab onSelectBot={(id) => openBotChat(id)} onToast={showToast} />
                )}
                {activeTab === 'activity' && (
                  <ActivityTab
                    onOpenApproval={(botId, approvalId) => openBotChat(botId, approvalId)}
                    onToast={showToast}
                  />
                )}
                {activeTab === 'settings' && <SettingsTab onToast={showToast} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* 单 Bot 对话详情页（推入覆盖） */}
        <AnimatePresence initial={false}>
          {viewMode === 'chat' && (
            <motion.div
              key={`chat-${activeMobileBotId}`}
              initial={{ x: '100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '100%' }}
              transition={GROK_SPRING_DRAWER}
              className="absolute inset-0 z-10 overflow-hidden shadow-[-12px_0_28px_rgba(0,0,0,0.08)]"
            >
              <ChatView
                botId={activeMobileBotId}
                onBack={handleBackToTabs}
                onToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 顶层专属 4-Tab 液态毛玻璃底栏（进入单 Bot 对话页时收起） */}
      <AnimatePresence initial={false}>
        {viewMode === 'tabs' && (
          <BottomTabBar
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            botsHasUnread={botsHasUnread}
            botsHasApproval={botsHasApproval}
            threadsUnreadCount={threadsUnreadCount}
            pendingApprovalCount={pendingApprovalCount}
          />
        )}
      </AnimatePresence>

      {/* 实时推送通知横幅（从 Dynamic Island 弹落） */}
      <PushNotificationBanner
        onOpen={(botId, approvalId) => openBotChat(botId, approvalId)}
        onQuickApprove={(_botId, _msgId, title) =>
          showToast(tx(`已批准 · ${localize(title)}`, `Approved · ${title}`))
        }
      />

      {/* Cloud Computer 三段吸附 Bottom Sheet */}
      <CloudComputerSheet onToast={showToast} />

      {/* 轻量 Toast */}
      <AnimatePresence>
        {toast && !activePushBanner && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-[58px] z-50 flex justify-center px-6"
          >
            <div
              className="grok-popover-shadow max-w-full truncate rounded-full px-3.5 py-1.5 text-[12px] font-medium backdrop-blur-xl"
              style={{
                backgroundColor: 'var(--grok-bot-fill-emphasis)',
                color: 'var(--grok-bot-bubble-user-ink)',
              }}
            >
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // 嵌入模式（如 Studio 的 390×844 iPhone 框）：直接铺满父容器
  if (embedded) {
    return phoneScreen;
  }

  // 独立模式：手机视口全屏；桌面浏览器居中呈现优雅 390×844 手机视口外框
  return (
    <div
      data-theme={dataTheme}
      className="flex min-h-dvh w-full items-center justify-center sm:p-6"
      style={{
        backgroundColor: 'var(--grok-bot-bg-outer)',
      }}
    >
      <div
        className="relative h-dvh w-full overflow-hidden sm:h-[844px] sm:w-[390px] sm:rounded-[52px] sm:p-[6px]"
        style={{
          backgroundColor:
            resolvedTheme === 'dark' ? '#2A2A2C' : '#1E1F21',
          boxShadow:
            resolvedTheme === 'dark'
              ? '0 28px 80px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(255,255,255,0.12)'
              : '0 24px 64px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.18)',
        }}
      >
        {phoneScreen}
      </div>
    </div>
  );
}
