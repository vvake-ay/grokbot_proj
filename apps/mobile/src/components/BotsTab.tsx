import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BellOff, ChevronRight, Pin, PinOff, Plus, Search, Volume2, X } from 'lucide-react';
import { useGrokBotStore, useLocale, type Bot } from '@grok-bot/core';
import { BotAvatar, GROK_SPRING_SWIPE } from '@grok-bot/design-system';
import { ExploreBotsSheet } from './ExploreBotsSheet';

export interface BotsTabProps {
  onSelectBot: (botId: string) => void;
  onToast: (text: string) => void;
}

interface SwipeableBotRowProps {
  bot: Bot;
  onSelect: () => void;
  onTogglePin: () => void;
  onToggleMute: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

function SwipeableBotRow({
  bot,
  onSelect,
  onTogglePin,
  onToggleMute,
  isOpen,
  onOpenChange,
}: SwipeableBotRowProps) {
  const { tx, localize } = useLocale();
  const needsApproval = bot.status === 'needs_approval';
  const isWorking = bot.status === 'working';
  const strippedPreview = localize(bot.lastPreview).replace(/^(?:Needs OK|待审批)\s*·\s*/i, '');

  return (
    <div className="relative overflow-hidden rounded-[12px]">
      {/* 背景左滑快捷操作胶囊 */}
      <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin();
            onOpenChange(false);
          }}
          aria-label={
            bot.pinned
              ? tx(`取消置顶 ${bot.name}`, `Unpin ${bot.name}`)
              : tx(`置顶 ${bot.name}`, `Pin ${bot.name}`)
          }
          className="press-scale-btn flex h-[48px] w-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] text-[10px] font-medium"
          style={{
            backgroundColor: 'var(--grok-bot-fill-emphasis)',
            color: 'var(--grok-bot-bubble-user-ink)',
          }}
        >
          {bot.pinned ? <PinOff size={14} /> : <Pin size={14} />}
          <span>{bot.pinned ? tx('取消', 'Unpin') : tx('置顶', 'Pin')}</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
            onOpenChange(false);
          }}
          aria-label={
            bot.muted
              ? tx(`取消静音 ${bot.name}`, `Unmute ${bot.name}`)
              : tx(`静音 ${bot.name}`, `Mute ${bot.name}`)
          }
          className="press-scale-btn flex h-[48px] w-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] text-[10px] font-medium"
          style={{
            backgroundColor: 'var(--mobile-phone-control-bg)',
            color: 'var(--grok-bot-text-primary)',
          }}
        >
          {bot.muted ? <Volume2 size={14} /> : <BellOff size={14} />}
          <span>{bot.muted ? tx('响铃', 'Unmute') : tx('静音', 'Mute')}</span>
        </button>
      </div>

      {/* 可左滑前景行（64px 高） */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -116, right: 0 }}
        dragElastic={0.1}
        animate={{ x: isOpen ? -116 : 0 }}
        transition={GROK_SPRING_SWIPE}
        onDragEnd={(_, info) => {
          if (info.offset.x < -52 || info.velocity.x < -300) {
            onOpenChange(true);
          } else {
            onOpenChange(false);
          }
        }}
        onClick={() => {
          if (isOpen) {
            onOpenChange(false);
            return;
          }
          onSelect();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        className="press-scale-row relative z-10 flex h-[64px] w-full cursor-pointer items-center gap-3 rounded-[12px] px-2.5 text-left"
        style={{
          backgroundColor: 'var(--mobile-phone-bg)',
        }}
      >
        <BotAvatar
          shape={bot.shape}
          color={bot.color}
          size={40}
          working={isWorking}
          needsApproval={needsApproval}
          unread={bot.unreadCount > 0}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className="truncate text-[15px] font-medium leading-[20px] tracking-[-0.01em]"
              style={{ color: 'var(--mobile-phone-text-primary)' }}
            >
              {bot.name}
            </span>
            {bot.muted && (
              <BellOff
                size={12}
                strokeWidth={1.9}
                style={{ color: 'var(--mobile-phone-muted)' }}
                aria-label={tx('已静音', 'Muted')}
              />
            )}
          </div>
          <p
            className="mt-0.5 truncate text-[13px] leading-[17px]"
            style={{ color: 'var(--mobile-phone-muted)' }}
          >
            {needsApproval ? (
              <>
                <span
                  className="font-medium"
                  style={{ color: 'var(--grok-bot-text-warning)' }}
                >
                  {tx('待审批 · ', 'Needs OK · ')}
                </span>
                <span>{strippedPreview}</span>
              </>
            ) : (
              localize(bot.lastPreview)
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end justify-center">
          <span
            className="tabular-nums text-[12px] leading-[14px]"
            style={{ color: 'var(--mobile-phone-muted)' }}
          >
            {localize(bot.lastActivityAt)}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export function BotsTab({ onSelectBot, onToast }: BotsTabProps) {
  const { isZh, toggleLocale, tx, localize } = useLocale();
  const bots = useGrokBotStore((s) => s.bots);
  const sections = useGrokBotStore((s) => s.sections);
  const togglePinBot = useGrokBotStore((s) => s.togglePinBot);
  const toggleMuteBot = useGrokBotStore((s) => s.toggleMuteBot);
  const toggleSectionCollapsed = useGrokBotStore((s) => s.toggleSectionCollapsed);
  const inControl = useGrokBotStore((s) => s.cloudComputer.inControl);

  const [query, setQuery] = useState('');
  const [exploreOpen, setExploreOpen] = useState(false);
  const [swipedBotId, setSwipedBotId] = useState<string | null>(null);

  const workingCount = useMemo(
    () => bots.filter((b) => b.status === 'working').length,
    [bots],
  );

  const filteredBots = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bots;
    return bots.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.role.toLowerCase().includes(q) ||
        localize(b.role).toLowerCase().includes(q) ||
        b.lastPreview.toLowerCase().includes(q) ||
        localize(b.lastPreview).toLowerCase().includes(q),
    );
  }, [bots, query, localize]);

  const pinnedBots = useMemo(
    () => filteredBots.filter((b) => b.pinned),
    [filteredBots],
  );

  const listSections = useMemo(
    () => sections.filter((sec) => sec.id !== 'pinned'),
    [sections],
  );

  return (
    <div className="relative flex h-full w-full min-w-0 flex-col overflow-hidden">
      {/* 顶栏 */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2.5 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <h1
            className="shrink-0 whitespace-nowrap text-[28px] font-[525] leading-[32px] tracking-[-0.015em]"
            style={{ color: 'var(--mobile-phone-text-primary)' }}
          >
            {tx('助手', 'Bots')}
          </h1>
          <span
            className="inline-flex h-[24px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium"
            style={{
              backgroundColor: inControl
                ? 'color-mix(in srgb, var(--grok-bot-text-warning) 14%, transparent)'
                : workingCount > 0
                  ? 'color-mix(in srgb, var(--mobile-phone-dot-active) 14%, transparent)'
                  : 'var(--mobile-phone-control-bg)',
              color: inControl
                ? 'var(--grok-bot-text-warning)'
                : workingCount > 0
                  ? 'var(--mobile-phone-dot-active)'
                  : 'var(--mobile-phone-green)',
            }}
          >
            <span
              className={`h-[6px] w-[6px] shrink-0 rounded-full bg-current ${
                workingCount > 0 || inControl ? 'animate-breathe' : ''
              }`}
            />
            <span className="tabular-nums">
              {inControl
                ? tx('人工接管中', 'In control')
                : workingCount > 0
                  ? tx(`${workingCount} 个运行中`, `${workingCount} working`)
                  : tx('云端在线', 'Cloud online')}
            </span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextEn = isZh;
              toggleLocale();
              onToast(nextEn ? 'Switched to English' : '已切换至简体中文');
            }}
            aria-label={tx('切换至英文', 'Switch to Chinese')}
            title={tx('切换至英文', 'Switch to Chinese')}
            className="ios-glass press-scale-btn flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
            style={{ color: 'var(--mobile-phone-text-primary)' }}
          >
            {isZh ? 'EN' : '中'}
          </button>

          <button
            type="button"
            onClick={() => setExploreOpen(true)}
            aria-label={tx('探索并添加助手', 'Explore and add bot')}
            className="ios-glass press-scale-btn flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full"
            style={{ color: 'var(--mobile-phone-text-primary)' }}
          >
            <Plus size={18} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* 可滚动内容区 */}
      <div className="mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6">
        {/* 搜索胶囊 */}
        <div className="pb-4 pt-1">
          <label
            className="flex h-[36px] w-full items-center gap-2 rounded-full px-3.5"
            style={{
              backgroundColor: 'var(--mobile-phone-control-bg)',
            }}
          >
            <Search
              size={15}
              strokeWidth={1.85}
              className="shrink-0"
              style={{ color: 'var(--mobile-phone-muted)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx('搜索助手', 'Search bots')}
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--mobile-phone-placeholder)]"
              style={{ color: 'var(--mobile-phone-text-primary)' }}
            />
            {query && (
              <button
                type="button"
                aria-label={tx('清除搜索', 'Clear search')}
                onClick={() => setQuery('')}
                className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--mobile-phone-muted)',
                  color: 'var(--mobile-phone-bg)',
                }}
              >
                <X size={11} strokeWidth={2.4} />
              </button>
            )}
          </label>
        </div>

        {/* 3 列 Pinned Bots 宫格 */}
        {pinnedBots.length > 0 && (
          <section className="pb-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2
                className="text-[12px] font-medium tracking-[-0.005em]"
                style={{ color: 'var(--mobile-phone-section-label)' }}
              >
                {tx('已置顶', 'Pinned')}
              </h2>
              <span
                className="tabular-nums text-[11.5px]"
                style={{ color: 'var(--mobile-phone-muted)' }}
              >
                {pinnedBots.length}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-x-1 gap-y-3">
              {pinnedBots.map((bot) => (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => onSelectBot(bot.id)}
                  className="press-scale-row flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] px-2 pb-1.5 pt-2 transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                >
                  <BotAvatar
                    shape={bot.shape}
                    color={bot.color}
                    size={48}
                    working={bot.status === 'working'}
                    needsApproval={bot.status === 'needs_approval'}
                    unread={bot.unreadCount > 0}
                  />
                  <span
                    className="w-full truncate text-center text-[12px] font-medium leading-[15px]"
                    style={{ color: 'var(--mobile-phone-text-primary)' }}
                  >
                    {bot.name}
                  </span>
                </button>
              ))}
            </div>

            <div
              className="mt-4 h-[0.5px] w-full"
              style={{ backgroundColor: 'var(--grok-bot-sidebar-separator)' }}
            />
          </section>
        )}

        {/* 可折叠分组列表 */}
        <div className="space-y-2">
          {listSections.map((section) => {
            const items = filteredBots.filter((b) =>
              section.id === 'workspace'
                ? b.sectionId === 'workspace' || (b.sectionId === 'pinned' && !b.pinned)
                : b.sectionId === section.id,
            );
            if (items.length === 0) return null;

            return (
              <section key={section.id} className="pt-1">
                <button
                  type="button"
                  onClick={() => toggleSectionCollapsed(section.id)}
                  className="mb-1 flex w-full items-center justify-between px-1 py-1 text-left"
                >
                  <span
                    className="flex items-center gap-1 text-[12px] font-medium tracking-[-0.005em]"
                    style={{ color: 'var(--mobile-phone-section-label)' }}
                  >
                    <ChevronRight
                      size={13}
                      strokeWidth={2.2}
                      className="transition-transform duration-200"
                      style={{
                        transform: section.collapsed ? 'rotate(0deg)' : 'rotate(90deg)',
                      }}
                    />
                    <span>{localize(section.title)}</span>
                  </span>
                  <span
                    className="tabular-nums text-[11.5px]"
                    style={{ color: 'var(--mobile-phone-muted)' }}
                  >
                    {items.length}
                  </span>
                </button>

                <div
                  className="mobile-collapse-grid"
                  data-collapsed={section.collapsed ? 'true' : 'false'}
                >
                  <div className="mobile-collapse-grid__inner">
                    <div className="flex flex-col">
                      {items.map((bot, idx) => (
                        <div key={bot.id}>
                          <SwipeableBotRow
                            bot={bot}
                            isOpen={swipedBotId === bot.id}
                            onOpenChange={(open) => setSwipedBotId(open ? bot.id : null)}
                            onSelect={() => onSelectBot(bot.id)}
                            onTogglePin={() => {
                              togglePinBot(bot.id);
                              onToast(
                                bot.pinned
                                  ? tx(`已取消置顶 ${bot.name}`, `Unpinned ${bot.name}`)
                                  : tx(`已置顶 ${bot.name}`, `Pinned ${bot.name}`),
                              );
                            }}
                            onToggleMute={() => {
                              toggleMuteBot(bot.id);
                              onToast(
                                bot.muted
                                  ? tx(`已取消静音 ${bot.name}`, `Unmuted ${bot.name}`)
                                  : tx(`已静音 ${bot.name}`, `Muted ${bot.name}`),
                              );
                            }}
                          />
                          {idx < items.length - 1 && (
                            <div
                              className="ml-[62px] mr-2 h-[0.5px]"
                              style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}

          {filteredBots.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <p
                className="text-[13.5px]"
                style={{ color: 'var(--mobile-phone-muted)' }}
              >
                {tx(`没有匹配“${query}”的助手`, `No bots match “${query}”`)}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="press-scale-btn rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
                style={{
                  backgroundColor: 'var(--mobile-phone-control-bg)',
                  color: 'var(--grok-bot-text-primary)',
                }}
              >
                {tx('重置搜索', 'Reset search')}
              </button>
            </div>
          )}
        </div>

        <p
          className="pt-5 text-center text-[11.5px]"
          style={{ color: 'var(--mobile-phone-muted)' }}
        >
          {tx('左滑条目可置顶或静音 · 已与桌面端同步', 'Swipe a row left to pin or mute · Synced with desktop')}
        </p>
      </div>

      <ExploreBotsSheet
        open={exploreOpen}
        onClose={() => setExploreOpen(false)}
        onInstalled={(botId, botName) => {
          onToast(tx(`已添加 ${botName}`, `Added ${botName}`));
          onSelectBot(botId);
        }}
      />
    </div>
  );
}
