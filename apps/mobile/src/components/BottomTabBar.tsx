import { motion } from 'framer-motion';
import { Bell, LayoutGrid, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { useLocale } from '@grok-bot/core';
import { GROK_SPRING_TAB } from '@grok-bot/design-system';
import { HomeIndicator } from './StatusBar';

export type MobileTabId = 'bots' | 'threads' | 'activity' | 'settings';

export interface BottomTabBarProps {
  activeTab: MobileTabId;
  onSelectTab: (tab: MobileTabId) => void;
  botsHasUnread: boolean;
  botsHasApproval: boolean;
  threadsUnreadCount: number;
  pendingApprovalCount: number;
}

const TAB_ITEMS: Array<{
  id: MobileTabId;
  zhLabel: string;
  enLabel: string;
  Icon: typeof LayoutGrid;
}> = [
  { id: 'bots', zhLabel: '助手', enLabel: 'Bots', Icon: LayoutGrid },
  { id: 'threads', zhLabel: '会话', enLabel: 'Threads', Icon: MessageSquare },
  { id: 'activity', zhLabel: '动态', enLabel: 'Activity', Icon: Bell },
  { id: 'settings', zhLabel: '设置', enLabel: 'Settings', Icon: SlidersHorizontal },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  botsHasUnread,
  botsHasApproval,
  threadsUnreadCount,
  pendingApprovalCount,
}: BottomTabBarProps) {
  const { tx } = useLocale();
  return (
    <motion.nav
      aria-label={tx('主导航', 'Primary navigation')}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 72, opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-30 shrink-0 backdrop-blur-[28px] saturate-150"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--mobile-phone-bg) 84%, transparent)',
        borderTop: '0.5px solid var(--grok-bot-border-default)',
      }}
    >
      <div className="grid h-[56px] grid-cols-4 items-center px-2">
        {TAB_ITEMS.map(({ id, zhLabel, enLabel, Icon }) => {
          const isActive = activeTab === id;
          const showBotDot = id === 'bots' && (botsHasApproval || botsHasUnread);
          const showThreadCount = id === 'threads' && threadsUnreadCount > 0;
          const showActivityCount = id === 'activity' && pendingApprovalCount > 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="press-scale-btn relative flex h-[48px] flex-col items-center justify-center gap-[3px] rounded-xl"
              style={{
                color: isActive
                  ? 'var(--grok-bot-text-primary)'
                  : 'var(--mobile-phone-muted)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-tab-active-pill"
                  transition={GROK_SPRING_TAB}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 inset-y-1 rounded-2xl"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                  }}
                />
              )}
              <span className="relative z-10 flex h-[22px] w-[22px] items-center justify-center">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.75}
                  fill={isActive && id !== 'settings' ? 'currentColor' : 'none'}
                  fillOpacity={isActive && id !== 'settings' ? 0.14 : 0}
                />
                {showBotDot && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-0.5 h-[8px] w-[8px] rounded-full"
                    style={{
                      backgroundColor: botsHasApproval
                        ? 'var(--grok-bot-approval-dot, #F19D38)'
                        : 'var(--grok-bot-unread-dot, #1F6FEB)',
                      boxShadow: '0 0 0 1.5px var(--mobile-phone-bg)',
                    }}
                  />
                )}
                {showThreadCount && (
                  <span
                    className="tabular-nums absolute -right-2.5 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[9.5px] font-semibold leading-none text-white"
                    style={{
                      backgroundColor: 'var(--grok-bot-unread-dot, #1F6FEB)',
                      boxShadow: '0 0 0 1.5px var(--mobile-phone-bg)',
                    }}
                  >
                    {threadsUnreadCount > 9 ? '9+' : threadsUnreadCount}
                  </span>
                )}
                {showActivityCount && (
                  <span
                    className="tabular-nums absolute -right-2.5 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[9.5px] font-semibold leading-none text-white"
                    style={{
                      backgroundColor: 'var(--grok-bot-approval-dot, #F19D38)',
                      boxShadow: '0 0 0 1.5px var(--mobile-phone-bg)',
                    }}
                  >
                    {pendingApprovalCount}
                  </span>
                )}
              </span>
              <span
                className="relative z-10 whitespace-nowrap text-[10px] leading-[12px]"
                style={{ fontWeight: isActive ? 600 : 500 }}
              >
                {tx(zhLabel, enLabel)}
              </span>
            </button>
          );
        })}
      </div>
      <HomeIndicator />
    </motion.nav>
  );
}
