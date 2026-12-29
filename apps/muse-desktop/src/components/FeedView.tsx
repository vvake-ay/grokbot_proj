import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  GitFork,
  Heart,
  MessageCircle,
  MoreHorizontal,
  PanelLeft,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP } from '@muse/design-system';

export function FeedView() {
  const { tb, tx } = useMuseLocale();
  const feedItems = useMuseStore((s) => s.feedItems);
  const feedFilter = useMuseStore((s) => s.feedFilter);
  const setFeedFilter = useMuseStore((s) => s.setFeedFilter);
  const toggleFeedLike = useMuseStore((s) => s.toggleFeedLike);
  const actOnFeedItem = useMuseStore((s) => s.actOnFeedItem);
  const showToast = useMuseStore((s) => s.showToast);

  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filterOpen]);

  const visibleItems = feedItems.filter((item) =>
    feedFilter === 'all' ? true : item.category === feedFilter
  );

  return (
    <div
      className="muse-scroll relative flex-1 overflow-y-auto px-8 py-8"
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      {/* 左上角轻量面板指示按钮（对齐实测截图） */}
      <button
        type="button"
        aria-label={tx('视图选项', 'View options')}
        onClick={() => showToast(tx('已按你的兴趣静默排序', 'Sorted by your interests'))}
        className="muse-hover-surface absolute left-5 top-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
        style={{ color: 'var(--muse-text-secondary)' }}
      >
        <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </button>

      <div className="mx-auto max-w-[680px] pt-2">
        {/* 标题行 */}
        <div className="flex items-center justify-between">
          <h1
            className="text-[28px] font-bold tracking-[-0.02em]"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tx('动态', 'Feed')}
          </h1>

          <div ref={filterRef} className="relative">
            <button
              type="button"
              aria-label={tx('筛选动态', 'Filter feed')}
              onClick={() => setFilterOpen((v) => !v)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:brightness-95"
              style={{
                backgroundColor: 'var(--muse-bg-bubble)',
                color: 'var(--muse-text-primary)',
              }}
            >
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
            </button>

            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.95 }}
                  transition={MUSE_SPRING_POP}
                  className="muse-glass-popover absolute right-0 top-11 z-20 w-[140px] rounded-xl p-1"
                >
                  {(['all', 'art', 'tools'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setFeedFilter(key);
                        setFilterOpen(false);
                      }}
                      className="muse-hover-surface flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-[12.5px]"
                      style={{
                        color:
                          feedFilter === key
                            ? 'var(--muse-accent-text)'
                            : 'var(--muse-text-primary)',
                        fontWeight: feedFilter === key ? 600 : 400,
                      }}
                    >
                      <span>
                        {key === 'all'
                          ? tx('全部', 'All')
                          : key === 'art'
                          ? tx('艺术与构图', 'Art')
                          : tx('开源工具', 'Tools')}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 动态卡片流 */}
        <div className="mt-7 space-y-9">
          {visibleItems.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...MUSE_SPRING_POP, delay: Math.min(idx * 0.045, 0.28) }}
              className="flex gap-3.5"
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center text-[24px] select-none">
                {item.emoji}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <h2
                    className="text-[14.5px] font-semibold leading-snug"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {tb(item.title)}
                  </h2>
                  <div className="flex shrink-0 items-center gap-2 text-[12px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                    <span>{tb(item.timeAgo)}</span>
                    <button
                      type="button"
                      aria-label={tx('更多', 'More')}
                      onClick={() => showToast(tx('已加入收藏', 'Saved to bookmarks'))}
                      className="muse-hover-surface cursor-pointer rounded-full p-0.5"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p
                  className="mt-1 text-[14px] leading-[1.6]"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  {item.bodyPrefix && tb(item.bodyPrefix)}
                  {item.linkLabel && (
                    <a
                      href={item.linkUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline"
                      style={{ color: 'var(--muse-accent-text)' }}
                    >
                      {tb(item.linkLabel)}
                    </a>
                  )}
                  {item.bodySuffix && tb(item.bodySuffix)}
                </p>

                {/* 图片媒体卡 */}
                {item.mediaKind === 'image' && (
                  <div className="mt-3 max-w-[330px] overflow-hidden rounded-2xl">
                    <img
                      src={
                        item.imageKey === 'shalott'
                          ? MUSE_ASSETS.shalottCover
                          : MUSE_ASSETS.mythFeed
                      }
                      alt={tb(item.title)}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                )}

                {/* GitHub 仓库卡片（还原 anhao/ai-pose-gallery-zh） */}
                {item.mediaKind === 'repo' && item.repo && (
                  <div
                    className="mt-3 max-w-[365px] overflow-hidden rounded-2xl border p-4"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[18px] font-bold leading-tight tracking-[-0.02em]"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          {item.repo.name}
                        </p>
                        <p
                          className="mt-2 line-clamp-3 text-[11px] leading-relaxed"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {item.repo.description}
                        </p>
                      </div>
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[28px]"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        🐱
                      </div>
                    </div>

                    <div
                      className="mt-4 flex items-center gap-4 text-[10.5px]"
                      style={{ color: 'var(--muse-text-secondary)' }}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 opacity-70" />
                        {item.repo.contributors}
                      </span>
                      <span>{item.repo.issues} issues</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 opacity-70" />
                        {item.repo.stars}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3 w-3 opacity-70" />
                        {item.repo.forks}
                      </span>
                    </div>
                  </div>
                )}

                {/* 互动底栏 */}
                <div className="mt-3 flex items-center gap-4">
                  <motion.button
                    type="button"
                    onClick={() => toggleFeedLike(item.id)}
                    aria-label={tx('点赞', 'Like')}
                    animate={item.liked ? { scale: [1, 1.35, 0.92, 1] } : { scale: 1 }}
                    transition={{ duration: 0.34, ease: 'easeOut' }}
                    whileTap={{ scale: 0.85 }}
                    className="flex cursor-pointer items-center gap-1 rounded-full p-1"
                    style={{
                      color: item.liked
                        ? 'var(--muse-danger)'
                        : 'var(--muse-text-secondary)',
                    }}
                  >
                    <Heart
                      className="h-[17px] w-[17px]"
                      fill={item.liked ? 'currentColor' : 'none'}
                      strokeWidth={1.8}
                    />
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => actOnFeedItem(item.id)}
                    className="muse-hover-surface flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-medium"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {item.actionType === 'start' ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.9} />
                        <span>{tx('立即开始', 'Start now')}</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.9} />
                        <span>{tx('讨论', 'Discuss')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}
