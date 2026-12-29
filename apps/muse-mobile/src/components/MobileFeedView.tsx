import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  GitFork,
  Heart,
  MessageSquare,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';
import { MobileTopHeader } from './MobileTopHeader';

export interface MobileFeedViewProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
}

const FEED_IMAGE_MAP = {
  myth: MUSE_ASSETS.mythFeed,
  shalott: MUSE_ASSETS.shalottCover,
} as const;

export function MobileFeedView({ onOpenDrawer, onOpenStatus }: MobileFeedViewProps) {
  const { tx, tb } = useMuseLocale();
  const feedItems = useMuseStore((s) => s.feedItems);
  const feedFilter = useMuseStore((s) => s.feedFilter);
  const isThinking = useMuseStore((s) => s.isThinking);
  const setFeedFilter = useMuseStore((s) => s.setFeedFilter);
  const toggleFeedLike = useMuseStore((s) => s.toggleFeedLike);
  const actOnFeedItem = useMuseStore((s) => s.actOnFeedItem);

  const [burstId, setBurstId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (feedFilter === 'all') return feedItems;
    return feedItems.filter((item) => item.category === feedFilter);
  }, [feedItems, feedFilter]);

  const filters: Array<{ id: 'all' | 'art' | 'tools'; label: string }> = [
    { id: 'all', label: tx('全部', 'All') },
    { id: 'art', label: tx('艺术', 'Art') },
    { id: 'tools', label: tx('工具', 'Tools') },
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MobileTopHeader
        onOpenDrawer={onOpenDrawer}
        onOpenStatus={onOpenStatus}
        avatarStatus={isThinking ? 'thinking' : 'idle'}
      />

      <div className="muse-no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-[86px]">
        <div className="flex items-center justify-between gap-2">
          <h1
            className="text-[24px] font-bold tracking-[-0.03em]"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tx('动态', 'Feed')}
          </h1>
          <div className="flex items-center gap-1.5">
            {filters.map((f) => {
              const active = feedFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFeedFilter(f.id)}
                  className="cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-transform active:scale-95"
                  style={{
                    backgroundColor: active ? 'var(--muse-text-primary)' : 'var(--muse-bg-panel)',
                    color: active ? 'var(--muse-text-inverse)' : 'var(--muse-text-secondary)',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex h-48 items-center justify-center">
            <p className="text-[13px]" style={{ color: 'var(--muse-text-tertiary)' }}>
              {tx('暂无该分类动态', 'No items in this filter')}
            </p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...MUSE_SPRING_POP, delay: idx * 0.04 }}
              className="muse-mobile-card overflow-hidden rounded-[22px] p-3.5"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-[18px]"
                  style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                >
                  {item.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h2
                    className="text-[14.5px] font-semibold leading-[1.35] tracking-[-0.01em]"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {tb(item.title)}
                  </h2>
                  <span
                    className="mt-0.5 block text-[11px]"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    {tb(item.timeAgo)}
                  </span>
                </div>
              </div>

              <p
                className="mt-2.5 text-[13px] leading-[1.5]"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                {item.bodyPrefix && <span>{tb(item.bodyPrefix)}</span>}
                {item.linkLabel && item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mx-0.5 inline-flex items-center gap-0.5 font-medium underline decoration-dotted underline-offset-2"
                    style={{ color: 'var(--muse-accent-text)' }}
                  >
                    {tb(item.linkLabel)}
                    <ExternalLink size={11} />
                  </a>
                )}
                {item.bodySuffix && <span>{tb(item.bodySuffix)}</span>}
              </p>

              {item.mediaKind === 'image' && item.imageKey && (
                <div className="mt-3 overflow-hidden rounded-[16px]">
                  <img
                    src={FEED_IMAGE_MAP[item.imageKey]}
                    alt={tb(item.title)}
                    className="h-[188px] w-full object-cover"
                  />
                </div>
              )}

              {item.mediaKind === 'repo' && item.repo && (
                <div
                  className="mt-3 rounded-[16px] p-3"
                  style={{
                    backgroundColor: 'var(--muse-bg-panel)',
                    border: '1px solid var(--muse-border-subtle)',
                  }}
                >
                  <p
                    className="truncate font-mono text-[12.5px] font-semibold"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {item.repo.name}
                  </p>
                  <p
                    className="mt-1 line-clamp-2 text-[11.5px] leading-[1.4]"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {item.repo.description}
                  </p>
                  <div
                    className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-medium tabular-nums"
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Star size={12} />
                      {item.repo.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork size={12} />
                      {item.repo.forks}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} />
                      {item.repo.contributors}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <AlertCircle size={12} />
                      {item.repo.issues}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between">
                <motion.button
                  type="button"
                  animate={
                    burstId === item.id ? { scale: [1, 1.32, 0.92, 1] } : { scale: 1 }
                  }
                  transition={{ duration: 0.36 }}
                  onClick={() => {
                    if (!item.liked) {
                      setBurstId(item.id);
                      window.setTimeout(() => setBurstId(null), 380);
                    }
                    toggleFeedLike(item.id);
                  }}
                  aria-label={item.liked ? tx('取消点赞', 'Unlike') : tx('点赞', 'Like')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium"
                  style={{
                    backgroundColor: item.liked ? 'var(--muse-danger-soft)' : 'var(--muse-bg-panel)',
                    color: item.liked ? 'var(--muse-danger)' : 'var(--muse-text-secondary)',
                  }}
                >
                  <Heart size={14} fill={item.liked ? 'currentColor' : 'none'} />
                  {item.liked ? tx('已喜欢', 'Liked') : tx('喜欢', 'Like')}
                </motion.button>

                <MusePillButton
                  variant={item.actionType === 'start' ? 'accent' : 'subtle'}
                  size="sm"
                  onClick={() => actOnFeedItem(item.id)}
                >
                  {item.actionType === 'start' ? (
                    <>
                      <Sparkles size={13} />
                      {tx('立即开始', 'Start')}
                    </>
                  ) : (
                    <>
                      <MessageSquare size={13} />
                      {tx('讨论', 'Discuss')}
                    </>
                  )}
                </MusePillButton>
              </div>
            </motion.article>
          ))
        )}
      </div>
    </div>
  );
}
