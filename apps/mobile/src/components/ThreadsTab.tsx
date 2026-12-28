import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useGrokBotStore, useLocale, type Bot } from '@grok-bot/core';
import { BotAvatar, StatusBadge, StatusSpinner } from '@grok-bot/design-system';

export interface ThreadsTabProps {
  onSelectBot: (botId: string) => void;
  onToast: (text: string) => void;
}

type ThreadFilter = 'All' | 'Needs Approval' | 'Running' | 'Unread' | 'Group';

const FILTERS: ThreadFilter[] = ['All', 'Needs Approval', 'Running', 'Unread', 'Group'];

function ThreadAvatarStack({ bot, botsById }: { bot: Bot; botsById: Map<string, Bot> }) {
  const second = bot.collaboratorIds?.[0] ? botsById.get(bot.collaboratorIds[0]) : undefined;
  if (!bot.isGroup || !second) {
    return (
      <BotAvatar
        shape={bot.shape}
        color={bot.color}
        size={38}
        working={bot.status === 'working'}
        needsApproval={bot.status === 'needs_approval'}
        unread={bot.unreadCount > 0}
      />
    );
  }

  return (
    <div className="relative flex h-[40px] w-[48px] shrink-0 items-center">
      <div className="relative z-10">
        <BotAvatar shape={bot.shape} color={bot.color} size={30} />
      </div>
      <div
        className="absolute right-0 top-[6px] rounded-full"
        style={{
          boxShadow: '0 0 0 2px var(--grok-bot-rich-surface)',
        }}
      >
        <BotAvatar shape={second.shape} color={second.color} size={26} />
      </div>
    </div>
  );
}

export function ThreadsTab({ onSelectBot, onToast }: ThreadsTabProps) {
  const { tx, localize } = useLocale();
  const bots = useGrokBotStore((s) => s.bots);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const lastSyncedAt = useGrokBotStore((s) => s.lastSyncedAt);

  const [filter, setFilter] = useState<ThreadFilter>('All');
  const [refreshing, setRefreshing] = useState(false);

  const botsById = useMemo(() => new Map(bots.map((b) => [b.id, b])), [bots]);

  const threads = useMemo(() => {
    return bots
      .filter((bot) => {
        if (filter === 'Needs Approval') return bot.status === 'needs_approval';
        if (filter === 'Running') return bot.status === 'working';
        if (filter === 'Unread') return bot.unreadCount > 0;
        if (filter === 'Group') return Boolean(bot.isGroup || (bot.collaboratorIds?.length ?? 0) > 0);
        return true;
      })
      .map((bot) => {
        const msgs = messagesByBot[bot.id] ?? [];
        const latest = msgs[msgs.length - 1];
        const preview =
          latest?.approval?.title ??
          latest?.text ??
          bot.lastPreview;
        return {
          bot,
          messageCount: msgs.length,
          latestTime: latest?.timestamp ?? bot.lastActivityAt,
          preview,
        };
      });
  }, [bots, messagesByBot, filter]);

  const filterLabel = (f: ThreadFilter) => {
    switch (f) {
      case 'All':
        return tx('全部', 'All');
      case 'Needs Approval':
        return tx('待审批', 'Needs Approval');
      case 'Running':
        return tx('运行中', 'Running');
      case 'Unread':
        return tx('未读', 'Unread');
      case 'Group':
        return tx('群组', 'Group');
    }
  };

  const handleRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onToast(tx('会话已跨设备同步', 'Threads synced across devices'));
    }, 520);
  };

  return (
    <div className="flex h-full w-full min-w-0 flex-col overflow-hidden">
      {/* 顶栏 */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2.5 pt-2">
        <div className="min-w-0">
          <h1
            className="text-[28px] font-[525] leading-[32px] tracking-[-0.015em]"
            style={{ color: 'var(--mobile-phone-text-primary)' }}
          >
            {tx('会话', 'Threads')}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label={tx('同步会话', 'Sync threads')}
          className="ios-glass press-scale-btn flex h-[34px] items-center gap-1.5 rounded-full px-3 text-[12px] font-medium"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          <RefreshCw
            size={13}
            strokeWidth={2}
            className={refreshing ? 'animate-bot-spin' : undefined}
          />
          <span className="tabular-nums">{refreshing ? tx('同步中', 'Syncing') : localize(lastSyncedAt)}</span>
        </button>
      </header>

      {/* 横向滚动筛选胶囊（右侧淡出防裁切生硬） */}
      <div className="relative shrink-0 pb-3 pt-0.5">
        <div className="mobile-no-scrollbar flex gap-1.5 overflow-x-auto pl-4 pr-8">
          {FILTERS.map((item) => {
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
                    : 'var(--mobile-phone-text-soft)',
                }}
              >
                {filterLabel(item)}
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8"
          style={{
            background:
              'linear-gradient(to left, var(--mobile-phone-bg) 18%, transparent 100%)',
          }}
        />
      </div>

      {/* 会话列表 */}
      <div className="mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6">
        <div className="flex flex-col gap-2.5">
          {threads.map(({ bot, latestTime, preview, messageCount }) => (
            <button
              key={bot.id}
              type="button"
              onClick={() => onSelectBot(bot.id)}
              className="mobile-card-surface press-scale-card flex w-full min-w-0 flex-col gap-2.5 rounded-[16px] p-3.5 text-left"
            >
              <div className="flex w-full min-w-0 items-center gap-3">
                <ThreadAvatarStack bot={bot} botsById={botsById} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="truncate text-[15px] font-medium leading-[20px] tracking-[-0.01em]"
                      style={{ color: 'var(--mobile-phone-text-primary)' }}
                    >
                      {bot.name}
                    </span>
                    <span
                      className="tabular-nums shrink-0 text-[12px]"
                      style={{ color: 'var(--mobile-phone-muted)' }}
                    >
                      {localize(latestTime)}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 line-clamp-2 text-[13px] leading-[18px]"
                    style={{ color: 'var(--grok-bot-text-secondary)' }}
                  >
                    {localize(preview)}
                  </p>
                </div>
              </div>

              <div className="flex w-full min-w-0 items-center justify-between gap-2 pt-0.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  {bot.status === 'working' && (
                    <StatusBadge
                      variant="working"
                      icon={<StatusSpinner size={11} strokeWidth={1.8} />}
                    >
                      {tx('运行中', 'Running')}
                    </StatusBadge>
                  )}
                  {bot.status === 'needs_approval' && (
                    <StatusBadge variant="control">{tx('待你确认', 'Needs your OK')}</StatusBadge>
                  )}
                  {bot.status === 'completed' && (
                    <StatusBadge variant="success">{tx('已完成', 'Completed')}</StatusBadge>
                  )}
                  {bot.status === 'idle' && (
                    <StatusBadge variant="neutral" dot={false}>
                      {tx('已同步', 'Synced')}
                    </StatusBadge>
                  )}
                  <span
                    className="truncate text-[11.5px]"
                    style={{ color: 'var(--mobile-phone-muted)' }}
                  >
                    {localize(bot.originTag ?? 'Synced · macOS')}
                  </span>
                </div>

                <span
                  className="tabular-nums shrink-0 text-[11.5px]"
                  style={{ color: 'var(--mobile-phone-muted)' }}
                >
                  {tx(`${messageCount} 条消息`, `${messageCount} msgs`)}
                </span>
              </div>
            </button>
          ))}

          {threads.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <p className="text-[13.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                {tx(`“${filterLabel(filter)}”下暂无会话`, `No threads in “${filterLabel(filter)}”`)}
              </p>
              <button
                type="button"
                onClick={() => setFilter('All')}
                className="press-scale-btn rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
                style={{
                  backgroundColor: 'var(--mobile-phone-control-bg)',
                  color: 'var(--grok-bot-text-primary)',
                }}
              >
                {tx('显示全部', 'Show all')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
