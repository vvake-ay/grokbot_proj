import { useEffect, useImperativeHandle, useRef, useState, forwardRef, type KeyboardEvent } from 'react';
import {
  ArrowUp,
  AtSign,
  Mic,
  Paperclip,
  Plus,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Square,
} from 'lucide-react';
import { BotAvatar, WaveformBars } from '@grok-bot/design-system';
import { useLocale, type Bot } from '@grok-bot/core';

export interface ComposerHandle {
  focus: () => void;
  toggleDictation: () => void;
  insertText: (text: string) => void;
}

export interface ComposerProps {
  activeBot: Bot;
  allBots: Bot[];
  onSend: (text: string, options?: { mentions?: string[]; forceApproval?: boolean }) => void;
  onOpenPointChat: () => void;
  onTriggerApprovalDemo: () => void;
  onToast: (text: string) => void;
}

const TEAM_PEOPLE = [
  { id: 'person-benji', label: 'Benji', subZh: 'Web 工程', subEn: 'Web Engineering' },
  { id: 'person-lena', label: 'Lena', subZh: '公关与传播', subEn: 'Press & Comms' },
  { id: 'person-sam', label: 'Sam', subZh: '产品负责人', subEn: 'Product Lead' },
];

export const Composer = forwardRef<ComposerHandle, ComposerProps>(function Composer(
  { activeBot, allBots, onSend, onOpenPointChat, onTriggerApprovalDemo, onToast },
  ref
) {
  const { tx, localize } = useLocale();
  const [value, setValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [popoverMode, setPopoverMode] = useState<'none' | 'slash' | 'mention'>('none');
  const [activeIndex, setActiveIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const plusRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const skills = activeBot.skills.length > 0
    ? activeBot.skills.map((s) => ({
        id: s.id,
        label: s.trigger || `/${s.title.toLowerCase().replace(/\s+/g, '-')}`,
        title: localize(s.title),
        sub: localize(s.description),
      }))
    : [
        {
          id: 'sk-def-1',
          label: '/sync-spec',
          title: tx('同步规格变更', 'Sync spec changes'),
          sub: tx('更新文档并通知团队', 'Update docs & notify team'),
        },
        {
          id: 'sk-def-2',
          label: '/summary',
          title: tx('快速摘要', 'Quick summary'),
          sub: tx('汇总未完成行动项', 'Recap open action items'),
        },
      ];

  const mentionItems = [
    ...TEAM_PEOPLE.map((p) => ({
      id: p.id,
      name: p.label,
      sub: tx(p.subZh, p.subEn),
      bot: null as Bot | null,
    })),
    ...allBots
      .filter((b) => b.id !== activeBot.id)
      .map((b) => ({
        id: b.id,
        name: b.name,
        sub: localize(b.role),
        bot: b,
      })),
  ];

  // 自动调整 textarea 高度
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  // 监听点击外部关闭 + 菜单
  useEffect(() => {
    if (!plusMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (plusRef.current && !plusRef.current.contains(e.target as Node)) {
        setPlusMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [plusMenuOpen]);

  // 清理录音模拟定时器
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearTimeout(recordingTimerRef.current);
    };
  }, []);

  const stopRecordingWithTranscript = () => {
    if (recordingTimerRef.current) {
      clearTimeout(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setIsRecording(false);
    const sample = tx(
      '能在 17:00 前和 @Benji 再核对一遍 40 小时续航规格吗？',
      'Can you double-check the 40-hour spec with @Benji before 5 PM?'
    );
    setValue((prev) => (prev ? `${prev} ${sample}` : sample));
    onToast(tx('已转写语音输入', 'Voice input transcribed'));
    textareaRef.current?.focus();
  };

  const toggleDictation = () => {
    if (isRecording) {
      stopRecordingWithTranscript();
      return;
    }
    setIsRecording(true);
    setPopoverMode('none');
    recordingTimerRef.current = setTimeout(() => {
      stopRecordingWithTranscript();
    }, 3200);
  };

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
    toggleDictation,
    insertText: (text: string) => {
      setValue(text);
      textareaRef.current?.focus();
    },
  }));

  const handleChange = (next: string) => {
    setValue(next);
    const matchSlash = /(^|\s)\/([^\s]*)$/.exec(next);
    const matchMention = /(^|\s)@([^\s]*)$/.exec(next);
    if (matchSlash) {
      setPopoverMode('slash');
      setActiveIndex(0);
    } else if (matchMention) {
      setPopoverMode('mention');
      setActiveIndex(0);
    } else {
      setPopoverMode('none');
    }
  };

  const applySlash = (item: (typeof skills)[number]) => {
    const replaced = value.replace(/(^|\s)\/([^\s]*)$/, `$1${item.label} `);
    setValue(replaced);
    setPopoverMode('none');
    textareaRef.current?.focus();
  };

  const applyMention = (item: (typeof mentionItems)[number]) => {
    const replaced = value.replace(/(^|\s)@([^\s]*)$/, `$1@${item.name} `);
    setValue(replaced);
    setPopoverMode('none');
    textareaRef.current?.focus();
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const mentions = Array.from(trimmed.matchAll(/@([A-Za-z][A-Za-z0-9_]*(?:\sBot)?)/g)).map((m) => m[1]);
    onSend(trimmed, { mentions: mentions.length > 0 ? mentions : undefined });
    setValue('');
    setPopoverMode('none');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (popoverMode === 'slash') {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % skills.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + skills.length) % skills.length);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        applySlash(skills[activeIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setPopoverMode('none');
        return;
      }
    }

    if (popoverMode === 'mention') {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % mentionItems.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + mentionItems.length) % mentionItems.length);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        applyMention(mentionItems[activeIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setPopoverMode('none');
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasText = value.trim().length > 0;

  return (
    <div className="relative px-6 pb-5 pt-2 shrink-0 z-20">
      {/* 上方渐隐遮罩 */}
      <div className="grok-composer-fade absolute inset-x-0 -top-12 h-12" />

      <div className="relative mx-auto max-w-[740px]">
        {/* / Skills 浮层 */}
        {popoverMode === 'slash' && (
          <div
            className="absolute left-0 bottom-full mb-2 w-80 rounded-2xl p-1.5 z-40 grok-popover-shadow animate-rich-pop"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            <div className="px-2.5 py-1 text-[11px] font-medium" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
              {tx('技能 (Skills)', 'Skills')}
            </div>
            {skills.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applySlash(item)}
                className="w-full flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor: idx === activeIndex ? 'var(--grok-bot-bg-hover)' : 'transparent',
                }}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--grok-bot-text-accent)' }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-mono font-medium" style={{ color: 'var(--grok-bot-text-primary)' }}>
                      {item.label}
                    </span>
                    <span className="text-[12px] truncate" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11.5px] truncate" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                    {item.sub}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* @ Mention 浮层 */}
        {popoverMode === 'mention' && (
          <div
            className="absolute left-0 bottom-full mb-2 w-72 rounded-2xl p-1.5 z-40 grok-popover-shadow animate-rich-pop"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            <div className="px-2.5 py-1 text-[11px] font-medium" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
              {tx('提及协作者或 Bot', 'Mention teammate or Bot')}
            </div>
            <div className="max-h-56 overflow-y-auto grok-scrollbar">
              {mentionItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyMention(item)}
                  className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: idx === activeIndex ? 'var(--grok-bot-bg-hover)' : 'transparent',
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  {item.bot ? (
                    <BotAvatar shape={item.bot.shape} color={item.bot.color} size={20} />
                  ) : (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-tertiary)',
                        color: 'var(--grok-bot-text-secondary)',
                      }}
                    >
                      {item.name.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-[13px] font-medium" style={{ color: 'var(--grok-bot-text-primary)' }}>
                      @{item.name}
                    </span>
                    <span className="ml-2 text-[11.5px] truncate" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                      {item.sub}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 主输入胶囊 */}
        <div
          className="relative flex items-end gap-2 rounded-[24px] px-2 py-2 transition-shadow"
          style={{
            minHeight: 48,
            backgroundColor: 'var(--grok-bot-bg-elevated)',
            border: '1px solid var(--grok-bot-border-default)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          }}
        >
          {/* 左：+ 快捷菜单按钮 */}
          <div className="relative shrink-0" ref={plusRef}>
            <button
              type="button"
              onClick={() => setPlusMenuOpen((prev) => !prev)}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              style={{
                backgroundColor: plusMenuOpen ? 'var(--grok-bot-bg-active)' : 'var(--grok-bot-bg-card)',
                color: 'var(--grok-bot-text-secondary)',
              }}
              title={tx('附件与快捷操作', 'Attachments & quick actions')}
              aria-label={tx('附件与快捷操作', 'Attachments & quick actions')}
            >
              <Plus className={`w-4 h-4 transition-transform duration-150 ${plusMenuOpen ? 'rotate-45' : ''}`} />
            </button>

            {plusMenuOpen && (
              <div
                className="absolute left-0 bottom-full mb-2 w-52 rounded-2xl p-1.5 z-40 grok-popover-shadow animate-rich-pop"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-elevated)',
                  border: '0.5px solid var(--grok-bot-border-default)',
                }}
              >
                {[
                  {
                    icon: Paperclip,
                    label: tx('添加附件', 'Attach file'),
                    onClick: () => {
                      onToast(tx('已模拟附加 spec-v3.pdf', 'Attached spec-v3.pdf (demo)'));
                    },
                  },
                  {
                    icon: Sparkles,
                    label: tx('技能列表 (/)', 'Skills (/)'),
                    onClick: () => {
                      handleChange(`${value}${value && !value.endsWith(' ') ? ' ' : ''}/`);
                      textareaRef.current?.focus();
                    },
                  },
                  {
                    icon: AtSign,
                    label: tx('提及协作 (@)', 'Mention (@)'),
                    onClick: () => {
                      handleChange(`${value}${value && !value.endsWith(' ') ? ' ' : ''}@`);
                      textareaRef.current?.focus();
                    },
                  },
                  {
                    icon: ScanEye,
                    label: tx('圈选对话选区', 'Point & Chat'),
                    onClick: onOpenPointChat,
                  },
                  {
                    icon: ShieldAlert,
                    label: tx('模拟审批卡', 'Simulate approval card'),
                    onClick: onTriggerApprovalDemo,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setPlusMenuOpen(false);
                        item.onClick();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer"
                      style={{ color: 'var(--grok-bot-text-primary)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <Icon className="w-3.5 h-3.5 opacity-70" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 中：输入框 / 录音波形 */}
          <div className="flex-1 min-w-0 flex items-center self-center">
            {isRecording ? (
              <div className="flex items-center gap-3 px-1 py-1 w-full">
                <WaveformBars
                  active
                  bars={7}
                  height={16}
                  color="var(--grok-bot-text-danger)"
                />
                <span className="text-[13px] font-medium" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                  {tx('正在聆听… 点击停止即可转写', 'Listening… click stop to transcribe')}
                </span>
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                rows={1}
                value={value}
                onChange={(e) => handleChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={tx(`给 ${activeBot.name} 发消息`, `Message ${activeBot.name}`)}
                className="w-full resize-none bg-transparent border-0 outline-none text-[14px] leading-[22px] tracking-[-0.01em] px-1 py-0.5 max-h-40 placeholder:text-[color:var(--grok-bot-text-tertiary)]"
                style={{ color: 'var(--grok-bot-text-primary)' }}
              />
            )}
          </div>

          {/* 右：Mic / Send 反色圆钮 */}
          <button
            type="button"
            onClick={hasText && !isRecording ? handleSend : toggleDictation}
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: isRecording
                ? 'var(--grok-bot-text-danger)'
                : 'var(--grok-bot-fill-emphasis)',
              color: isRecording ? '#FFFFFF' : 'var(--grok-bot-bubble-user-ink)',
            }}
            title={
              hasText && !isRecording
                ? tx('发送 (Enter)', 'Send (Enter)')
                : isRecording
                ? tx('停止录音', 'Stop recording')
                : tx('语音听写 (⌘D)', 'Voice dictation (⌘D)')
            }
            aria-label={
              hasText && !isRecording
                ? tx('发送', 'Send')
                : isRecording
                ? tx('停止录音', 'Stop recording')
                : tx('语音听写', 'Voice dictation')
            }
          >
            {isRecording ? (
              <Square className="w-3 h-3 fill-current" />
            ) : hasText ? (
              <ArrowUp className="w-4 h-4 transition-transform duration-150 animate-rich-pop" strokeWidth={2.25} />
            ) : (
              <Mic className="w-4 h-4 transition-transform duration-150" strokeWidth={1.9} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});
