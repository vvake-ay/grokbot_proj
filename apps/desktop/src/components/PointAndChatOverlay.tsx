import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ScanEye, X } from 'lucide-react';
import { BotAvatar, GROK_EASE_OUT } from '@grok-bot/design-system';
import { useLocale, type Bot, type ScreenContextPayload } from '@grok-bot/core';

export interface PointAndChatOverlayProps {
  open: boolean;
  activeBot: Bot;
  onClose: () => void;
  onInject: (payload: ScreenContextPayload) => void;
}

interface LocalizedRegion {
  id: string;
  tagZh: string;
  tagEn: string;
  sourceApp: string;
  regionLabelZh: string;
  regionLabelEn: string;
  excerptZh: string;
  excerptEn: string;
}

const REGIONS: LocalizedRegion[] = [
  {
    id: 'reg-slack',
    tagZh: 'Slack',
    tagEn: 'Slack',
    sourceApp: 'Slack · #launch',
    regionLabelZh: '会话摘录',
    regionLabelEn: 'Thread excerpt',
    excerptZh: '@Benji：印刷供应商希望在太平洋时间 17:00 截单前确认 40 小时续航规格。',
    excerptEn: '@Benji: Print vendor wants confirmation on 40h battery spec before 5:00 PM PT cutoff.',
  },
  {
    id: 'reg-sheet',
    tagZh: '表格',
    tagEn: 'Spreadsheet',
    sourceApp: 'Q4-Weekly-Metrics.xlsx',
    regionLabelZh: '单元格 B4:E9',
    regionLabelEn: 'Cell range B4:E9',
    excerptZh: '第 51 周激活率：47.7%（环比 +14.2%）· 桌面端首日接入 Slack 的群组领涨。',
    excerptEn: 'Week 51 Activation: 47.7% (+14.2% WoW) · Desktop Slack connect cohort led lift.',
  },
  {
    id: 'reg-zendesk',
    tagZh: 'Zendesk',
    tagEn: 'Zendesk',
    sourceApp: 'Zendesk · #4821',
    regionLabelZh: '客户工单',
    regionLabelEn: 'Customer ticket',
    excerptZh: '企业管理员反馈导出发票时 SSO 会话过期，需要快速重试。',
    excerptEn: 'Enterprise admin reports SSO session expired during invoice export; needs quick retry.',
  },
  {
    id: 'reg-term',
    tagZh: '终端',
    tagEn: 'Terminal',
    sourceApp: 'iTerm2 · pendel-web',
    regionLabelZh: '错误输出',
    regionLabelEn: 'Error output',
    excerptZh: 'WARN: 触发二次验证 — 已将控制权移交人工操作员（exit code 0）',
    excerptEn: 'WARN: 2FA challenge required — handing control to human operator (exit code 0)',
  },
];

export function PointAndChatOverlay({
  open,
  activeBot,
  onClose,
  onInject,
}: PointAndChatOverlayProps) {
  const { tx } = useLocale();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const selected = REGIONS.find((r) => r.id === selectedId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const excerpt = tx(selected.excerptZh, selected.excerptEn);
    onInject({
      sourceApp: selected.sourceApp,
      regionLabel: tx(selected.regionLabelZh, selected.regionLabelEn),
      excerpt: note.trim() ? `${excerpt} — ${note.trim()}` : excerpt,
    });
    setSelectedId(null);
    setNote('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[70] flex flex-col p-6"
          style={{
            backgroundColor: 'rgba(15, 15, 14, 0.56)',
            backdropFilter: 'blur(6px)',
          }}
        >
          {/* 顶部瞄准提示胶囊 */}
          <div className="flex items-center justify-between mx-auto w-full max-w-[960px] mb-5">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium grok-title-glass">
              <ScanEye className="w-3.5 h-3.5" style={{ color: 'var(--grok-bot-text-accent)' }} />
              <span style={{ color: 'var(--grok-bot-text-primary)' }}>{tx('圈选对话', 'Point & Chat')}</span>
              <span style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                · {tx(`点击任一屏幕选区注入 ${activeBot.name}`, `Click any screen region to send to ${activeBot.name}`)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label={tx('退出选区模式', 'Exit selection mode')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 4 个高保真桌面模拟选区 */}
          <div className="mx-auto w-full max-w-[960px] grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 content-center">
            {REGIONS.map((region) => {
              const isSelected = selectedId === region.id;
              return (
                <motion.button
                  key={region.id}
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  onClick={() => setSelectedId(region.id)}
                  className="relative rounded-2xl p-5 text-left transition-all cursor-crosshair grok-screen-shadow"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-elevated)',
                    border: isSelected
                      ? '2px solid var(--grok-bot-text-accent)'
                      : '1px dashed rgba(255,255,255,0.28)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                      {region.sourceApp}
                    </span>
                    <span
                      className="text-[11px] font-mono px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isSelected ? 'var(--grok-bot-rich-accent-soft)' : 'var(--grok-bot-bg-card)',
                        color: isSelected ? 'var(--grok-bot-text-accent)' : 'var(--grok-bot-text-tertiary)',
                      }}
                    >
                      {tx(region.regionLabelZh, region.regionLabelEn)}
                    </span>
                  </div>
                  <p className="text-[13px] font-mono leading-relaxed" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                    {tx(region.excerptZh, region.excerptEn)}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {/* 选区后底部弹出毛玻璃微输入框 */}
          <AnimatePresence>
            {selected && (
              <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2, ease: GROK_EASE_OUT }}
                className="mx-auto w-full max-w-[540px] mt-5 flex items-center gap-2 rounded-full pl-3 pr-2 py-1.5 grok-popover-shadow"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-elevated)',
                  border: '0.5px solid var(--grok-bot-border-default)',
                }}
              >
                <BotAvatar shape={activeBot.shape} color={activeBot.color} size={22} />
                <input
                  type="text"
                  autoFocus
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={tx(
                    `就 ${tx(selected.tagZh, selected.tagEn)} 向 ${activeBot.name} 提问…`,
                    `Ask ${activeBot.name} about ${selected.tagEn}…`
                  )}
                  className="flex-1 bg-transparent outline-none text-[13.5px] placeholder:text-[color:var(--grok-bot-text-tertiary)]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                />
                <button
                  type="submit"
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--grok-bot-fill-emphasis)',
                    color: 'var(--grok-bot-bubble-user-ink)',
                  }}
                  aria-label={tx('注入选区并发送', 'Send selection')}
                >
                  <ArrowUp className="w-4 h-4" strokeWidth={2.25} />
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
