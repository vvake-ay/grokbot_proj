import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Brain,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_DRAWER, MUSE_SPRING_POP, MuseAvatar } from '@muse/design-system';

export interface MobileStatusSheetProps {
  open: boolean;
  onClose: () => void;
}

type StatusTab = 'activity' | 'permissions' | 'schedules' | 'memory';

/**
 * 真实 Muse 居中毛绒头像点击弹出的 Status & Activity 面板：
 * 大头像 + 实时状态短句 + 4 图标分段胶囊 [活动 / 权限 / 排期 / 记忆] + 列表
 */
export function MobileStatusSheet({ open, onClose }: MobileStatusSheetProps) {
  const { tx, tb } = useMuseLocale();
  const [tab, setTab] = useState<StatusTab>('activity');

  const isThinking = useMuseStore((s) => s.isThinking);
  const podcastPlaying = useMuseStore((s) => s.podcastPlayer.playing);
  const permissions = useMuseStore((s) => s.permissions);
  const goals = useMuseStore((s) => s.goals);
  const documents = useMuseStore((s) => s.documents);
  const messages = useMuseStore((s) => s.messages);

  const pendingApprovals = messages.filter(
    (m) => m.kind === 'approval' && m.approval?.status === 'pending'
  ).length;

  const statusLine = isThinking
    ? tx('正在整理你的请求…', 'Working on your request…')
    : podcastPlaying
    ? tx('正在为你播放油画播客', 'Playing your painting podcast')
    : pendingApprovals > 0
    ? tx(`有 ${pendingApprovals} 项权限等待确认`, `${pendingApprovals} approval waiting`)
    : tx('一切就绪 · 随时待命', 'All caught up · Ready anytime');

  const tabs: Array<{ id: StatusTab; label: string; icon: typeof Activity }> = [
    { id: 'activity', label: tx('活动', 'Activity'), icon: Activity },
    { id: 'permissions', label: tx('权限', 'Permissions'), icon: ShieldCheck },
    { id: 'schedules', label: tx('排期', 'Schedules'), icon: CalendarClock },
    { id: 'memory', label: tx('记忆', 'Memory'), icon: Brain },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
          />

          <motion.section
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={MUSE_SPRING_DRAWER}
            className="muse-glass-sheet relative z-10 flex max-h-[80%] flex-col overflow-hidden rounded-t-[30px]"
          >
            {/* 顶部把手与关闭 */}
            <div className="relative flex items-center justify-center pb-1 pt-2.5">
              <span
                className="h-1 w-9 rounded-full"
                style={{ backgroundColor: 'var(--muse-border-strong)' }}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={tx('关闭状态面板', 'Close status sheet')}
                className="absolute right-4 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--muse-bg-hover)',
                  color: 'var(--muse-text-secondary)',
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* 头像与状态 */}
            <div className="flex flex-col items-center px-6 pb-4 pt-2 text-center">
              <MuseAvatar
                size={68}
                name="Muse"
                status={isThinking ? 'thinking' : podcastPlaying ? 'listening' : 'idle'}
              />
              <h2
                className="mt-2.5 text-[18px] font-semibold tracking-[-0.02em]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                Muse
              </h2>
              <p
                className="mt-0.5 text-[12.5px]"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                {statusLine}
              </p>

              {/* 4 图标分段胶囊 */}
              <div
                className="mt-4 flex w-full max-w-[280px] items-center rounded-full p-1"
                style={{ backgroundColor: 'var(--muse-bg-panel)' }}
              >
                {tabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      aria-label={item.label}
                      className="relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-full"
                      style={{
                        color: active
                          ? 'var(--muse-text-primary)'
                          : 'var(--muse-text-secondary)',
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="muse-status-segment"
                          transition={MUSE_SPRING_POP}
                          className="absolute inset-0 rounded-full"
                          style={{
                            backgroundColor: 'var(--muse-bg-card)',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                          }}
                        />
                      )}
                      <Icon size={16} className="relative z-10" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 当前分段内容 */}
            <div className="muse-no-scrollbar flex-1 space-y-2 overflow-y-auto px-4 pb-8">
              <p
                className="px-1 text-[11.5px] font-semibold"
                style={{ color: 'var(--muse-text-tertiary)' }}
              >
                {tabs.find((t) => t.id === tab)?.label}
              </p>

              {tab === 'activity' && (
                <div className="muse-mobile-inset overflow-hidden rounded-[18px]">
                  {[
                    {
                      title: tx('生成《夏洛特夫人》油画播客', 'Generated Lady of Shalott podcast'),
                      time: '14:16',
                    },
                    {
                      title: tx('整理神话画构图参考清单', 'Compiled myth composition checklist'),
                      time: '1m ago',
                    },
                    {
                      title: tx('就绪：Muse Secure VM 浏览器', 'Ready: Muse Secure VM browser'),
                      time: tx('在线', 'Online'),
                    },
                  ].map((act, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 px-3.5 py-3"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <span className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--muse-text-primary)' }}>
                        <CheckCircle2 size={14} style={{ color: 'var(--muse-success)' }} />
                        {act.title}
                      </span>
                      <span className="shrink-0 text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                        {act.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'permissions' && (
                <div className="muse-mobile-inset overflow-hidden rounded-[18px]">
                  {permissions.map((perm, idx) => (
                    <div
                      key={perm.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <span className="text-[13px]" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(perm.label)}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                        style={{
                          backgroundColor: 'var(--muse-bg-panel)',
                          color:
                            perm.mode === 'allow'
                              ? 'var(--muse-success)'
                              : perm.mode === 'deny'
                              ? 'var(--muse-danger)'
                              : 'var(--muse-text-secondary)',
                        }}
                      >
                        {perm.mode === 'allow'
                          ? tx('允许', 'Allow')
                          : perm.mode === 'deny'
                          ? tx('拒绝', 'Deny')
                          : tx('询问', 'Ask')}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'schedules' && (
                <div className="muse-mobile-inset overflow-hidden rounded-[18px]">
                  {goals.filter((g) => g.active).map((goal, idx) => (
                    <div
                      key={goal.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <span className="truncate text-[13px]" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(goal.title)}
                      </span>
                      <span className="shrink-0 text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                        {tb(goal.cadence)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'memory' && (
                <div className="muse-mobile-inset overflow-hidden rounded-[18px]">
                  {documents.map((doc, idx) => (
                    <div
                      key={doc.id}
                      className="px-3.5 py-2.5"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <p className="text-[13px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(doc.title)}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                        {tb(doc.excerpt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
