import { useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Newspaper,
  Search,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP } from '@muse/design-system';

export function SpotlightSearchModal() {
  const { isZh, tb, tx } = useMuseLocale();
  const open = useMuseStore((s) => s.searchOpen);
  const query = useMuseStore((s) => s.searchQuery);
  const threads = useMuseStore((s) => s.threads);
  const spaces = useMuseStore((s) => s.spaces);
  const feedItems = useMuseStore((s) => s.feedItems);
  const ideas = useMuseStore((s) => s.ideas);

  const setSearchOpen = useMuseStore((s) => s.setSearchOpen);
  const setSearchQuery = useMuseStore((s) => s.setSearchQuery);
  const selectThread = useMuseStore((s) => s.selectThread);
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const startIdea = useMuseStore((s) => s.startIdea);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(timer);
  }, [open]);

  const formatThreadTime = (raw: string) => {
    if (isZh) return raw;
    if (raw === '刚刚') return 'Just now';
    const minMatch = raw.match(/^(\d+)分钟前$/);
    if (minMatch) return `${minMatch[1]}m ago`;
    const hourMatch = raw.match(/^(\d+)小时前$/);
    if (hourMatch) return `${hourMatch[1]}h ago`;
    const dayMatch = raw.match(/^(\d+)天前$/);
    if (dayMatch) return `${dayMatch[1]}d ago`;
    return raw;
  };

  const q = query.trim().toLowerCase();

  const matchedThreads = threads.filter(
    (t) =>
      !q ||
      t.title.zh.toLowerCase().includes(q) ||
      t.title.en.toLowerCase().includes(q) ||
      t.preview.zh.toLowerCase().includes(q) ||
      t.preview.en.toLowerCase().includes(q)
  );
  const matchedSpaces = q
    ? spaces.filter(
        (sp) =>
          sp.title.zh.toLowerCase().includes(q) ||
          sp.title.en.toLowerCase().includes(q)
      )
    : [];
  const matchedFeed = q
    ? feedItems.filter(
        (f) =>
          f.title.zh.toLowerCase().includes(q) ||
          f.title.en.toLowerCase().includes(q)
      )
    : [];
  const matchedIdeas = q
    ? ideas.filter(
        (i) =>
          i.title.zh.toLowerCase().includes(q) ||
          i.title.en.toLowerCase().includes(q)
      )
    : [];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-start justify-center pt-[16vh]"
          style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={MUSE_SPRING_POP}
            onClick={(e) => e.stopPropagation()}
            className="muse-glass-sheet w-full max-w-[540px] overflow-hidden rounded-[22px]"
          >
            <div
              className="flex items-center gap-3 border-b px-5 py-4"
              style={{ borderColor: 'var(--muse-border-subtle)' }}
            >
              <Search className="h-[18px] w-[18px] opacity-50" strokeWidth={1.9} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tx('搜索', 'Search')}
                className="flex-1 bg-transparent text-[15px] outline-none"
                style={{ color: 'var(--muse-text-primary)' }}
              />
            </div>

            <div className="muse-scroll max-h-[340px] overflow-y-auto p-3">
              <p
                className="px-2.5 pb-1.5 pt-1 text-[11.5px] font-medium"
                style={{ color: 'var(--muse-text-tertiary)' }}
              >
                {q ? tx('搜索结果', 'Results') : tx('最近访问', 'Recent')}
              </p>

              <div className="space-y-0.5">
                {matchedThreads.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      selectThread(t.id);
                      setSearchOpen(false);
                    }}
                    className="muse-hover-surface flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                    >
                      <MessageCircle className="h-4 w-4 opacity-75" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-[13.5px] font-medium"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(t.title)}
                      </p>
                      <p
                        className="truncate text-[12px]"
                        style={{ color: 'var(--muse-text-tertiary)' }}
                      >
                        {tb(t.preview)} · {formatThreadTime(t.updatedAt)}
                      </p>
                    </div>
                  </button>
                ))}

                {matchedSpaces.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setActiveSpaceId(sp.id);
                      setActiveTab('library');
                      setSearchOpen(false);
                    }}
                    className="muse-hover-surface flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                    >
                      <LayoutGrid className="h-4 w-4 opacity-75" />
                    </span>
                    <span className="truncate text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                      {tb(sp.title)}
                    </span>
                  </button>
                ))}

                {matchedFeed.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setActiveTab('feed');
                      setSearchOpen(false);
                    }}
                    className="muse-hover-surface flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                    >
                      <Newspaper className="h-4 w-4 opacity-75" />
                    </span>
                    <span className="truncate text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                      {tb(f.title)}
                    </span>
                  </button>
                ))}

                {matchedIdeas.map((idea) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => {
                      startIdea(idea.id);
                      setSearchOpen(false);
                    }}
                    className="muse-hover-surface flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                    >
                      <Lightbulb className="h-4 w-4 opacity-75" />
                    </span>
                    <span className="truncate text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                      {tb(idea.title)}
                    </span>
                  </button>
                ))}

                {q &&
                  matchedThreads.length === 0 &&
                  matchedSpaces.length === 0 &&
                  matchedFeed.length === 0 &&
                  matchedIdeas.length === 0 && (
                    <p
                      className="px-3 py-6 text-center text-[13px]"
                      style={{ color: 'var(--muse-text-tertiary)' }}
                    >
                      {tx('未找到匹配内容', 'No matching results')}
                    </p>
                  )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
