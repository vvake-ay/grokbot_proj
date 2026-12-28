import { useState } from 'react';
import { Check, Circle, ScanEye, SmilePlus } from 'lucide-react';
import { BotAvatar, ReactionPill } from '@grok-bot/design-system';
import { useLocale, type ApprovalRuleChoice, type Bot, type Message } from '@grok-bot/core';
import { ApprovalCard } from './ApprovalCard';
import { QUICK_EMOJIS, renderTextWithMentions } from '../utils/format';

export interface MessageBubbleProps {
  message: Message;
  bot: Bot;
  highlightedApprovalId: string | null;
  onResolveApproval: (decision: 'approve' | 'deny', ruleChoice?: ApprovalRuleChoice) => void;
  onToggleReaction: (emoji: string) => void;
  onSelectChoice: (optionId: string) => void;
}

export function MessageBubble({
  message,
  bot,
  highlightedApprovalId,
  onResolveApproval,
  onToggleReaction,
  onSelectChoice,
}: MessageBubbleProps) {
  const { tx, localize } = useLocale();
  const [hovered, setHovered] = useState(false);

  const isUser = message.kind === 'user';
  const showReactions = (message.reactions && message.reactions.length > 0) || false;

  const reactionBar = (
    <div
      className={`flex items-center gap-0.5 rounded-full px-1 py-0.5 transition-opacity duration-150 grok-popover-shadow ${
        hovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        backgroundColor: 'var(--grok-bot-bg-elevated)',
        border: '0.5px solid var(--grok-bot-border-default)',
      }}
    >
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onToggleReaction(emoji)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-[13px] transition-transform hover:scale-115 cursor-pointer"
          aria-label={tx(`添加反应 ${emoji}`, `Add reaction ${emoji}`)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col">
      {/* 居中时间分割 */}
      {message.groupDivider && (
        <div
          className="text-center text-[11.5px] font-medium my-4 select-none"
          style={{ color: 'var(--grok-bot-text-tertiary)' }}
        >
          {localize(message.groupDivider)}
        </div>
      )}

      {/* 系统消息 */}
      {message.kind === 'system' && (
        <div className="flex justify-center my-2 animate-entry-enter">
          <span
            className="text-[12px] px-3 py-1 rounded-full"
            style={{
              color: 'var(--grok-bot-text-tertiary)',
              backgroundColor: 'var(--grok-bot-bg-card)',
            }}
          >
            {message.text ? localize(message.text) : null}
          </span>
        </div>
      )}

      {/* User 消息气泡 */}
      {isUser && (
        <div
          className="flex flex-col items-end animate-message-land"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="flex items-center gap-2 max-w-[78%]">
            {reactionBar}
            <div
              className="rounded-[18px] px-4 py-2.5 text-[14px] leading-[20px] tracking-[-0.01em] whitespace-pre-wrap"
              style={{
                backgroundColor: 'var(--grok-bot-bubble-user)',
                color: 'var(--grok-bot-bubble-user-ink)',
              }}
            >
              {message.text ? localize(message.text) : null}
            </div>
          </div>
          {showReactions && (
            <div className="flex items-center gap-1 mt-1 pr-2">
              {message.reactions!.map((r) => (
                <ReactionPill
                  key={r.emoji}
                  emoji={r.emoji}
                  count={r.count}
                  active={r.byMe}
                  onClick={() => onToggleReaction(r.emoji)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Agent 消息气泡 */}
      {message.kind === 'agent' && (
        <div
          className="flex flex-col items-start animate-entry-enter"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="flex items-center gap-2 max-w-[78%]">
            <div
              className="rounded-[18px] px-4 py-2.5 text-[14px] leading-[20px] tracking-[-0.01em] whitespace-pre-wrap"
              style={{
                backgroundColor: 'var(--grok-bot-bubble-agent)',
                color: 'var(--grok-bot-text-primary)',
              }}
            >
              {message.text ? renderTextWithMentions(localize(message.text)) : null}
            </div>
            {reactionBar}
          </div>
          {showReactions && (
            <div className="flex items-center gap-1 mt-1 pl-2">
              {message.reactions!.map((r) => (
                <ReactionPill
                  key={r.emoji}
                  emoji={r.emoji}
                  count={r.count}
                  active={r.byMe}
                  onClick={() => onToggleReaction(r.emoji)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Screen Context 选区注入卡 */}
      {message.kind === 'screen_context' && message.screenContext && (
        <div className="flex justify-end animate-message-land">
          <div
            className="max-w-[74%] rounded-2xl p-3"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            }}
          >
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium mb-1.5" style={{ color: 'var(--grok-bot-text-accent)' }}>
              <ScanEye className="w-3.5 h-3.5 shrink-0" />
              <span>{localize(message.screenContext.sourceApp)}</span>
              <span style={{ color: 'var(--grok-bot-text-tertiary)' }}>· {localize(message.screenContext.regionLabel)}</span>
            </div>
            <p className="text-[12.5px] leading-relaxed font-mono" style={{ color: 'var(--grok-bot-text-secondary)' }}>
              “{localize(message.screenContext.excerpt)}”
            </p>
            {message.text && (
              <p className="mt-2 pt-2 text-[13.5px]" style={{ borderTop: '0.5px solid var(--grok-bot-border-default)', color: 'var(--grok-bot-text-primary)' }}>
                {localize(message.text)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Action Receipt 回执气泡 */}
      {message.kind === 'receipt' && (
        <div className="flex flex-col items-start animate-entry-enter">
          <div
            className="rounded-[18px] px-4 py-2.5 max-w-[78%]"
            style={{
              backgroundColor: 'var(--grok-bot-bubble-agent)',
              color: 'var(--grok-bot-text-primary)',
            }}
          >
            {message.text && (
              <div className="text-[13.5px] mb-1.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                {renderTextWithMentions(localize(message.text))}
              </div>
            )}
            <div className="flex flex-col gap-1">
              {message.receiptItems?.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 text-[13.5px] leading-[20px] animate-entry-enter"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  <Check
                    className="w-3.5 h-3.5 shrink-0 animate-receipt-check"
                    style={{
                      color: 'var(--grok-bot-text-success)',
                      animationDelay: `${idx * 70 + 40}ms`,
                    }}
                    strokeWidth={2.5}
                  />
                  <span>
                    <strong className="font-semibold">{localize(item.label)}</strong>
                    <span className="mx-1.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                      →
                    </span>
                    <span style={{ color: 'var(--grok-bot-text-secondary)' }}>{localize(item.detail)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Proactive List 主动倡议清单卡 */}
      {message.kind === 'proactive' && (
        <div className="flex flex-col items-start animate-entry-enter">
          <div
            className="w-full max-w-[400px] rounded-2xl overflow-hidden grok-approval-shadow"
            style={{ backgroundColor: 'var(--grok-bot-rich-surface)' }}
          >
            <div
              className="flex items-center gap-2 px-4 py-2.5"
              style={{ borderBottom: '0.5px solid var(--grok-bot-rich-hairline)' }}
            >
              <BotAvatar shape={bot.shape} color={bot.color} size={18} />
              <span className="text-[12.5px] font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                {bot.name}
              </span>
              <span className="text-[11.5px]" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                {localize(message.timestamp)}
              </span>
            </div>
            {message.text && (
              <div className="px-4 pt-2.5 pb-1 text-[13px]" style={{ color: 'var(--grok-bot-rich-ink-2)' }}>
                {localize(message.text)}
              </div>
            )}
            <div className="flex flex-col py-2 px-2">
              {message.proactiveItems?.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13.5px] animate-entry-enter"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  {item.checked ? (
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--grok-bot-text-success)',
                        color: '#ffffff',
                      }}
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--grok-bot-text-tertiary)' }} />
                  )}
                  <span style={{ color: 'var(--grok-bot-rich-ink)' }}>{localize(item.label)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Choice 多选澄清卡 */}
      {message.kind === 'choice' && message.choiceOptions && (
        <div className="flex flex-col items-start animate-entry-enter">
          <div
            className="w-full max-w-[440px] rounded-2xl p-4 grok-approval-shadow"
            style={{ backgroundColor: 'var(--grok-bot-rich-surface)' }}
          >
            {message.choicePrompt && (
              <div className="text-[13.5px] font-medium mb-2.5" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                {localize(message.choicePrompt)}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              {message.choiceOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectChoice(opt.id)}
                  className="flex items-start gap-2.5 text-left rounded-xl px-3 py-2.5 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: opt.selected ? 'var(--grok-bot-rich-accent-soft)' : 'var(--grok-bot-bg-card)',
                    border: opt.selected
                      ? '1px solid color-mix(in srgb, var(--grok-bot-rich-accent) 45%, transparent)'
                      : '0.5px solid var(--grok-bot-rich-hairline)',
                  }}
                >
                  <span
                    className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 border"
                    style={{
                      borderColor: opt.selected ? 'var(--grok-bot-rich-accent)' : 'var(--grok-bot-border-default)',
                      backgroundColor: opt.selected ? 'var(--grok-bot-rich-accent)' : 'transparent',
                      color: '#fff',
                    }}
                  >
                    {opt.selected && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                      {localize(opt.label)}
                    </span>
                    {opt.description && (
                      <span className="block text-[12px] mt-0.5 leading-snug" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                        {localize(opt.description)}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Needs your OK 审批卡 */}
      {message.kind === 'approval' && message.approval && (
        <div className="flex flex-col items-start">
          <ApprovalCard
            approval={message.approval}
            highlighted={highlightedApprovalId === message.approval.id}
            onResolve={onResolveApproval}
          />
        </div>
      )}
    </div>
  );
}

export { SmilePlus };
