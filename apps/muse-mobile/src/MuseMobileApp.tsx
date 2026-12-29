import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import {
  initMuseCrossTabSync,
  useMuseLocale,
  useMuseStore,
  type MuseIdeaItem,
  type MuseNavTab,
} from '@muse/core';
import { MUSE_SPRING_DRAWER, MUSE_SPRING_POP, cn } from '@muse/design-system';
import { MobileBottomBar, type MobileNavTabId } from './components/MobileBottomBar';
import { MobileChatView } from './components/MobileChatView';
import { MobileConnectSheet } from './components/MobileConnectSheet';
import { MobileFeedView } from './components/MobileFeedView';
import { MobileGoalsView } from './components/MobileGoalsView';
import { MobileIdeasView } from './components/MobileIdeasView';
import { MobileInviteModal } from './components/MobileInviteModal';
import { MobileLibraryView } from './components/MobileLibraryView';
import { MobileNotificationBanner } from './components/MobileNotificationBanner';
import { MobileSettingsSheet } from './components/MobileSettingsSheet';
import { MobileHomeIndicator, MobileStatusBar } from './components/MobileStatusBar';
import { MobileStatusSheet } from './components/MobileStatusSheet';
import { MobileUnderDrawer } from './components/MobileUnderDrawer';

export interface MuseMobileAppProps {
  embedded?: boolean;
  showStatusBar?: boolean;
  className?: string;
}

export function MuseMobileApp({
  embedded = false,
  showStatusBar = true,
  className,
}: MuseMobileAppProps) {
  const { tx, tb } = useMuseLocale();

  const themePreference = useMuseStore((s) => s.themePreference);
  const resolvedTheme = useMuseStore((s) => s.resolvedTheme);
  const accentId = useMuseStore((s) => s.accentId);
  const activeTab = useMuseStore((s) => s.activeTab);
  const isThinking = useMuseStore((s) => s.isThinking);
  const podcastPlaying = useMuseStore((s) => s.podcastPlayer.playing);
  const toastMessage = useMuseStore((s) => s.toastMessage);
  const messages = useMuseStore((s) => s.messages);
  const searchOpen = useMuseStore((s) => s.searchOpen);
  const searchQuery = useMuseStore((s) => s.searchQuery);
  const spaces = useMuseStore((s) => s.spaces);
  const documents = useMuseStore((s) => s.documents);
  const threads = useMuseStore((s) => s.threads);

  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const setActiveLibrarySection = useMuseStore((s) => s.setActiveLibrarySection);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const selectThread = useMuseStore((s) => s.selectThread);
  const createSideChat = useMuseStore((s) => s.createSideChat);
  const tickPodcast = useMuseStore((s) => s.tickPodcast);
  const showToast = useMuseStore((s) => s.showToast);
  const setSearchOpen = useMuseStore((s) => s.setSearchOpen);
  const setSearchQuery = useMuseStore((s) => s.setSearchQuery);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pinnedThreadIds, setPinnedThreadIds] = useState<string[]>([]);

  // 独立运行时初始化跨标签页同步
  useEffect(() => {
    if (embedded) return;
    return initMuseCrossTabSync();
  }, [embedded]);

  // 响应系统深浅色切换
  useEffect(() => {
    if (themePreference !== 'system') return;
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      useMuseStore.setState({ resolvedTheme: mq.matches ? 'dark' : 'light' });
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [themePreference]);

  // 播客真实进度推进（仅独立运行时开启，避免 Studio 双端模式重复推进 2 倍速）
  useEffect(() => {
    if (embedded || !podcastPlaying) return;
    const id = window.setInterval(() => tickPodcast(), 1000);
    return () => window.clearInterval(id);
  }, [embedded, podcastPlaying, tickPodcast]);

  // Toast 自动消失
  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => showToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toastMessage, showToast]);

  // 将 store.activeTab 映射到官方纯图标 5-Tab（Chat / Feed / Ideas / Goals / Spaces）
  const mobileTab: MobileNavTabId = useMemo(() => {
    if (activeTab === 'feed') return 'feed';
    if (activeTab === 'ideas') return 'ideas';
    if (activeTab === 'goals') return 'goals';
    if (activeTab === 'library' || activeTab === 'split') return 'library';
    return 'chat';
  }, [activeTab]);

  // 桌面端切换 connect 同步打开移动端互联面板
  useEffect(() => {
    if (activeTab === 'connect' && !embedded) {
      setConnectOpen(true);
    }
  }, [activeTab, embedded]);

  const hasPendingApproval = useMemo(
    () => messages.some((m) => m.kind === 'approval' && m.approval?.status === 'pending'),
    [messages]
  );

  const handleTogglePin = useCallback((threadId: string) => {
    setPinnedThreadIds((prev) =>
      prev.includes(threadId) ? prev.filter((id) => id !== threadId) : [threadId, ...prev]
    );
  }, []);

  const handleSelectMobileTab = useCallback(
    (tab: MobileNavTabId) => {
      setDrawerOpen(false);
      setActiveTab(tab);
    },
    [setActiveTab]
  );

  const handleBannerNavigate = useCallback(
    (target: MuseNavTab, threadId?: string) => {
      setDrawerOpen(false);
      if (target === 'connect') {
        setConnectOpen(true);
        return;
      }
      if (threadId) {
        selectThread(threadId);
        return;
      }
      setActiveTab(target);
    },
    [selectThread, setActiveTab]
  );

  const handleOpenSpace = useCallback(
    (spaceId: string) => {
      setDrawerOpen(false);
      setActiveLibrarySection('spaces');
      setActiveSpaceId(spaceId);
      setActiveTab('library');
    },
    [setActiveLibrarySection, setActiveSpaceId, setActiveTab]
  );

  const handleCreateSpaceFromDrawer = useCallback(() => {
    setDrawerOpen(false);
    setActiveLibrarySection('spaces');
    setActiveSpaceId(null);
    setActiveTab('library');
  }, [setActiveLibrarySection, setActiveSpaceId, setActiveTab]);

  const handleIdeaStarted = useCallback(
    (idea: MuseIdeaItem) => {
      if (idea.opensSplit) {
        setActiveLibrarySection('spaces');
        setActiveSpaceId('space-classical-prompts');
        setActiveTab('library');
      } else {
        setActiveTab('chat');
      }
    },
    [setActiveLibrarySection, setActiveSpaceId, setActiveTab]
  );

  // 搜索过滤结果
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedThreads = q
      ? threads.filter(
          (t) =>
            t.title.zh.toLowerCase().includes(q) ||
            t.title.en.toLowerCase().includes(q) ||
            t.preview.zh.toLowerCase().includes(q) ||
            t.preview.en.toLowerCase().includes(q)
        )
      : threads;
    const matchedSpaces = q
      ? spaces.filter(
          (s) =>
            s.title.zh.toLowerCase().includes(q) ||
            s.title.en.toLowerCase().includes(q) ||
            s.description.zh.toLowerCase().includes(q) ||
            s.description.en.toLowerCase().includes(q)
        )
      : spaces;
    const matchedDocs = q
      ? documents.filter(
          (d) =>
            d.title.zh.toLowerCase().includes(q) ||
            d.title.en.toLowerCase().includes(q) ||
            d.excerpt.zh.toLowerCase().includes(q) ||
            d.excerpt.en.toLowerCase().includes(q)
        )
      : documents;
    return { matchedThreads, matchedSpaces, matchedDocs };
  }, [searchQuery, threads, spaces, documents]);

  const phoneScreen = (
    <div
      data-muse-theme={resolvedTheme}
      data-muse-accent={accentId}
      className={cn(
        'muse-theme-root muse-mobile-shell relative h-full w-full min-w-0 overflow-hidden',
        !embedded && 'sm:rounded-[46px]',
        className
      )}
    >
      {/* Z 轴底层导航抽屉（z-0） */}
      <MobileUnderDrawer
        activeTab={mobileTab}
        pinnedThreadIds={pinnedThreadIds}
        onTogglePinThread={handleTogglePin}
        onSelectTab={handleSelectMobileTab}
        onOpenConnect={() => {
          setDrawerOpen(false);
          setConnectOpen(true);
        }}
        onOpenSettings={() => {
          setDrawerOpen(false);
          setSettingsOpen(true);
        }}
        onOpenSearch={() => {
          setDrawerOpen(false);
          setSearchOpen(true);
        }}
        onOpenSpace={handleOpenSpace}
        onCreateSpace={handleCreateSpaceFromDrawer}
        onSelectThread={(threadId) => {
          setDrawerOpen(false);
          selectThread(threadId);
        }}
        onCreateSideChat={() => {
          setDrawerOpen(false);
          createSideChat();
        }}
      />

      {/* 前景主界面卡片（z-10）：抽屉开启时以大圆角向右平推微缩 */}
      <motion.div
        animate={{
          x: drawerOpen ? 276 : 0,
          scale: drawerOpen ? 0.92 : 1,
          borderRadius: drawerOpen ? 28 : 0,
        }}
        transition={MUSE_SPRING_DRAWER}
        className={cn(
          'muse-mobile-shell relative z-10 flex h-full w-full origin-left flex-col overflow-hidden',
          drawerOpen && 'muse-mobile-foreground-pushed'
        )}
      >
        {/* 抽屉展开时点击右侧露出边缘收回 */}
        {drawerOpen && (
          <button
            type="button"
            aria-label={tx('收起导航抽屉', 'Close menu')}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 z-50 cursor-pointer bg-transparent"
          />
        )}

        {/* iPhone 顶栏与灵动岛 */}
        <MobileStatusBar
          visible={showStatusBar}
          active={isThinking || podcastPlaying}
          needsApproval={hasPendingApproval}
        />

        {/* 主视图切换 */}
        <main className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mobileTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              {mobileTab === 'chat' && (
                <MobileChatView
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenStatus={() => setStatusOpen(true)}
                  onOpenSpace={handleOpenSpace}
                />
              )}
              {mobileTab === 'feed' && (
                <MobileFeedView
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenStatus={() => setStatusOpen(true)}
                />
              )}
              {mobileTab === 'ideas' && (
                <MobileIdeasView
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenStatus={() => setStatusOpen(true)}
                  onIdeaStarted={handleIdeaStarted}
                />
              )}
              {mobileTab === 'goals' && (
                <MobileGoalsView
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenStatus={() => setStatusOpen(true)}
                  onOpenSettings={() => setSettingsOpen(true)}
                />
              )}
              {mobileTab === 'library' && (
                <MobileLibraryView
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenStatus={() => setStatusOpen(true)}
                  onJumpToChat={() => setActiveTab('chat')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* 纯图标悬浮毛玻璃 5-Tab 底部导航栏（Chat / Feed / Ideas / Goals / Spaces） */}
        <MobileBottomBar activeTab={mobileTab} onSelectTab={handleSelectMobileTab} />

        {/* 底部 Home 指示条 */}
        {showStatusBar && <MobileHomeIndicator />}
      </motion.div>

      {/* Muse Status & Activity 4 分段状态面板（点击居中毛绒头像打开） */}
      <MobileStatusSheet open={statusOpen} onClose={() => setStatusOpen(false)} />

      {/* Muse 互联独立面板（从底层抽屉打开） */}
      <MobileConnectSheet open={connectOpen} onClose={() => setConnectOpen(false)} />

      {/* 完整设置面板（从底层抽屉底栏 ⚙️ 或 Goals ... 打开） */}
      <MobileSettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* 邀请与额度弹窗（从聊天右上角 🎁 打开） */}
      <MobileInviteModal />

      {/* 移动端全局搜索面板 */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-50 flex flex-col"
            style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
          >
            <div className="flex items-center gap-2 px-3.5 pb-3 pt-[56px]">
              <div
                className="flex flex-1 items-center gap-2 rounded-full px-3 py-2"
                style={{
                  backgroundColor: 'var(--muse-bg-panel)',
                  border: '1px solid var(--muse-border-subtle)',
                }}
              >
                <Search size={15} style={{ color: 'var(--muse-text-tertiary)' }} />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx('搜索对话、空间与文档…', 'Search chats, spaces, docs…')}
                  className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
                  style={{ color: 'var(--muse-text-primary)' }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="cursor-pointer rounded-full p-0.5"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="cursor-pointer px-1 text-[13px] font-medium"
                style={{ color: 'var(--muse-accent-text)' }}
              >
                {tx('取消', 'Cancel')}
              </button>
            </div>

            <div className="muse-no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-8">
              {searchResults.matchedThreads.length > 0 && (
                <section className="space-y-1.5">
                  <h3
                    className="text-[11.5px] font-semibold"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    {tx('对话', 'Chats')}
                  </h3>
                  {searchResults.matchedThreads.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        selectThread(t.id);
                        setSearchOpen(false);
                      }}
                      className="muse-mobile-card w-full cursor-pointer rounded-[16px] p-3 text-left active:scale-[0.99]"
                    >
                      <p className="text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(t.title)}
                      </p>
                      <p className="mt-0.5 truncate text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                        {tb(t.preview)}
                      </p>
                    </button>
                  ))}
                </section>
              )}

              {searchResults.matchedSpaces.length > 0 && (
                <section className="space-y-1.5">
                  <h3
                    className="text-[11.5px] font-semibold"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    {tx('空间', 'Spaces')}
                  </h3>
                  {searchResults.matchedSpaces.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        handleOpenSpace(s.id);
                        setSearchOpen(false);
                      }}
                      className="muse-mobile-card w-full cursor-pointer rounded-[16px] p-3 text-left active:scale-[0.99]"
                    >
                      <p className="text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {s.emoji} {tb(s.title)}
                      </p>
                      <p className="mt-0.5 truncate text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                        {tb(s.description)}
                      </p>
                    </button>
                  ))}
                </section>
              )}

              {searchResults.matchedDocs.length > 0 && (
                <section className="space-y-1.5">
                  <h3
                    className="text-[11.5px] font-semibold"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    {tx('文档', 'Documents')}
                  </h3>
                  {searchResults.matchedDocs.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveLibrarySection('documents');
                        setActiveTab('library');
                        setSearchOpen(false);
                      }}
                      className="muse-mobile-card w-full cursor-pointer rounded-[16px] p-3 text-left active:scale-[0.99]"
                    >
                      <p className="text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(d.title)}
                      </p>
                      <p className="mt-0.5 truncate text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                        {tb(d.excerpt)}
                      </p>
                    </button>
                  ))}
                </section>
              )}

              {searchResults.matchedThreads.length === 0 &&
                searchResults.matchedSpaces.length === 0 &&
                searchResults.matchedDocs.length === 0 && (
                  <div className="flex h-40 items-center justify-center">
                    <p className="text-[13px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                      {tx('没有找到匹配内容', 'No matching results')}
                    </p>
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS 顶部实时推送横幅 */}
      <MobileNotificationBanner onNavigateTab={handleBannerNavigate} />

      {/* 轻量 Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.94 }}
            transition={MUSE_SPRING_POP}
            className="pointer-events-none absolute inset-x-0 top-[56px] z-50 flex justify-center px-6"
          >
            <div className="muse-mobile-toast max-w-full truncate rounded-full px-3.5 py-1.5 text-[12px] font-medium">
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (embedded) {
    return phoneScreen;
  }

  return (
    <div
      data-muse-theme={resolvedTheme}
      data-muse-accent={accentId}
      className="muse-mobile-outer flex min-h-dvh w-full items-center justify-center sm:p-6"
    >
      <div className="muse-mobile-screen-frame relative h-dvh w-full overflow-hidden sm:h-[844px] sm:w-[390px] sm:rounded-[52px] sm:p-[6px]">
        {phoneScreen}
      </div>
    </div>
  );
}
