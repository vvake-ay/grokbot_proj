import { useEffect, useMemo, useState } from 'react';
import { BellOff, Check, CheckCheck, Clock, Laptop, RefreshCw, Sparkles, Volume2, X } from 'lucide-react';
import { useGrokBotStore } from '@grok-bot/core';
import { BotAvatar } from '@grok-bot/design-system';

export interface ActivityTabProps {
  onOpenApproval: (botId: string, approvalId?: string) => void;
  onToast: (text: string) => void;
}

const APPROVAL_TTL_MS = 30 * 60 * 1000;

function formatCountdown(expiresAt: number, now: number): { label: string; pct: number } {
  const remaining = Math.max(0, expiresAt - now);
  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  const pct = Math.max(0, Math.min(100, (remaining / APPROVAL_TTL_MS) * 100));
  if (remaining <= 0) return { label: 'Expired', pct: 0 };
  return {
    label: `${mins}:${String(secs).padStart(2, '0')} left`,
    pct,
  };
}

export function ActivityTab({ onOpenApproval, onToast }: ActivityTabProps) {
  const bots = useGrokBotStore((s) => s.bots);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const notifications = useGrokBotStore((s) => s.notifications);
  const lastSyncedAt = useGrokBotStore((s) => s.lastSyncedAt);
  const inControl = useGrokBotStore((s) => s.cloudComputer.inControl);
  const resolveApproval = useGrokBotStore((s) => s.resolveApproval);
  const markAllNotificationsRead = useGrokBotStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = useGrokBotStore((s) => s.markNotificationRead);
  const toggleMuteBot = useGrokBotStore((s) => s.toggleMuteBot);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const botsById = useMemo(() => new Map(bots.map((b) => [b.id, b])), [bots]);
  const workingCount = useMemo(
    () => bots.filter((b) => b.status === 'working').length,
    [bots],
  );

  // 动态聚合待审批条目，保持与对话流实时一致
  const pendingApprovals = useMemo(() => {
    const items: Array<{
      botId: string;
      messageId: string;
      approvalId: string;
      title: string;
      subtitle: string;
      expiresAt: number;
      category: string;
    }> = [];
    for (const bot of bots) {
      const msgs = messagesByBot[bot.id] ?? [];
      for (const m of msgs) {
        if (m.approval && (m.approval.status === 'pending' || m.approval.status === 'submitting')) {
          items.push({
            botId: bot.id,
            messageId: m.id,
            approvalId: m.approval.id,
            title: m.approval.title,
            subtitle: m.approval.subtitle,
            expiresAt: m.approval.expiresAt,
            category: m.approval.category,
          });
        }
      }
    }
    return items.sort((a, b) => a.expiresAt - b.expiresAt);
  }, [bots, messagesByBot]);

  const systemEvents = useMemo(
    () => notifications.filter((n) => n.kind !== 'approval'),
    [notifications],
  );

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="flex h-full w-full min-w-0 flex-col overflow-hidden">
      {/* 顶栏 */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-2">
        <h1
          className="text-[28px] font-[525] leading-[32px] tracking-[-0.015em]"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          Activity
        </h1>
        {hasUnread && (
          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              onToast('All caught up');
            }}
            className="press-scale-btn inline-flex h-[30px] items-center gap-1 rounded-full px-3 text-[12px] font-medium"
            style={{
              backgroundColor: 'var(--mobile-phone-control-bg)',
              color: 'var(--grok-bot-text-secondary)',
            }}
          >
            <CheckCheck size={13} strokeWidth={2} />
            <span>Mark read</span>
          </button>
        )}
      </header>

      {/* 克制单行 Cloud Computer MicroVM 状态摘要 */}
      <div className="shrink-0 px-4 pb-3">
        <div
          className="flex items-center justify-between gap-2 border-b pb-2.5 text-[12px]"
          style={{
            borderColor: 'var(--mobile-phone-row-border)',
            color: 'var(--grok-bot-text-secondary)',
          }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              className="h-[7px] w-[7px] shrink-0 rounded-full"
              style={{
                backgroundColor: inControl
                  ? 'var(--grok-bot-text-warning)'
                  : 'var(--mobile-phone-green)',
              }}
            />
            <span className="truncate font-medium" style={{ color: 'var(--mobile-phone-text-primary)' }}>
              MicroVM {inControl ? 'Waiting for you' : 'Online'}
            </span>
            <span className="tabular-nums opacity-70">
              · {workingCount} running
            </span>
          </span>
          <span className="tabular-nums shrink-0 text-[11.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
            Synced {lastSyncedAt}
          </span>
        </div>
      </div>

      {/* 内容流 */}
      <div className="mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6">
        {/* Pending Approvals 置顶区 */}
        <section className="pb-5">
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2
              className="text-[12px] font-medium"
              style={{ color: 'var(--mobile-phone-section-label)' }}
            >
              Pending Approvals
            </h2>
            <span
              className="tabular-nums text-[11.5px]"
              style={{ color: 'var(--mobile-phone-muted)' }}
            >
              {pendingApprovals.length}
            </span>
          </div>

          {pendingApprovals.length === 0 ? (
            <div
              className="rounded-[14px] px-3.5 py-5 text-center text-[13px]"
              style={{
                backgroundColor: 'var(--mobile-phone-primary-bg)',
                color: 'var(--mobile-phone-muted)',
              }}
            >
              No pending approvals
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {pendingApprovals.map((item) => {
                const bot = botsById.get(item.botId);
                const { label, pct } = formatCountdown(item.expiresAt, now);

                return (
                  <div
                    key={item.approvalId}
                    onClick={() => onOpenApproval(item.botId, item.approvalId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenApproval(item.botId, item.approvalId);
                      }
                    }}
                    className="mobile-card-surface press-scale-card flex cursor-pointer flex-col gap-2.5 rounded-[16px] p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      {bot && (
                        <BotAvatar
                          shape={bot.shape}
                          color={bot.color}
                          size={34}
                          needsApproval
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="truncate text-[12px] font-medium"
                            style={{ color: 'var(--grok-bot-text-secondary)' }}
                          >
                            {bot?.name ?? item.botId}
                          </span>
                          <span
                            className="tabular-nums flex shrink-0 items-center gap-1 text-[11px]"
                            style={{ color: 'var(--grok-bot-text-warning)' }}
                          >
                            <Clock size={11} strokeWidth={2} />
                            {label}
                          </span>
                        </div>
                        <div
                          className="mt-0.5 truncate text-[14px] font-medium leading-[19px]"
                          style={{ color: 'var(--grok-bot-text-primary)' }}
                        >
                          {item.title}
                        </div>
                        <p
                          className="mt-0.5 truncate text-[12.5px]"
                          style={{ color: 'var(--mobile-phone-muted)' }}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* 30 分钟过期倒计时微进度条 */}
                    <div
                      className="h-[2.5px] w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--mobile-phone-control-bg)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${pct}%`,
                          backgroundColor:
                            pct < 20
                              ? 'var(--grok-bot-text-danger)'
                              : 'var(--grok-bot-text-warning)',
                        }}
                      />
                    </div>

                    {/* 快捷审批按钮行 */}
                    <div
                      className="flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          resolveApproval(item.botId, item.messageId, 'approve', 'once');
                          onToast(`Approved · ${item.title}`);
                        }}
                        className="press-scale-btn inline-flex h-[32px] flex-1 items-center justify-center gap-1.5 rounded-full text-[12.5px] font-medium"
                        style={{
                          backgroundColor: 'var(--grok-bot-fill-emphasis)',
                          color: 'var(--grok-bot-bubble-user-ink)',
                        }}
                      >
                        <Check size={13} strokeWidth={2.4} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resolveApproval(item.botId, item.messageId, 'deny', 'deny_once');
                          onToast(`Denied · ${item.title}`);
                        }}
                        className="press-scale-btn inline-flex h-[32px] flex-1 items-center justify-center gap-1.5 rounded-full text-[12.5px] font-medium"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-elevated)',
                          color: 'var(--grok-bot-text-primary)',
                          border: '1px solid var(--grok-bot-border-default)',
                        }}
                      >
                        <X size={13} strokeWidth={2.2} />
                        <span>Deny</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* System & Sync Events */}
        <section>
          <h2
            className="mb-2 px-0.5 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            System &amp; Sync Events
          </h2>

          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            {systemEvents.map((ev, idx) => {
              const bot = botsById.get(ev.botId);
              const Icon =
                ev.kind === 'routine'
                  ? Sparkles
                  : ev.kind === 'connector'
                    ? Laptop
                    : RefreshCw;

              return (
                <div key={ev.id}>
                  <div
                    onClick={() => {
                      markNotificationRead(ev.id);
                      onOpenApproval(ev.botId);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        markNotificationRead(ev.id);
                        onOpenApproval(ev.botId);
                      }
                    }}
                    className="flex cursor-pointer items-start gap-3 px-3.5 py-3 transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                  >
                    <span
                      className="mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px]"
                      style={{
                        backgroundColor: 'var(--mobile-phone-control-bg)',
                        color: ev.finishOnDesktop
                          ? 'var(--grok-bot-text-warning)'
                          : 'var(--mobile-phone-control-text)',
                      }}
                    >
                      <Icon size={15} strokeWidth={1.9} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="line-clamp-2 text-[13.5px] font-medium leading-[18px]"
                          style={{ color: 'var(--mobile-phone-text-primary)' }}
                        >
                          {ev.title}
                        </span>
                        <span
                          className="tabular-nums mt-0.5 shrink-0 text-[11px]"
                          style={{ color: 'var(--mobile-phone-muted)' }}
                        >
                          {ev.timestamp}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 text-[12.5px] leading-[17px]"
                        style={{ color: 'var(--grok-bot-text-secondary)' }}
                      >
                        {ev.body}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        {ev.finishOnDesktop && (
                          <span
                            className="inline-flex h-[20px] items-center rounded-full px-2 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--mobile-phone-control-bg)',
                              color: 'var(--grok-bot-text-secondary)',
                            }}
                          >
                            Finish on desktop
                          </span>
                        )}
                        {bot && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMuteBot(bot.id);
                              onToast(
                                bot.muted
                                  ? `Notifications on for ${bot.name}`
                                  : `Muted ${bot.name}`,
                              );
                            }}
                            className="inline-flex items-center gap-1 text-[11px]"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            {bot.muted ? <BellOff size={11} /> : <Volume2 size={11} />}
                            <span>{bot.muted ? 'Muted' : bot.name}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {idx < systemEvents.length - 1 && (
                    <div
                      className="ml-[56px] h-[0.5px]"
                      style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
