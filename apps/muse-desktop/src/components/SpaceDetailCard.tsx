import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useMuseLocale, useMuseStore, type MuseSpaceItem } from '@muse/core';
import { MUSE_ASSETS, MusePillButton } from '@muse/design-system';

export function SpaceDetailCard({
  space,
  onBack,
  embedded = false,
}: {
  space: MuseSpaceItem;
  onBack: () => void;
  embedded?: boolean;
}) {
  const { isZh, tb, tx } = useMuseLocale();
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const sendMessage = useMuseStore((s) => s.sendMessage);

  const coverSrc =
    space.coverKey === 'myth'
      ? MUSE_ASSETS.mythFeed
      : space.coverKey === 'connect'
      ? MUSE_ASSETS.connectHero
      : MUSE_ASSETS.shalottCover;

  const handleContinueInChat = () => {
    const title = tb(space.title);
    const prompt = isZh
      ? `继续完善「${title}」这个空间，帮我规划下一步模块和内容`
      : `Continue building the "${title}" Space and suggest next modules`;
    if (embedded) {
      sendMessage(prompt, { isSplit: true });
      return;
    }
    setActiveTab('chat');
    sendMessage(prompt);
  };

  return (
    <div
      className={`muse-scroll h-full overflow-y-auto ${embedded ? 'p-4' : 'px-8 py-6'}`}
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      <div className="mx-auto max-w-[720px]">
        <button
          type="button"
          onClick={onBack}
          className="muse-hover-surface mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{tx('返回所有空间', 'All Spaces')}</span>
        </button>

        <div
          className="overflow-hidden rounded-[22px] border"
          style={{
            backgroundColor: 'var(--muse-bg-card)',
            borderColor: 'var(--muse-border-default)',
          }}
        >
          <div className="relative h-[180px] overflow-hidden bg-[#181512]">
            <img
              src={coverSrc}
              alt={tb(space.title)}
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-5 text-white">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/35 text-[24px] backdrop-blur-sm">
                {space.emoji}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[20px] font-bold leading-tight">
                  {tb(space.title)}
                </h2>
                <p className="mt-0.5 text-[12px] text-white/80">
                  {tb(space.subtitle)} · {tb(space.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5">
            <p
              className="text-[14px] leading-relaxed"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              {tb(space.description)}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <MusePillButton variant="accent" size="sm" onClick={handleContinueInChat}>
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{tx('在聊天中继续', 'Continue in chat')}</span>
              </MusePillButton>
              <MusePillButton variant="subtle" size="sm" onClick={onBack}>
                <span>{tx('返回列表', 'Back to list')}</span>
              </MusePillButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
