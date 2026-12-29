import { useState } from 'react';
import { MessageCirclePlus, MoreHorizontal, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_DRAWER } from '@muse/design-system';

export function SideChatsDrawer() {
  const { tb, tx } = useMuseLocale();
  const open = useMuseStore((s) => s.sideChatsOpen);
  const threads = useMuseStore((s) => s.threads);
  const activeThreadId = useMuseStore((s) => s.activeThreadId);
  const selectThread = useMuseStore((s) => s.selectThread);
  const createSideChat = useMuseStore((s) => s.createSideChat);
  const [filter, setFilter] = useState('');

  const filtered = threads.filter((t) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      t.title.zh.toLowerCase().includes(q) ||
      t.title.en.toLowerCase().includes(q) ||
      t.preview.zh.toLowerCase().includes(q) ||
      t.preview.en.toLowerCase().includes(q)
    );
  });

  const sideChats = filtered.filter((t) => !t.isMain);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 256, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={MUSE_SPRING_DRAWER}
          className="flex h-full shrink-0 flex-col overflow-hidden border-r"
          style={{
            backgroundColor: 'var(--muse-bg-canvas)',
            borderColor: 'var(--muse-border-rail)',
          }}
        >
          <div className="flex w-[256px] flex-1 flex-col p-3">
            {/* 顶部搜索框 */}
            <div className="flex items-center gap-2">
              <div
                className="flex flex-1 items-center gap-2 rounded-full border px-3 py-1.5"
                style={{
                  borderColor: 'var(--muse-accent)',
                  backgroundColor: 'var(--muse-bg-input)',
                }}
              >
                <Search className="h-3.5 w-3.5 shrink-0 opacity-60" />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder={tx('搜索', 'Search')}
                  className="w-full bg-transparent text-[13px] outline-none"
                  style={{ color: 'var(--muse-text-primary)' }}
                />
              </div>
              <button
                type="button"
                aria-label={tx('更多操作', 'More options')}
                onClick={() => createSideChat()}
                className="muse-hover-surface flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>

            {/* 旁聊列表 */}
            <div className="muse-scroll mt-3 flex-1 space-y-1 overflow-y-auto">
              {sideChats.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => selectThread('thread-main')}
                    className="w-full cursor-pointer rounded-xl px-3 py-2 text-left transition-colors"
                    style={{
                      backgroundColor:
                        activeThreadId === 'thread-main'
                          ? 'var(--muse-bg-active)'
                          : 'transparent',
                    }}
                  >
                    <p
                      className="text-[13px] font-medium"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      {tx('主聊天', 'Main chat')}
                    </p>
                    <p
                      className="mt-0.5 truncate text-[11.5px]"
                      style={{ color: 'var(--muse-text-tertiary)' }}
                    >
                      {tb(threads[0].preview)}
                    </p>
                  </button>
                  <div
                    className="my-2 h-px"
                    style={{ backgroundColor: 'var(--muse-border-subtle)' }}
                  />
                  {sideChats.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectThread(t.id)}
                      className="w-full cursor-pointer rounded-xl px-3 py-2 text-left transition-colors"
                      style={{
                        backgroundColor:
                          activeThreadId === t.id ? 'var(--muse-bg-active)' : 'transparent',
                      }}
                    >
                      <p
                        className="truncate text-[13px] font-medium"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(t.title)}
                      </p>
                      <p
                        className="mt-0.5 truncate text-[11.5px]"
                        style={{ color: 'var(--muse-text-tertiary)' }}
                      >
                        {tb(t.preview)}
                      </p>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => createSideChat()}
                    className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] font-medium transition-colors"
                    style={{
                      backgroundColor: 'var(--muse-bg-bubble)',
                      color: 'var(--muse-text-primary)',
                    }}
                  >
                    {tx('新旁聊', 'New side chat')}
                  </button>
                </>
              )}

              {/* 与实测桌面端一致的居中极简空态 */}
              {sideChats.length === 0 && (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center px-4 text-center">
                  <MessageCirclePlus
                    className="h-7 w-7 opacity-65"
                    style={{ color: 'var(--muse-text-secondary)' }}
                    strokeWidth={1.6}
                  />
                  <p
                    className="mt-2.5 text-[13.5px] font-semibold"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {tx('发起旁聊', 'Start a side chat')}
                  </p>
                  <p
                    className="mt-1 text-[12px] leading-relaxed"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {tx(
                      '旁聊是按主题整理对话的可选方式。',
                      'Side chats are an optional way to organize topics.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => createSideChat()}
                    className="mt-4 cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors hover:brightness-[0.96]"
                    style={{
                      backgroundColor: 'var(--muse-bg-bubble)',
                      color: 'var(--muse-text-primary)',
                    }}
                  >
                    {tx('新旁聊', 'New side chat')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
