import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Search, X } from 'lucide-react';
import { useGrokBotStore, useLocale } from '@grok-bot/core';
import { BotAvatar, GROK_SPRING_SHEET } from '@grok-bot/design-system';

export interface ExploreBotsSheetProps {
  open: boolean;
  onClose: () => void;
  onInstalled: (botId: string, botName: string) => void;
}

export function ExploreBotsSheet({
  open,
  onClose,
  onInstalled,
}: ExploreBotsSheetProps) {
  const { tx, localize } = useLocale();
  const templates = useGrokBotStore((s) => s.exploreTemplates);
  const bots = useGrokBotStore((s) => s.bots);
  const installExploreBot = useGrokBotStore((s) => s.installExploreBot);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | 'Featured' | 'From Grok Bot Team'>('All');

  const installedNames = useMemo(
    () => new Set(bots.map((b) => b.name.toLowerCase())),
    [bots],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (filter !== 'All' && tpl.category !== filter) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.creator.toLowerCase().includes(q) ||
        tpl.tagline.toLowerCase().includes(q) ||
        localize(tpl.tagline).toLowerCase().includes(q)
      );
    });
  }, [templates, query, filter, localize]);

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
          />

          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={tx('探索精选模板助手', 'Explore Ready-made Bots')}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={GROK_SPRING_SHEET}
            className="relative z-10 flex max-h-[88%] w-full flex-col rounded-t-[28px] shadow-2xl"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              borderTop: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            {/* 把手 */}
            <div className="flex justify-center pb-1 pt-2.5">
              <div
                className="h-[5px] w-[36px] rounded-full"
                style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
              />
            </div>

            {/* 标题栏 */}
            <div className="flex items-start justify-between px-4 pb-3 pt-1">
              <div className="min-w-0">
                <h2
                  className="text-[20px] font-semibold tracking-[-0.015em]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                >
                  {tx('精选模板助手', 'Ready-made Bots')}
                </h2>
                <p
                  className="mt-0.5 text-[12.5px] leading-[17px]"
                  style={{ color: 'var(--grok-bot-text-secondary)' }}
                >
                  {tx('精选模板已与桌面端同步。', 'Handpicked templates synced with desktop.')}
                </p>
              </div>
              <button
                type="button"
                aria-label={tx('关闭探索', 'Close explore')}
                onClick={onClose}
                className="press-scale-btn flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--mobile-phone-control-bg)',
                  color: 'var(--mobile-phone-control-text)',
                }}
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>

            {/* 搜索框（复刻 mobile_explore_bots.png 圆角胶囊） */}
            <div className="px-4 pb-2.5">
              <label
                className="flex h-[38px] items-center gap-2 rounded-full px-3.5"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-tertiary)',
                  color: 'var(--grok-bot-text-secondary)',
                }}
              >
                <Search size={15} strokeWidth={1.85} className="shrink-0 opacity-65" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tx('按创作者或助手名称搜索', 'Search by creator or bot name')}
                  className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--mobile-phone-placeholder)]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                />
              </label>
            </div>

            {/* 分类筛选胶囊 */}
            <div className="mobile-no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
              {(['All', 'Featured', 'From Grok Bot Team'] as const).map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className="press-scale-btn shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium"
                    style={{
                      backgroundColor: active
                        ? 'var(--grok-bot-fill-emphasis)'
                        : 'var(--mobile-phone-control-bg)',
                      color: active
                        ? 'var(--grok-bot-bubble-user-ink)'
                        : 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    {item === 'All' ? tx('全部', 'All') : localize(item)}
                  </button>
                );
              })}
            </div>

            {/* 双列模板网格 */}
            <div className="mobile-no-scrollbar grid min-h-0 flex-1 grid-cols-2 gap-3 overflow-y-auto px-4 pb-8 pt-1">
              {filtered.map((tpl) => {
                const added = installedNames.has(tpl.name.toLowerCase());
                return (
                  <div
                    key={tpl.id}
                    className="flex flex-col items-center rounded-[20px] p-3.5 text-center"
                    style={{
                      backgroundColor: 'var(--mobile-phone-bg)',
                      border: '0.5px solid var(--grok-bot-border-default)',
                    }}
                  >
                    <div className="relative mb-2.5 flex h-[64px] w-[64px] items-center justify-center">
                      <BotAvatar shape={tpl.shape} color={tpl.color} size={56} />
                      <span
                        className="absolute -bottom-0.5 -right-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full text-[9px] font-semibold text-white"
                        style={{
                          backgroundColor: '#1C1C1C',
                          boxShadow: '0 0 0 2px var(--mobile-phone-bg)',
                        }}
                      >
                        {tpl.creatorInitials}
                      </span>
                    </div>

                    <div
                      className="w-full truncate text-[14px] font-semibold leading-[18px]"
                      style={{ color: tpl.color }}
                    >
                      {tpl.name}
                    </div>
                    <div
                      className="mt-0.5 w-full truncate text-[11.5px]"
                      style={{ color: 'var(--mobile-phone-muted)' }}
                    >
                      {tx(`由 ${tpl.creator} 创建`, `by ${tpl.creator}`)}
                    </div>
                    <p
                      className="mt-1.5 line-clamp-2 min-h-[30px] text-[11.5px] leading-[15px]"
                      style={{ color: 'var(--grok-bot-text-secondary)' }}
                    >
                      {localize(tpl.tagline)}
                    </p>

                    <button
                      type="button"
                      disabled={added}
                      onClick={() => {
                        const created = installExploreBot(tpl.id, { selectOnMobile: true });
                        if (created) {
                          onInstalled(created.id, created.name);
                          onClose();
                        }
                      }}
                      className="press-scale-btn mt-3 inline-flex h-[30px] w-full items-center justify-center gap-1 rounded-full text-[12px] font-medium disabled:opacity-55"
                      style={{
                        backgroundColor: added
                          ? 'var(--mobile-phone-control-bg)'
                          : 'var(--grok-bot-fill-emphasis)',
                        color: added
                          ? 'var(--grok-bot-text-secondary)'
                          : 'var(--grok-bot-bubble-user-ink)',
                      }}
                    >
                      {added ? (
                        <>
                          <Check size={13} strokeWidth={2.3} />
                          <span>{tx('已添加', 'Added')}</span>
                        </>
                      ) : (
                        <>
                          <Plus size={13} strokeWidth={2.3} />
                          <span>{tx('添加', 'Add')}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}

              {filtered.length === 0 && (
                <div
                  className="col-span-2 py-10 text-center text-[13px]"
                  style={{ color: 'var(--mobile-phone-muted)' }}
                >
                  {tx('暂无匹配模板', 'No matching templates')}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
