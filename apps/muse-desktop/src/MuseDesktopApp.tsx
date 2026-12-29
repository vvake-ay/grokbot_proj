import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { initMuseCrossTabSync, useMuseStore } from '@muse/core';
import { cn } from '@muse/design-system';
import { ChatView } from './components/ChatView';
import { ConnectView } from './components/ConnectView';
import { FeedView } from './components/FeedView';
import { GoalsView } from './components/GoalsView';
import { IdeasView } from './components/IdeasView';
import { InviteModal } from './components/InviteModal';
import { LeftRail } from './components/LeftRail';
import { LibraryView } from './components/LibraryView';
import { SettingsModal } from './components/SettingsModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { SideChatsDrawer } from './components/SideChatsDrawer';
import { SplitCreateView } from './components/SplitCreateView';
import { SpotlightSearchModal } from './components/SpotlightSearchModal';

export interface MuseDesktopAppProps {
  embedded?: boolean;
  className?: string;
}

export function MuseDesktopApp({ embedded = false, className }: MuseDesktopAppProps) {
  const resolvedTheme = useMuseStore((s) => s.resolvedTheme);
  const accentId = useMuseStore((s) => s.accentId);
  const activeTab = useMuseStore((s) => s.activeTab);
  const toastMessage = useMuseStore((s) => s.toastMessage);
  const showToast = useMuseStore((s) => s.showToast);
  const tickPodcast = useMuseStore((s) => s.tickPodcast);
  const podcastPlaying = useMuseStore((s) => s.podcastPlayer.playing);

  const setSearchOpen = useMuseStore((s) => s.setSearchOpen);
  const setSettingsOpen = useMuseStore((s) => s.setSettingsOpen);
  const setShortcutsOpen = useMuseStore((s) => s.setShortcutsOpen);
  const setInviteOpen = useMuseStore((s) => s.setInviteOpen);

  // 独立运行时初始化跨标签页同步
  useEffect(() => {
    if (embedded) return;
    return initMuseCrossTabSync();
  }, [embedded]);

  // 播客真实进度推进
  useEffect(() => {
    if (!podcastPlaying) return;
    const id = setInterval(() => tickPodcast(), 1000);
    return () => clearInterval(id);
  }, [podcastPlaying, tickPodcast]);

  // Toast 自动消失
  useEffect(() => {
    if (!toastMessage) return;
    const id = setTimeout(() => showToast(null), 2400);
    return () => clearTimeout(id);
  }, [toastMessage, showToast]);

  // 全局快捷键（Ctrl+K / Ctrl+, / Ctrl+/ / Esc）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setSettingsOpen(true, 'general');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSettingsOpen(false);
        setShortcutsOpen(false);
        setInviteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen, setSettingsOpen, setShortcutsOpen, setInviteOpen]);

  return (
    <div
      data-muse-theme={resolvedTheme}
      data-muse-accent={accentId}
      className={cn(
        'muse-theme-root relative flex h-full w-full overflow-hidden',
        resolvedTheme === 'dark' ? 'dark' : '',
        className
      )}
    >
      <LeftRail />

      <div className="relative flex min-w-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34, mass: 0.78 }}
            className="flex h-full min-w-0 flex-1 overflow-hidden"
          >
            {activeTab === 'chat' && (
              <div className="flex min-w-0 flex-1 overflow-hidden">
                <SideChatsDrawer />
                <ChatView />
              </div>
            )}
            {activeTab === 'feed' && <FeedView />}
            {activeTab === 'ideas' && <IdeasView />}
            {activeTab === 'goals' && <GoalsView />}
            {activeTab === 'connect' && <ConnectView />}
            {activeTab === 'library' && <LibraryView />}
            {activeTab === 'split' && <SplitCreateView />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 全局浮层与弹窗 */}
      <SpotlightSearchModal />
      <SettingsModal />
      <InviteModal />
      <ShortcutsModal />

      {/* 轻量 Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none absolute bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-full px-4 py-2 text-[12.5px] font-medium shadow-lg"
            style={{
              backgroundColor: 'var(--muse-text-primary)',
              color: 'var(--muse-text-inverse)',
            }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
