import { useEffect, useRef, useState } from 'react';
import {
  Bug,
  CheckSquare,
  Equal,
  Handshake,
  Keyboard,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Newspaper,
  PlusSquare,
  Search,
  Settings,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseLocale, useMuseStore, type MuseNavTab } from '@muse/core';
import { MUSE_SPRING_POP, MUSE_SPRING_SOFT, MuseAvatar } from '@muse/design-system';

export function LeftRail() {
  const { tx } = useMuseLocale();
  const activeTab = useMuseStore((s) => s.activeTab);
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const setSettingsOpen = useMuseStore((s) => s.setSettingsOpen);
  const setShortcutsOpen = useMuseStore((s) => s.setShortcutsOpen);
  const showToast = useMuseStore((s) => s.showToast);

  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<MuseNavTab | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const navItems: Array<{ id: MuseNavTab; label: string; icon: typeof MessageCircle }> = [
    { id: 'chat', label: tx('聊天', 'Chat'), icon: MessageCircle },
    { id: 'search', label: tx('搜索', 'Search'), icon: Search },
    { id: 'feed', label: tx('动态', 'Feed'), icon: Newspaper },
    { id: 'ideas', label: tx('点子', 'Ideas'), icon: Lightbulb },
    { id: 'goals', label: tx('目标', 'Goals'), icon: CheckSquare },
    { id: 'connect', label: tx('Muse 互联', 'Connect'), icon: Handshake },
    { id: 'library', label: tx('空间与媒体库', 'Spaces'), icon: LayoutGrid },
    { id: 'split', label: tx('分屏创建', 'Split Create'), icon: PlusSquare },
  ];

  const showTopAvatar = activeTab !== 'chat' && activeTab !== 'split';

  return (
    <aside
      aria-label={tx('主导航', 'Primary navigation')}
      className="relative z-30 flex h-full w-[68px] shrink-0 flex-col items-center justify-between border-r py-4 select-none"
      style={{
        backgroundColor: 'var(--muse-bg-rail)',
        borderColor: 'var(--muse-border-rail)',
      }}
    >
      {/* 非聊天主视图时在左上角展示毛绒 Muse 头像（点击直达聊天） */}
      <div className="flex h-12 items-center justify-center">
        <AnimatePresence mode="popLayout">
          {showTopAvatar && (
            <motion.div
              key="rail-top-avatar"
              initial={{ opacity: 0, scale: 0.65, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.65, y: -6 }}
              transition={MUSE_SPRING_POP}
            >
              <MuseAvatar
                size={40}
                title={tx('返回聊天', 'Back to Chat')}
                onClick={() => setActiveTab('chat')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 中部 8 个核心导航图标（layoutId 丝滑滑动胶囊 + 悬停侧边轻浮标） */}
      <nav className="flex flex-col items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id !== 'search' && activeTab === item.id;
          const isHovered = hoveredTab === item.id;
          return (
            <div
              key={item.id}
              className="relative flex items-center justify-center"
              onMouseEnter={() => setHoveredTab(item.id)}
              onMouseLeave={() => setHoveredTab((cur) => (cur === item.id ? null : cur))}
            >
              <motion.button
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={MUSE_SPRING_POP}
                className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
                style={{
                  color: isActive ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="muse-desktop-rail-pill"
                    transition={MUSE_SPRING_SOFT}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--muse-bg-active)' }}
                  />
                )}
                {!isActive && isHovered && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--muse-bg-hover)' }}
                  />
                )}
                <Icon
                  className="relative z-10 h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.15 : 1.75}
                />
              </motion.button>

              {/* 悬停侧边轻浮标 */}
              <AnimatePresence>
                {isHovered && (
                  <motion.span
                    role="tooltip"
                    initial={{ opacity: 0, x: -4, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -4, scale: 0.94 }}
                    transition={{ duration: 0.14 }}
                    className="pointer-events-none absolute left-[calc(100%+10px)] z-50 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium shadow-md"
                    style={{
                      backgroundColor: 'var(--muse-text-primary)',
                      color: 'var(--muse-text-inverse)',
                    }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* 底部 = 菜单 */}
      <div ref={menuRef} className="relative flex flex-col items-center">
        <motion.button
          type="button"
          title={tx('菜单与设置', 'Menu & Settings')}
          aria-label={tx('菜单与设置', 'Menu & Settings')}
          aria-expanded={menuOpen}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={MUSE_SPRING_POP}
          onClick={() => setMenuOpen((v) => !v)}
          className="muse-hover-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
          style={{
            backgroundColor: menuOpen ? 'var(--muse-bg-active)' : 'transparent',
            color: 'var(--muse-text-primary)',
          }}
        >
          <Equal className="h-[19px] w-[19px]" strokeWidth={1.9} />
        </motion.button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={MUSE_SPRING_POP}
              className="muse-glass-popover absolute bottom-12 left-2 z-50 w-[212px] overflow-hidden rounded-2xl p-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShortcutsOpen(true);
                }}
                className="muse-hover-surface flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[13px]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                <span className="flex items-center gap-2.5">
                  <Keyboard className="h-4 w-4 opacity-75" strokeWidth={1.8} />
                  <span>{tx('键盘快捷键', 'Keyboard shortcuts')}</span>
                </span>
                <span className="text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                  Ctrl+/
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  showToast(tx('已记录反馈草稿', 'Feedback report drafted'));
                }}
                className="muse-hover-surface flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[13px]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                <Bug className="h-4 w-4 opacity-75" strokeWidth={1.8} />
                <span>{tx('报告问题', 'Report a problem')}</span>
              </button>
              <div className="my-1 h-px" style={{ backgroundColor: 'var(--muse-border-subtle)' }} />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSettingsOpen(true, 'general');
                }}
                className="muse-hover-surface flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[13px]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                <span className="flex items-center gap-2.5">
                  <Settings className="h-4 w-4 opacity-75" strokeWidth={1.8} />
                  <span>{tx('设置', 'Settings')}</span>
                </span>
                <span className="text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                  Ctrl+,
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
