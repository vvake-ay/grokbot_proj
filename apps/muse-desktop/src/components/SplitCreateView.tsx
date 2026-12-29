import { ChevronDown, Plus, SlidersHorizontal } from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_ASSETS } from '@muse/design-system';
import { ChatView } from './ChatView';
import { ClassicalPromptSpace } from './ClassicalPromptSpace';
import { SpaceDetailCard } from './SpaceDetailCard';

export function SplitCreateView() {
  const { tb, tx } = useMuseLocale();
  const spaces = useMuseStore((s) => s.spaces);
  const activeSpaceId = useMuseStore((s) => s.activeSpaceId);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const createSpace = useMuseStore((s) => s.createSpace);
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const activeSpace = activeSpaceId
    ? spaces.find((sp) => sp.id === activeSpaceId) ?? null
    : null;

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden">
      {/* 左半屏：预填提示词实时聊天 */}
      <div
        className="flex h-full w-[42%] min-w-[320px] flex-col border-r"
        style={{ borderColor: 'var(--muse-border-rail)' }}
      >
        <ChatView compact isSplit hideSideToggle />
      </div>

      {/* 右半屏：空间画布实时预览（呼应实测截图 Tab 8） */}
      <div
        className="flex h-full min-w-0 flex-1 flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
      >
        <header className="flex items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[24px] font-bold tracking-[-0.02em]"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            <span>{tx('空间', 'Spaces')}</span>
            <ChevronDown className="h-4 w-4 opacity-60" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className="cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
              style={{
                backgroundColor: 'var(--muse-bg-bubble)',
                color: 'var(--muse-text-primary)',
              }}
            >
              {tx('选择', 'Select')}
            </button>
            <button
              type="button"
              aria-label={tx('筛选', 'Filter')}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--muse-bg-bubble)',
                color: 'var(--muse-text-primary)',
              }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={tx('新建空间', 'New space')}
              onClick={() =>
                createSpace(tx('新协作空间', 'New Workspace'))
              }
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--muse-accent)',
                color: 'var(--muse-accent-on)',
              }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-hidden">
          {activeSpaceId === 'space-classical-prompts' ? (
            <ClassicalPromptSpace
              embedded
              onBack={() => setActiveSpaceId(null)}
            />
          ) : activeSpace ? (
            <SpaceDetailCard
              embedded
              space={activeSpace}
              onBack={() => setActiveSpaceId(null)}
            />
          ) : (
            <div className="muse-scroll h-full overflow-y-auto px-6 pb-8">
              <p
                className="mb-3 text-[13.5px] font-semibold"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {tx('所有空间', 'All spaces')}
              </p>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {spaces.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setActiveSpaceId(sp.id)}
                    className="cursor-pointer overflow-hidden rounded-[20px] border text-left transition-all hover:shadow-md"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                    }}
                  >
                    <div className="relative h-[156px] overflow-hidden bg-[#181512]">
                      <img
                        src={
                          sp.coverKey === 'myth'
                            ? MUSE_ASSETS.mythFeed
                            : MUSE_ASSETS.shalottCover
                        }
                        alt={tb(sp.title)}
                        className="h-full w-full object-cover opacity-75"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 flex flex-col justify-end text-white">
                        <p className="text-[15px] font-bold">{tb(sp.title)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3.5">
                      <span className="text-[22px]">{sp.emoji}</span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                          {tb(sp.title)}
                        </p>
                        <p className="truncate text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                          {tb(sp.subtitle)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
