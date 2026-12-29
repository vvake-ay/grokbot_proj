import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Newspaper,
  Pin,
  Plus,
  Search,
  Settings,
  SquareCheck,
  SquarePen,
  Users,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import type { MobileNavTabId } from './MobileBottomBar';

export interface MobileUnderDrawerProps {
  activeTab: MobileNavTabId;
  pinnedThreadIds: string[];
  onTogglePinThread: (threadId: string) => void;
  onSelectTab: (tab: MobileNavTabId) => void;
  onOpenConnect: () => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  onOpenSpace: (spaceId: string) => void;
  onCreateSpace: () => void;
  onSelectThread: (threadId: string) => void;
  onCreateSideChat: () => void;
}

/**
 * Z 轴底层导航抽屉：位于主界面卡片下方（z-0）。
 * 点击主界面左上角 `=` 按钮后，整张主页面以大圆角向右平推微缩露出此层。
 */
export function MobileUnderDrawer({
  activeTab,
  pinnedThreadIds,
  onTogglePinThread,
  onSelectTab,
  onOpenConnect,
  onOpenSettings,
  onOpenSearch,
  onOpenSpace,
  onCreateSpace,
  onSelectThread,
  onCreateSideChat,
}: MobileUnderDrawerProps) {
  const { tx, tb } = useMuseLocale();
  const spaces = useMuseStore((s) => s.spaces);
  const threads = useMuseStore((s) => s.threads);
  const activeThreadId = useMuseStore((s) => s.activeThreadId);
  const activeSpaceId = useMuseStore((s) => s.activeSpaceId);
  const setSearchQuery = useMuseStore((s) => s.setSearchQuery);

  const [drawerQuery, setDrawerQuery] = useState('');

  const mainNavItems: Array<{
    id: string;
    label: string;
    icon: typeof MessageCircle;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'chat',
      label: tx('主聊天', 'Main chat'),
      icon: MessageCircle,
      active: activeTab === 'chat',
      onClick: () => onSelectTab('chat'),
    },
    {
      id: 'feed',
      label: tx('动态', 'Feed'),
      icon: Newspaper,
      active: activeTab === 'feed',
      onClick: () => onSelectTab('feed'),
    },
    {
      id: 'ideas',
      label: tx('点子', 'Ideas'),
      icon: Lightbulb,
      active: activeTab === 'ideas',
      onClick: () => onSelectTab('ideas'),
    },
    {
      id: 'goals',
      label: tx('目标', 'Goals'),
      icon: SquareCheck,
      active: activeTab === 'goals',
      onClick: () => onSelectTab('goals'),
    },
    {
      id: 'library',
      label: tx('空间', 'Spaces'),
      icon: LayoutGrid,
      active: activeTab === 'library' && !activeSpaceId,
      onClick: () => onSelectTab('library'),
    },
    {
      id: 'connect',
      label: tx('Muse 互联', 'Muse Connect'),
      icon: Users,
      active: false,
      onClick: onOpenConnect,
    },
  ];

  // 旁聊置顶排序
  const orderedSideChats = useMemo(() => {
    const side = threads.filter((t) => !t.isMain);
    const q = drawerQuery.trim().toLowerCase();
    const filtered = q
      ? side.filter(
          (t) =>
            t.title.zh.toLowerCase().includes(q) ||
            t.title.en.toLowerCase().includes(q) ||
            t.preview.zh.toLowerCase().includes(q)
        )
      : side;
    return [...filtered].sort((a, b) => {
      const aPin = pinnedThreadIds.includes(a.id) ? 1 : 0;
      const bPin = pinnedThreadIds.includes(b.id) ? 1 : 0;
      return bPin - aPin;
    });
  }, [threads, pinnedThreadIds, drawerQuery]);

  const formatUpdatedAt = (raw: string) => {
    if (raw === '刚刚') return tx('刚刚', 'Now');
    if (raw === '2小时前') return tx('2小时前', '2h ago');
    return raw;
  };

  return (
    <aside
      aria-label={tx('导航抽屉', 'Navigation drawer')}
      className="muse-mobile-drawer-bg absolute inset-0 z-0 flex h-full w-[280px] flex-col overflow-hidden"
    >
      {/* 可滚动分组区 */}
      <div className="muse-no-scrollbar flex-1 space-y-5 overflow-y-auto px-3.5 pb-4 pt-[58px]">
        {/* Tabs 分组 */}
        <section>
          <p
            className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-[0.04em]"
            style={{ color: 'var(--muse-text-tertiary)' }}
          >
            {tx('导航', 'Tabs')}
          </p>
          <div className="space-y-0.5">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-2.5 py-2 text-left text-[14.5px] font-medium transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: item.active ? 'var(--muse-bg-active)' : 'transparent',
                    color: 'var(--muse-text-primary)',
                  }}
                >
                  <Icon
                    size={18}
                    strokeWidth={item.active ? 2.2 : 1.8}
                    style={{
                      color: item.active
                        ? 'var(--muse-text-primary)'
                        : 'var(--muse-text-secondary)',
                    }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Spaces 分组 */}
        <section>
          <div className="mb-1.5 flex items-center justify-between px-2.5">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.04em]"
              style={{ color: 'var(--muse-text-tertiary)' }}
            >
              {tx('空间', 'Spaces')}
            </p>
            <button
              type="button"
              onClick={onCreateSpace}
              className="inline-flex cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium transition-transform active:scale-95"
              style={{ color: 'var(--muse-accent-text)' }}
            >
              <Plus size={12} />
              {tx('新建', 'New')}
            </button>
          </div>
          <div className="space-y-0.5">
            {spaces.map((space) => {
              const isSelected = activeTab === 'library' && activeSpaceId === space.id;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => onOpenSpace(space.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-left transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: isSelected ? 'var(--muse-bg-active)' : 'transparent',
                    color: 'var(--muse-text-primary)',
                  }}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] text-[14px]">
                    {space.emoji}
                  </span>
                  <span className="truncate text-[13.5px] font-medium">{tb(space.title)}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Side chats（旁聊）分组 */}
        <section>
          <div className="mb-1.5 flex items-center justify-between px-2.5">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.04em]"
              style={{ color: 'var(--muse-text-tertiary)' }}
            >
              {tx('旁聊', 'Side chats')}
            </p>
            <button
              type="button"
              onClick={onCreateSideChat}
              className="inline-flex cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium transition-transform active:scale-95"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              <Plus size={12} />
              {tx('新建', 'New')}
            </button>
          </div>

          {orderedSideChats.length === 0 ? (
            <button
              type="button"
              onClick={onCreateSideChat}
              className="flex w-full cursor-pointer items-center gap-2 rounded-[14px] px-2.5 py-2 text-left text-[12.5px]"
              style={{ color: 'var(--muse-text-tertiary)' }}
            >
              <SquarePen size={14} />
              {tx('开一个主题旁聊', 'Start a topic side chat')}
            </button>
          ) : (
            <div className="space-y-0.5">
              {orderedSideChats.map((thread) => {
                const pinned = pinnedThreadIds.includes(thread.id);
                const selected = activeTab === 'chat' && activeThreadId === thread.id;
                return (
                  <div
                    key={thread.id}
                    className="flex items-center gap-1 rounded-[14px] pr-1.5"
                    style={{
                      backgroundColor: selected ? 'var(--muse-bg-active)' : 'transparent',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectThread(thread.id)}
                      className="min-w-0 flex-1 cursor-pointer px-2.5 py-2 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="truncate text-[13.5px] font-medium"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          {tb(thread.title)}
                        </span>
                        <span
                          className="shrink-0 text-[10.5px]"
                          style={{ color: 'var(--muse-text-tertiary)' }}
                        >
                          {formatUpdatedAt(thread.updatedAt)}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 truncate text-[11.5px]"
                        style={{ color: 'var(--muse-text-tertiary)' }}
                      >
                        {tb(thread.preview)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePinThread(thread.id)}
                      aria-label={pinned ? tx('取消置顶', 'Unpin') : tx('置顶旁聊', 'Pin chat')}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
                      style={{
                        color: pinned ? 'var(--muse-accent-text)' : 'var(--muse-text-tertiary)',
                      }}
                    >
                      <Pin size={13} fill={pinned ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 抽屉底部固定栏：⚙️ 设置 | 🔍 搜索胶囊 | 📝 新建旁聊 */}
      <div
        className="flex shrink-0 items-center gap-2 px-3 pb-6 pt-2.5"
        style={{ borderTop: '1px solid var(--muse-border-subtle)' }}
      >
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={tx('设置', 'Settings')}
          className="muse-mobile-top-pill flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-92"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <Settings size={17} strokeWidth={1.9} />
        </button>

        <div
          className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full px-3"
          style={{
            backgroundColor: 'var(--muse-bg-card)',
            boxShadow: '0 0 0 0.5px var(--muse-border-subtle)',
          }}
        >
          <Search size={14} style={{ color: 'var(--muse-text-tertiary)' }} />
          <input
            value={drawerQuery}
            onChange={(e) => setDrawerQuery(e.target.value)}
            onFocus={() => {
              setSearchQuery(drawerQuery);
              onOpenSearch();
            }}
            placeholder={tx('搜索', 'Search')}
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none"
            style={{ color: 'var(--muse-text-primary)' }}
          />
        </div>

        <button
          type="button"
          onClick={onCreateSideChat}
          aria-label={tx('新建旁聊', 'New side chat')}
          className="muse-mobile-top-pill flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-92"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <SquarePen size={16} strokeWidth={1.9} />
        </button>
      </div>
    </aside>
  );
}
