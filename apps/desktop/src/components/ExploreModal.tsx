import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { BotAvatar, GROK_EASE_OUT, PillButton } from '@grok-bot/design-system';
import { useLocale, type Bot, type ExploreBotTemplate } from '@grok-bot/core';

export interface ExploreModalProps {
  open: boolean;
  templates: ExploreBotTemplate[];
  installedBots: Bot[];
  onClose: () => void;
  onInstall: (templateId: string) => void;
}

export function ExploreModal({
  open,
  templates,
  installedBots,
  onClose,
  onInstall,
}: ExploreModalProps) {
  const { tx, localize } = useLocale();
  const [query, setQuery] = useState('');

  const installedNames = useMemo(
    () => new Set(installedBots.map((b) => b.name.toLowerCase())),
    [installedBots]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.creator.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        localize(t.tagline).toLowerCase().includes(q)
    );
  }, [templates, query]);

  const featured = filtered.filter((t) => t.featured);
  const teamBots = filtered.filter((t) => !t.featured);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(4px)' }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: GROK_EASE_OUT }}
            className="relative z-10 w-full max-w-[880px] max-h-[82vh] flex flex-col rounded-3xl overflow-hidden grok-window-float"
            style={{
              backgroundColor: 'var(--grok-bot-bg-editor)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            {/* 头部 */}
            <div className="flex items-start justify-between gap-4 px-7 pt-6 pb-4 shrink-0">
              <div>
                <h2 className="text-[22px] font-semibold tracking-tight" style={{ color: 'var(--grok-bot-text-primary)' }}>
                  {tx('现成 Bot 模板', 'Ready-made Bots')}
                </h2>
                <p className="text-[13px] mt-0.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                  {tx(
                    '精选公开的 Grok Bot 模板，一键添加到桌面并立即开始协作。',
                    'Public, handpicked Grok Bot templates. Add one to your desktop and give it work.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0"
                style={{ color: 'var(--grok-bot-text-secondary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                aria-label={tx('关闭市场', 'Close Explore')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 搜索胶囊 */}
            <div className="px-7 pb-5 shrink-0">
              <div
                className="flex items-center gap-2.5 rounded-full px-4 h-10"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-card)',
                  border: '0.5px solid var(--grok-bot-border-default)',
                }}
              >
                <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--grok-bot-text-tertiary)' }} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tx('按创作者或 Bot 名称搜索', 'Search by creator or bot name')}
                  className="flex-1 bg-transparent outline-none text-[13.5px] placeholder:text-[color:var(--grok-bot-text-tertiary)]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                />
              </div>
            </div>

            {/* 滚动主体 */}
            <div className="flex-1 overflow-y-auto grok-scrollbar px-7 pb-7">
              {filtered.length === 0 ? (
                <div className="py-16 text-center text-[13px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                  {tx(`未找到与“${query}”匹配的 Bot。`, `No bots match “${query}”.`)}
                </div>
              ) : (
                <>
                  {/* 4 列 Featured 推荐创作者矩阵 */}
                  {featured.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-[13.5px] font-semibold mb-4" style={{ color: 'var(--grok-bot-text-primary)' }}>
                        {tx('精选推荐', 'Featured')}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                        {featured.map((tpl) => {
                          const isAdded = installedNames.has(tpl.name.toLowerCase());
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => onInstall(tpl.id)}
                              className="group flex flex-col items-center text-center rounded-2xl py-4 px-2 transition-colors cursor-pointer"
                              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-card)')}
                              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            >
                              <div className="relative mb-3">
                                <BotAvatar shape={tpl.shape} color={tpl.color} size={68} />
                                {/* 右下角创作者圆形徽标 */}
                                <span
                                  className="absolute -bottom-0.5 -right-1.5 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold tracking-tight"
                                  style={{
                                    backgroundColor: 'var(--grok-bot-bg-elevated)',
                                    color: 'var(--grok-bot-text-primary)',
                                    border: '1px solid var(--grok-bot-border-default)',
                                    boxShadow: '0 0 0 2px var(--grok-bot-bg-editor), 0 2px 6px rgba(0,0,0,0.16)',
                                  }}
                                >
                                  {tpl.creatorInitials}
                                </span>
                              </div>
                              <div
                                className="text-[13.5px] font-semibold leading-tight"
                                style={{ color: tpl.color }}
                              >
                                {tpl.name}
                              </div>
                              <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                                {tx(`由 ${tpl.creator} 创建`, `by ${tpl.creator}`)}
                              </div>
                              <div
                                className="mt-2.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full transition-colors"
                                style={{
                                  backgroundColor: isAdded
                                    ? 'var(--grok-bot-rich-success-soft)'
                                    : 'var(--grok-bot-bg-tertiary)',
                                  color: isAdded
                                    ? 'var(--grok-bot-text-success)'
                                    : 'var(--grok-bot-text-secondary)',
                                }}
                              >
                                {isAdded ? tx('已添加', 'Added') : tx('添加', 'Add')}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 双列 From Grok Bot Team 列表 */}
                  {teamBots.length > 0 && (
                    <div>
                      <h3 className="text-[13.5px] font-semibold mb-3" style={{ color: 'var(--grok-bot-text-primary)' }}>
                        {tx('来自 Grok Bot 团队', 'From Grok Bot Team')}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {teamBots.map((tpl) => {
                          const isAdded = installedNames.has(tpl.name.toLowerCase());
                          return (
                            <div
                              key={tpl.id}
                              className="flex items-center gap-3 rounded-2xl p-3 transition-colors"
                              style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                            >
                              <BotAvatar shape={tpl.shape} color={tpl.color} size={40} />
                              <div className="min-w-0 flex-1">
                                <div className="text-[13px] font-semibold truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                                  {tpl.name}
                                </div>
                                <p className="text-[12px] truncate mt-0.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                                  {localize(tpl.tagline)}
                                </p>
                              </div>
                              <PillButton
                                size="xs"
                                variant={isAdded ? 'ghost' : 'secondary'}
                                icon={isAdded ? <Check className="w-3 h-3" style={{ color: 'var(--grok-bot-text-success)' }} /> : undefined}
                                onClick={() => onInstall(tpl.id)}
                              >
                                {isAdded ? tx('已添加', 'Added') : tx('添加', 'Add')}
                              </PillButton>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
