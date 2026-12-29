import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Newspaper,
  SquareCheck,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP } from '@muse/design-system';

export type MobileNavTabId = 'chat' | 'feed' | 'ideas' | 'goals' | 'library';

export interface MobileBottomBarProps {
  activeTab: MobileNavTabId;
  onSelectTab: (tab: MobileNavTabId) => void;
}

/**
 * 严格 1:1 还原官方 Muse from Meta iPhone 底部悬浮胶囊栏：
 * 纯线性轮廓图标、零文字标签、顺序：Chat / Feed / Ideas / Goals / Spaces
 */
export function MobileBottomBar({ activeTab, onSelectTab }: MobileBottomBarProps) {
  const { tx } = useMuseLocale();
  const messages = useMuseStore((s) => s.messages);

  const hasPendingApproval = messages.some(
    (m) => m.kind === 'approval' && m.approval?.status === 'pending'
  );

  const tabs: Array<{
    id: MobileNavTabId;
    label: string;
    icon: typeof MessageCircle;
    badge?: boolean;
  }> = [
    {
      id: 'chat',
      label: tx('聊天', 'Chat'),
      icon: MessageCircle,
      badge: hasPendingApproval,
    },
    {
      id: 'feed',
      label: tx('动态', 'Feed'),
      icon: Newspaper,
    },
    {
      id: 'ideas',
      label: tx('点子', 'Ideas'),
      icon: Lightbulb,
    },
    {
      id: 'goals',
      label: tx('目标', 'Goals'),
      icon: SquareCheck,
    },
    {
      id: 'library',
      label: tx('空间', 'Spaces'),
      icon: LayoutGrid,
    },
  ];

  return (
    <div className="pointer-events-none relative z-30 flex shrink-0 justify-center px-4 pb-1 pt-1.5 muse-mobile-safe-bottom">
      <nav
        aria-label={tx('主导航', 'Primary navigation')}
        className="muse-mobile-dock pointer-events-auto flex h-[54px] w-full max-w-[338px] items-center justify-between rounded-full px-1.5"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex h-[42px] flex-1 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
              style={{
                color: isActive ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="muse-mobile-tab-pill"
                  transition={MUSE_SPRING_POP}
                  className="pointer-events-none absolute inset-x-1 inset-y-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--muse-bg-active)',
                  }}
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon size={21} strokeWidth={isActive ? 2.15 : 1.75} />
                {tab.badge && (
                  <span
                    aria-label={tx('待处理审批', 'Pending approval')}
                    className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: 'var(--muse-danger)',
                      boxShadow: '0 0 0 1.5px var(--muse-bg-elevated)',
                    }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
