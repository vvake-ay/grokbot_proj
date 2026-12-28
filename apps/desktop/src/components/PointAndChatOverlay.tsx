import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ScanEye, X } from 'lucide-react';
import { BotAvatar, GROK_EASE_OUT } from '@grok-bot/design-system';
import type { Bot, ScreenContextPayload } from '@grok-bot/core';

export interface PointAndChatOverlayProps {
  open: boolean;
  activeBot: Bot;
  onClose: () => void;
  onInject: (payload: ScreenContextPayload) => void;
}

const REGIONS: (ScreenContextPayload & { id: string; tag: string })[] = [
  {
    id: 'reg-slack',
    tag: 'Slack',
    sourceApp: 'Slack · #launch',
    regionLabel: 'Thread excerpt',
    excerpt: '@Benji: Print vendor wants confirmation on 40h battery spec before 5:00 PM PT cutoff.',
  },
  {
    id: 'reg-sheet',
    tag: 'Spreadsheet',
    sourceApp: 'Q4-Weekly-Metrics.xlsx',
    regionLabel: 'Cell range B4:E9',
    excerpt: 'Week 51 Activation: 47.7% (+14.2% WoW) · Desktop Slack connect cohort led lift.',
  },
  {
    id: 'reg-zendesk',
    tag: 'Zendesk',
    sourceApp: 'Zendesk · #4821',
    regionLabel: 'Customer ticket',
    excerpt: 'Enterprise admin reports SSO session expired during invoice export; needs quick retry.',
  },
  {
    id: 'reg-term',
    tag: 'Terminal',
    sourceApp: 'iTerm2 · pendel-web',
    regionLabel: 'Error output',
    excerpt: 'WARN: 2FA challenge required — handing control to human operator (exit code 0)',
  },
];

export function PointAndChatOverlay({
  open,
  activeBot,
  onClose,
  onInject,
}: PointAndChatOverlayProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const selected = REGIONS.find((r) => r.id === selectedId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    onInject({
      sourceApp: selected.sourceApp,
      regionLabel: selected.regionLabel,
      excerpt: note.trim() ? `${selected.excerpt} — ${note.trim()}` : selected.excerpt,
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
              <span style={{ color: 'var(--grok-bot-text-primary)' }}>Point & Chat</span>
              <span style={{ color: 'var(--grok-bot-text-tertiary)' }}>· 点击任一屏幕选区注入 {activeBot.name}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label="退出选区模式"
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
                      {region.regionLabel}
                    </span>
                  </div>
                  <p className="text-[13px] font-mono leading-relaxed" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                    {region.excerpt}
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
                  placeholder={`Ask ${activeBot.name} about ${selected.tag}…`}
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
                  aria-label="注入选区并发送"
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
