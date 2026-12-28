import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Brain,
  CalendarClock,
  Download,
  Play,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BotAvatar,
  GROK_SPRING_DRAWER,
  PillButton,
  ToggleSwitch,
} from '@grok-bot/design-system';
import {
  useLocale,
  type AuditLogEntry,
  type Bot,
  type RoutineItem,
} from '@grok-bot/core';
import { formatAuditStatus, formatSkillSource } from '../utils/format';

export type DetailsTab = 'overview' | 'routines' | 'audit';

export interface BotDetailsDrawerProps {
  open: boolean;
  initialTab?: DetailsTab;
  bot: Bot;
  routines: RoutineItem[];
  auditLogs: AuditLogEntry[];
  onClose: () => void;
  onClearMemory: (botId: string, index: number) => void;
  onToggleRoutine: (routineId: string) => void;
  onRunRoutineNow: (routineId: string) => void;
  onToast: (text: string) => void;
}

const WEEK_DAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEK_DAYS_ZH = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
// dayIndices in seedData follow 0=Sun..6=Sat; map display order Mon..Sun to dayIndex
const DISPLAY_DAY_INDICES = [1, 2, 3, 4, 5, 6, 0];

export function BotDetailsDrawer({
  open,
  initialTab = 'overview',
  bot,
  routines,
  auditLogs,
  onClose,
  onClearMemory,
  onToggleRoutine,
  onRunRoutineNow,
  onToast,
}: BotDetailsDrawerProps) {
  const { locale, isZh, tx, localize } = useLocale();
  const [tab, setTab] = useState<DetailsTab>(initialTab);
  const [logChannel, setLogChannel] = useState<'action' | 'audit'>('action');
  const weekDays = isZh ? WEEK_DAYS_ZH : WEEK_DAYS_EN;

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  const effectiveTab = tab;

  const botRoutines = routines.filter((r) => r.botId === bot.id);
  const displayRoutines = botRoutines.length > 0 ? botRoutines : routines;
  const filteredLogs = auditLogs.filter((l) => l.channel === logChannel);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* 轻遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0,0,0,0.18)' }}
          />

          {/* 右侧抽屉 */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={GROK_SPRING_DRAWER}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[440px] flex flex-col grok-window-float"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              borderLeft: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            {/* 头部 */}
            <div
              className="flex items-center justify-between gap-3 px-5 py-4 shrink-0"
              style={{ borderBottom: '0.5px solid var(--grok-bot-border-default)' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <BotAvatar shape={bot.shape} color={bot.color} size={40} working={bot.status === 'working'} />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                    {bot.name}
                  </div>
                  <div className="text-[12px] truncate" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                    {localize(bot.role)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                style={{ color: 'var(--grok-bot-text-secondary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                aria-label={tx('关闭抽屉', 'Close drawer')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3 个页签 */}
            <div className="flex items-center gap-1 px-5 py-2.5 shrink-0" style={{ borderBottom: '0.5px solid var(--grok-bot-border-default)' }}>
              {(
                [
                  { id: 'overview', label: tx('概览与记忆', 'Overview & Memory'), icon: Brain },
                  { id: 'routines', label: tx('定时任务', 'Routines'), icon: CalendarClock },
                  { id: 'audit', label: tx('审计与操作', 'Audit & Actions'), icon: Activity },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = effectiveTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--grok-bot-bg-active)' : 'transparent',
                      color: active ? 'var(--grok-bot-text-primary)' : 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 内容区 */}
            <div className="flex-1 overflow-y-auto grok-scrollbar p-5">
              {/* Overview & Memory */}
              {effectiveTab === 'overview' && (
                <div className="flex flex-col gap-6">
                  <div>
                    <p className="text-[13px] leading-relaxed" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                      {localize(bot.description)}
                    </p>
                    {bot.originTag && (
                      <div className="mt-2 text-[11.5px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                        {localize(bot.originTag)}
                      </div>
                    )}
                  </div>

                  {/* 记忆条目 */}
                  <div>
                    <div className="text-[12px] font-semibold mb-2.5" style={{ color: 'var(--grok-bot-text-primary)' }}>
                      {tx(`记忆 (${bot.memoryNotes.length})`, `Memory (${bot.memoryNotes.length})`)}
                    </div>
                    {bot.memoryNotes.length === 0 ? (
                      <p className="text-[12.5px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                        {tx('暂无已保存的记忆条目。', 'No saved memory notes yet.')}
                      </p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {bot.memoryNotes.map((note, idx) => (
                          <div
                            key={idx}
                            className="group flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-[12.5px] leading-snug"
                            style={{
                              backgroundColor: 'var(--grok-bot-bg-card)',
                              color: 'var(--grok-bot-text-primary)',
                            }}
                          >
                            <span>{localize(note)}</span>
                            <button
                              type="button"
                              onClick={() => {
                                onClearMemory(bot.id, idx);
                                onToast(tx('已移除记忆条目', 'Memory note removed'));
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md transition-opacity cursor-pointer shrink-0"
                              style={{ color: 'var(--grok-bot-text-danger)' }}
                              title={tx('移除此条记忆', 'Remove memory note')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 技能库 */}
                  <div>
                    <div className="text-[12px] font-semibold mb-2.5" style={{ color: 'var(--grok-bot-text-primary)' }}>
                      {tx(`技能 (${bot.skills.length})`, `Skills (${bot.skills.length})`)}
                    </div>
                    <div className="flex flex-col gap-2">
                      {bot.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="rounded-xl p-3"
                          style={{
                            backgroundColor: 'var(--grok-bot-bg-card)',
                            border: '0.5px solid var(--grok-bot-border-default)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--grok-bot-text-accent)' }} />
                              <span className="text-[13px] font-medium truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                                {localize(skill.title)}
                              </span>
                            </div>
                            <span
                              className="text-[10.5px] font-mono px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: 'var(--grok-bot-bg-tertiary)',
                                color: 'var(--grok-bot-text-secondary)',
                              }}
                            >
                              {formatSkillSource(skill.source, locale)}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px]" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                            {localize(skill.description)}
                          </p>
                          <ol className="mt-2 pl-4 list-decimal text-[11.5px] flex flex-col gap-0.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {skill.steps.map((st, idx) => (
                              <li key={idx}>{localize(st)}</li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Routines */}
              {effectiveTab === 'routines' && (
                <div className="flex flex-col gap-5">
                  {/* 7 天周视图时间轴 */}
                  <div
                    className="rounded-2xl p-3"
                    style={{
                      backgroundColor: 'var(--grok-bot-bg-card)',
                      border: '0.5px solid var(--grok-bot-border-default)',
                    }}
                  >
                    <div className="text-[11.5px] font-medium mb-2.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                      {tx('每周排程', 'Weekly schedule')}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {weekDays.map((day, idx) => {
                        const dIdx = DISPLAY_DAY_INDICES[idx];
                        const scheduled = displayRoutines.filter((r) => r.enabled && r.dayIndices.includes(dIdx));
                        return (
                          <div key={day} className="flex flex-col items-center gap-1.5">
                            <span className="text-[10.5px] font-medium" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                              {day}
                            </span>
                            <div
                              className="w-full h-14 rounded-lg flex flex-col items-center justify-center gap-1 p-1"
                              style={{
                                backgroundColor: scheduled.length > 0 ? 'var(--grok-bot-rich-accent-soft)' : 'var(--grok-bot-bg-elevated)',
                                border: '0.5px solid var(--grok-bot-border-default)',
                              }}
                            >
                              {scheduled.map((r) => (
                                <span
                                  key={r.id}
                                  className="text-[9.5px] font-mono tabular-nums px-1 rounded"
                                  style={{
                                    backgroundColor: 'var(--grok-bot-rich-accent)',
                                    color: '#fff',
                                  }}
                                >
                                  {r.hour}:00
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Routine 卡片列表 */}
                  <div className="flex flex-col gap-2.5">
                    {displayRoutines.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-2xl p-3.5"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    r.lastStatus === 'success'
                                      ? 'var(--grok-bot-text-success)'
                                      : r.lastStatus === 'warning'
                                      ? 'var(--grok-bot-text-warning)'
                                      : 'var(--mobile-phone-dot-active)',
                                }}
                              />
                              <span className="text-[13px] font-semibold truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                                {localize(r.title)}
                              </span>
                            </div>
                            <div className="text-[12px] mt-0.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                              {localize(r.scheduleLabel)} · {localize(r.skillName)}
                            </div>
                          </div>
                          <ToggleSwitch
                            size="sm"
                            checked={r.enabled}
                            onChange={() => onToggleRoutine(r.id)}
                            aria-label={tx(`切换 ${localize(r.title)}`, `Toggle ${r.title}`)}
                          />
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 text-[11.5px]" style={{ borderTop: '0.5px solid var(--grok-bot-border-default)' }}>
                          <span style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {tx('下次：', 'Next: ')}
                            {localize(r.nextRunAt)}
                          </span>
                          <PillButton
                            size="xs"
                            variant="secondary"
                            icon={<Play className="w-2.5 h-2.5" />}
                            onClick={() => {
                              onRunRoutineNow(r.id);
                              onToast(tx(`已立即触发定时任务：${localize(r.title)}`, `Triggered routine: ${r.title}`));
                            }}
                          >
                            {tx('立即运行', 'Run now')}
                          </PillButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Audit & Actions */}
              {effectiveTab === 'audit' && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 p-0.5 rounded-xl"
                      style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                    >
                      {(['action', 'audit'] as const).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setLogChannel(ch)}
                          className="rounded-lg px-2.5 py-1 text-[12px] font-medium cursor-pointer"
                          style={{
                            backgroundColor: logChannel === ch ? 'var(--grok-bot-bg-elevated)' : 'transparent',
                            color: logChannel === ch ? 'var(--grok-bot-text-primary)' : 'var(--grok-bot-text-secondary)',
                          }}
                        >
                          {ch === 'action'
                            ? tx('操作录制', 'Action Recording')
                            : tx('审计日志', 'Audit Log')}
                        </button>
                      ))}
                    </div>

                    <PillButton
                      size="xs"
                      variant="secondary"
                      icon={<Download className="w-3 h-3" />}
                      onClick={() =>
                        onToast(
                          tx(
                            `已模拟导出 ${logChannel}-logs.csv`,
                            `Exported ${logChannel}-logs.csv (demo)`
                          )
                        )
                      }
                    >
                      {tx('导出 CSV', 'Export CSV')}
                    </PillButton>
                  </div>

                  <div className="flex flex-col gap-2">
                    {filteredLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl p-3"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="font-mono font-medium" style={{ color: 'var(--grok-bot-text-primary)' }}>
                            {localize(log.action)}
                          </span>
                          <span className="tabular-nums" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {localize(log.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] leading-snug" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                          {localize(log.detail)}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span style={{ color: 'var(--grok-bot-text-tertiary)' }}>{localize(log.actor)}</span>
                          <span
                            className="font-medium uppercase"
                            style={{
                              color:
                                log.status === 'ok'
                                  ? 'var(--grok-bot-text-success)'
                                  : log.status === 'warning'
                                  ? 'var(--grok-bot-text-warning)'
                                  : 'var(--grok-bot-text-danger)',
                            }}
                          >
                            {formatAuditStatus(log.status, locale)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
