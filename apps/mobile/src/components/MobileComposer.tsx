import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  AtSign,
  Camera,
  Clipboard,
  FileText,
  Image as ImageIcon,
  Mic,
  Plus,
  ShieldAlert,
  Square,
  X,
} from 'lucide-react';
import { useGrokBotStore, useLocale } from '@grok-bot/core';
import { BotAvatar, GROK_SPRING_POP, GROK_SPRING_SHEET, WaveformBars } from '@grok-bot/design-system';
import { HomeIndicator } from './StatusBar';

export interface MobileComposerProps {
  botId: string;
  botName: string;
  onSend: (text: string, mentions: string[]) => void;
  onTriggerApproval: () => void;
  onOpenCloud: () => void;
  onToast: (text: string) => void;
}

const QUICK_CHIPS = [
  { id: 'summarize', zh: '汇总收件箱', en: 'Summarize inbox' },
  { id: 'routine', zh: '运行定时任务', en: 'Run routine' },
  { id: 'calendar', zh: '查看日历', en: 'Check calendar' },
  { id: 'screen', zh: '查看云电脑', en: 'Show screen' },
] as const;

const VOICE_SAMPLES_EN = [
  'Send the top 5 accounts a follow-up summary and pause the rest.',
  'Summarize unread threads from Launch Bot before 5 PM.',
  'Check my calendar for a 15-minute slot tomorrow morning.',
];

const VOICE_SAMPLES_ZH = [
  '给前 5 位重点客户发送跟进摘要，其余先暂停。',
  '在下午 5 点前汇总 Launch Bot 的未读消息。',
  '帮我查看明天上午是否有 15 分钟的空闲日程。',
];

export function MobileComposer({
  botId,
  botName,
  onSend,
  onTriggerApproval,
  onOpenCloud,
  onToast,
}: MobileComposerProps) {
  const { isZh, tx, localize } = useLocale();
  const bots = useGrokBotStore((s) => s.bots);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedMentions, setSelectedMentions] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const shortBotName = useMemo(() => botName.split(' ')[0] ?? botName, [botName]);

  // 检测是否输入 @ 以弹出提及浮层
  const mentionQuery = useMemo(() => {
    const match = text.match(/@([\w-]*)$/);
    return match ? match[1].toLowerCase() : null;
  }, [text]);

  const mentionCandidates = useMemo(() => {
    if (mentionQuery === null) return [];
    return bots.filter(
      (b) => b.id !== botId && b.name.toLowerCase().includes(mentionQuery),
    );
  }, [bots, botId, mentionQuery]);

  const hasText = text.trim().length > 0;
  const showQuickChips = focused && !hasText && !recording && mentionQuery === null;

  // 自动调整多行高度
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }, [text]);

  // 录音模拟：停止或 2.8s 后自动填充语音文本
  useEffect(() => {
    if (!recording) return;
    const timer = window.setTimeout(() => {
      const pool = isZh ? VOICE_SAMPLES_ZH : VOICE_SAMPLES_EN;
      const sample = pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
      setText(sample);
      setRecording(false);
      onToast(tx('语音已转写', 'Voice transcribed'));
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [recording, onToast, isZh]);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed, selectedMentions);
    setText('');
    setSelectedMentions([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const insertMention = (name: string) => {
    setText((prev) => prev.replace(/@[\w-]*$/, `@${name} `));
    setSelectedMentions((prev) => (prev.includes(name) ? prev : [...prev, name]));
    textareaRef.current?.focus();
  };

  const handleQuickChip = (chip: (typeof QUICK_CHIPS)[number]) => {
    if (chip.id === 'screen') {
      onOpenCloud();
      return;
    }
    onSend(tx(chip.zh, chip.en), []);
  };

  return (
    <>
      {/* 底部渐变遮罩防硬切 */}
      <div className="grok-composer-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[126px]" />

      {/* 悬浮输入区域 */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col">
        {/* @Mention 浮层 */}
        <AnimatePresence>
          {mentionQuery !== null && mentionCandidates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="grok-popover-shadow mx-3 mb-2 overflow-hidden rounded-[14px] p-1 backdrop-blur-2xl"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--grok-bot-bg-elevated) 94%, transparent)',
                border: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              {mentionCandidates.slice(0, 4).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insertMention(b.name)}
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--grok-bot-bg-active)]"
                >
                  <BotAvatar shape={b.shape} color={b.color} size={22} />
                  <span
                    className="truncate text-[13px] font-medium"
                    style={{ color: 'var(--grok-bot-text-primary)' }}
                  >
                    {b.name}
                  </span>
                  <span
                    className="ml-auto truncate text-[11px]"
                    style={{ color: 'var(--grok-bot-text-tertiary)' }}
                  >
                    {localize(b.role)}
                  </span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 聚焦且为空时上方横滑快捷芯片 */}
        <AnimatePresence>
          {showQuickChips && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.18 }}
              className="mobile-no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2"
            >
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleQuickChip(chip)}
                  className="ios-glass press-scale-btn h-[30px] shrink-0 rounded-full px-3 text-[12px] font-medium"
                  style={{ color: 'var(--mobile-phone-text-primary)' }}
                >
                  {tx(chip.zh, chip.en)}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 核心 Composer 行：左侧独立 44px `+` 圆球 + 右侧输入胶囊 */}
        <div className="flex items-end gap-2 px-3 pb-1">
          <button
            type="button"
            aria-label={tx('添加附件或快捷操作', 'Add attachment or action')}
            onClick={() => setSheetOpen(true)}
            className="ios-glass press-scale-btn flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full"
            style={{ color: 'var(--mobile-phone-text-primary)' }}
          >
            <Plus size={20} strokeWidth={1.85} />
          </button>

          <div
            className="ios-glass flex min-h-[44px] min-w-0 flex-1 items-end gap-1.5 rounded-[23px] py-[6px] pl-4 pr-[6px]"
          >
            {recording ? (
              <div className="flex h-[32px] min-w-0 flex-1 items-center gap-2.5">
                <WaveformBars
                  active
                  bars={9}
                  height={18}
                  color="var(--mobile-phone-dot-active)"
                />
                <span
                  className="truncate text-[13.5px]"
                  style={{ color: 'var(--mobile-phone-text-soft)' }}
                >
                  {tx('正在聆听…', 'Listening…')}
                </span>
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={tx(`给 ${shortBotName} 发消息...`, `Message ${shortBotName} ...`)}
                className="max-h-[108px] min-h-[30px] min-w-0 flex-1 resize-none bg-transparent py-[5px] text-[14.5px] leading-[20px] outline-none placeholder:text-[var(--mobile-phone-placeholder)]"
                style={{ color: 'var(--mobile-phone-text-primary)' }}
              />
            )}

            {/* Mic ↔ Send 平滑变形按钮 */}
            <div className="relative h-[32px] w-[32px] shrink-0">
              <AnimatePresence mode="wait" initial={false}>
                {recording ? (
                  <motion.button
                    key="stop"
                    type="button"
                    aria-label={tx('停止录音', 'Stop recording')}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={GROK_SPRING_POP}
                    onClick={() => setRecording(false)}
                    className="press-scale-btn flex h-[32px] w-[32px] items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--grok-bot-text-danger)',
                      color: '#FFFFFF',
                    }}
                  >
                    <Square size={12} fill="currentColor" strokeWidth={0} />
                  </motion.button>
                ) : hasText ? (
                  <motion.button
                    key="send"
                    type="button"
                    aria-label={tx('发送消息', 'Send message')}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={GROK_SPRING_POP}
                    onClick={handleSubmit}
                    className="press-scale-btn flex h-[32px] w-[32px] items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--grok-bot-fill-emphasis)',
                      color: 'var(--grok-bot-bubble-user-ink)',
                    }}
                  >
                    <ArrowUp size={17} strokeWidth={2.4} />
                  </motion.button>
                ) : (
                  <motion.button
                    key="mic"
                    type="button"
                    aria-label={tx('语音输入', 'Voice input')}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => setRecording(true)}
                    className="press-scale-btn flex h-[32px] w-[32px] items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--mobile-phone-control-bg)',
                      color: 'var(--mobile-phone-control-text)',
                    }}
                  >
                    <Mic size={16} strokeWidth={1.9} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <HomeIndicator />
      </div>

      {/* 上滑附件 Action Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSheetOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={tx('附件与快捷操作', 'Attachments and quick actions')}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={GROK_SPRING_SHEET}
              className="relative z-10 rounded-t-[26px] px-4 pb-6 pt-2.5 shadow-2xl"
              style={{
                backgroundColor: 'var(--grok-bot-bg-elevated)',
                borderTop: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              <div className="mb-3 flex justify-center">
                <div
                  className="h-[5px] w-[36px] rounded-full"
                  style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
                />
              </div>

              <div className="mb-3 flex items-center justify-between">
                <span
                  className="text-[15px] font-semibold"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                >
                  {tx('添加到消息', 'Add to message')}
                </span>
                <button
                  type="button"
                  aria-label={tx('关闭', 'Close')}
                  onClick={() => setSheetOpen(false)}
                  className="press-scale-btn flex h-[28px] w-[28px] items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--mobile-phone-control-text)',
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    label: tx('拍照', 'Camera'),
                    Icon: Camera,
                    onClick: () => onToast(tx('已附加拍摄照片', 'Camera snapshot attached')),
                  },
                  {
                    label: tx('相册', 'Photos'),
                    Icon: ImageIcon,
                    onClick: () => onToast(tx('已选择 1 张照片', 'Selected 1 photo')),
                  },
                  {
                    label: tx('文件', 'Files'),
                    Icon: FileText,
                    onClick: () => onToast(tx('已附加 brief.pdf', 'Attached brief.pdf')),
                  },
                  {
                    label: tx('剪贴板', 'Clipboard'),
                    Icon: Clipboard,
                    onClick: () => {
                      setText((prev) =>
                        `${prev}${prev ? ' ' : ''}${tx('Pendel Arc 40 小时规格表', 'Pendel Arc 40h spec sheet')}`,
                      );
                      onToast(tx('已从剪贴板粘贴', 'Pasted from clipboard'));
                    },
                  },
                  {
                    label: tx('@助手', '@Bot'),
                    Icon: AtSign,
                    onClick: () => {
                      setText((prev) => `${prev}@`);
                      window.setTimeout(() => textareaRef.current?.focus(), 60);
                    },
                  },
                  {
                    label: tx('审批测试', 'Approval'),
                    Icon: ShieldAlert,
                    onClick: () => onTriggerApproval(),
                  },
                ].map(({ label, Icon, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onClick();
                    }}
                    className="press-scale-row flex flex-col items-center justify-center gap-1.5 rounded-[16px] py-3.5"
                    style={{
                      backgroundColor: 'var(--mobile-phone-bg)',
                      border: '0.5px solid var(--grok-bot-border-default)',
                      color: 'var(--grok-bot-text-primary)',
                    }}
                  >
                    <Icon size={20} strokeWidth={1.75} />
                    <span className="text-[12px] font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
