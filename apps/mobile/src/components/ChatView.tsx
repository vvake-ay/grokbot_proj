import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Pin,
  PinOff,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useGrokBotStore, useLocale, type Message } from '@grok-bot/core';
import {
  BotAvatar,
  GROK_SPRING_SHEET,
  ReactionPill,
  TypingDots,
} from '@grok-bot/design-system';
import { MobileApprovalCard } from './MobileApprovalCard';
import { MobileComposer } from './MobileComposer';

export interface ChatViewProps {
  botId: string;
  onBack: () => void;
  onToast: (text: string) => void;
}

const QUICK_REACTIONS = ['👍', '❤️', '✨', '🔥', '👀'] as const;

/** 渲染带 @Mention 高亮的消息文本 */
function RichMessageText({ text, isUser }: { text: string; isUser: boolean }) {
  const parts = text.split(/(@[A-Za-z][A-Za-z0-9]*(?:\sBot)?)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('@')) {
          return (
            <span
              key={idx}
              className="mx-0.5 inline-flex items-center rounded-[5px] px-1.5 py-[1px] font-medium"
              style={{
                backgroundColor: isUser
                  ? 'rgba(128,128,128,0.28)'
                  : 'var(--grok-bot-rich-accent-soft)',
                color: isUser
                  ? 'inherit'
                  : 'var(--grok-bot-text-accent)',
              }}
            >
              {part}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

export function ChatView({ botId, onBack, onToast }: ChatViewProps) {
  const { tx, localize } = useLocale();
  const bots = useGrokBotStore((s) => s.bots);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const cloud = useGrokBotStore((s) => s.cloudComputer);
  const highlightedApprovalId = useGrokBotStore((s) => s.highlightedApprovalId);
  const setHighlightedApprovalId = useGrokBotStore((s) => s.setHighlightedApprovalId);
  const sendMessage = useGrokBotStore((s) => s.sendMessage);
  const resolveApproval = useGrokBotStore((s) => s.resolveApproval);
  const toggleReaction = useGrokBotStore((s) => s.toggleReaction);
  const selectChoiceOption = useGrokBotStore((s) => s.selectChoiceOption);
  const setMobileCloudDetent = useGrokBotStore((s) => s.setMobileCloudDetent);
  const togglePinBot = useGrokBotStore((s) => s.togglePinBot);
  const toggleMuteBot = useGrokBotStore((s) => s.toggleMuteBot);
  const clearBotMemory = useGrokBotStore((s) => s.clearBotMemory);

  const bot = useMemo(
    () => bots.find((b) => b.id === botId) ?? bots[0],
    [bots, botId],
  );
  const messages = useMemo(
    () => (bot ? messagesByBot[bot.id] ?? [] : []),
    [bot, messagesByBot],
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const edgeTouchStartX = useRef<number | null>(null);
  const [reactionTargetId, setReactionTargetId] = useState<string | null>(null);
  const [botInfoOpen, setBotInfoOpen] = useState(false);

  // 切换到新 Bot 或新消息进来时滚到底部
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (highlightedApprovalId) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [bot?.id, messages.length, highlightedApprovalId]);

  // 推送直达：定位并脉冲高亮指定审批卡
  useEffect(() => {
    if (!highlightedApprovalId) return;
    const timer = window.setTimeout(() => {
      const container = scrollRef.current;
      const target = document.getElementById(`approval-${highlightedApprovalId}`);
      if (container && target) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const nextTop =
          container.scrollTop +
          (targetRect.top - containerRect.top) -
          (container.clientHeight - targetRect.height) / 2;
        container.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
      }
    }, 180);
    const clearTimer = window.setTimeout(() => {
      setHighlightedApprovalId(null);
    }, 2200);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightedApprovalId, setHighlightedApprovalId]);

  if (!bot) return null;

  const isWorking = bot.status === 'working';
  const showMiniCloudPill = isWorking || cloud.inControl;

  const renderMessage = (msg: Message) => {
    const isReactionOpen = reactionTargetId === msg.id;

    return (
      <div key={msg.id} className="animate-entry-enter flex w-full flex-col">
        {msg.groupDivider && (
          <div
            className="my-3 text-center text-[11.5px] font-medium"
            style={{ color: 'var(--mobile-phone-muted)' }}
          >
            {localize(msg.groupDivider)}
          </div>
        )}

        {msg.kind === 'system' && (
          <div className="my-2 flex justify-center">
            <span
              className="max-w-[90%] rounded-full px-3 py-1 text-center text-[11.5px] leading-[15px]"
              style={{
                backgroundColor: 'var(--mobile-phone-control-bg)',
                color: 'var(--mobile-phone-muted)',
              }}
            >
              {localize(msg.text ?? '')}
            </span>
          </div>
        )}

        {msg.kind === 'user' && (
          <div className="relative mb-3 flex flex-col items-end">
            <div
              onClick={() => setReactionTargetId(isReactionOpen ? null : msg.id)}
              className="relative max-w-[82%] cursor-pointer rounded-[18px] rounded-br-[6px] px-3.5 py-2.5 text-[14.5px] leading-[20.5px] tracking-[-0.01em]"
              style={{
                backgroundColor: 'var(--grok-bot-bubble-user)',
                color: 'var(--grok-bot-bubble-user-ink)',
              }}
            >
              <RichMessageText text={localize(msg.text ?? '')} isUser />
              {msg.reactions && msg.reactions.length > 0 && (
                <div className="absolute right-[10px] top-[calc(100%-7px)] flex gap-1">
                  {msg.reactions.map((r) => (
                    <ReactionPill
                      key={r.emoji}
                      emoji={r.emoji}
                      count={r.count}
                      active={r.byMe}
                      onClick={() => toggleReaction(bot.id, msg.id, r.emoji)}
                    />
                  ))}
                </div>
              )}
            </div>
            {msg.reactions && msg.reactions.length > 0 && <div className="h-[10px]" />}
          </div>
        )}

        {msg.kind === 'agent' && (
          <div className="relative mb-3 flex flex-col items-start">
            <div
              onClick={() => setReactionTargetId(isReactionOpen ? null : msg.id)}
              className="animate-message-land relative max-w-[86%] cursor-pointer rounded-[18px] rounded-bl-[6px] px-3.5 py-2.5 text-[14.5px] leading-[20.5px] tracking-[-0.01em]"
              style={{
                backgroundColor: 'var(--mobile-phone-bubble-bg)',
                border: '0.5px solid var(--mobile-phone-bubble-border)',
                color: 'var(--mobile-phone-text)',
              }}
            >
              <RichMessageText text={localize(msg.text ?? '')} isUser={false} />
              {msg.reactions && msg.reactions.length > 0 && (
                <div className="absolute left-[10px] top-[calc(100%-7px)] flex gap-1">
                  {msg.reactions.map((r) => (
                    <ReactionPill
                      key={r.emoji}
                      emoji={r.emoji}
                      count={r.count}
                      active={r.byMe}
                      onClick={() => toggleReaction(bot.id, msg.id, r.emoji)}
                    />
                  ))}
                </div>
              )}
            </div>
            {msg.reactions && msg.reactions.length > 0 && <div className="h-[10px]" />}
          </div>
        )}

        {msg.kind === 'receipt' && (
          <div className="mb-3 flex flex-col items-start">
            <div
              className="max-w-[88%] rounded-[16px] px-3.5 py-2.5 text-[13.5px] leading-[19px]"
              style={{
                backgroundColor: 'var(--mobile-phone-bubble-bg)',
                border: '0.5px solid var(--mobile-phone-bubble-border)',
                color: 'var(--mobile-phone-text)',
              }}
            >
              {msg.text && <p className="mb-2">{localize(msg.text)}</p>}
              <ul className="space-y-1.5">
                {(msg.receiptItems ?? []).map((item) => (
                  <li key={item.id} className="flex items-start gap-2 text-[13px]">
                    <span
                      className="animate-receipt-check mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--grok-bot-rich-success-soft)',
                        color: 'var(--grok-bot-rich-success-ink)',
                      }}
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                    <span className="min-w-0">
                      <span className="font-medium">{localize(item.label)}</span>
                      <span style={{ color: 'var(--mobile-phone-muted)' }}> → {localize(item.detail)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {msg.kind === 'proactive' && (
          <div className="mb-3 flex flex-col items-start">
            <div
              className="mobile-card-surface w-full max-w-[90%] rounded-[16px] p-3.5"
            >
              <p
                className="mb-2 text-[13px] font-medium"
                style={{ color: 'var(--grok-bot-text-primary)' }}
              >
                {localize(msg.text ?? '')}
              </p>
              <ul className="space-y-1.5">
                {(msg.proactiveItems ?? []).map((item) => (
                  <li key={item.id} className="flex items-center gap-2 text-[13px]">
                    <span
                      className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[5px]"
                      style={{
                        backgroundColor: item.checked
                          ? 'var(--grok-bot-fill-emphasis)'
                          : 'var(--mobile-phone-control-bg)',
                        color: 'var(--grok-bot-bubble-user-ink)',
                      }}
                    >
                      {item.checked && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span style={{ color: 'var(--grok-bot-text-secondary)' }}>
                      {localize(item.label)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {msg.kind === 'choice' && (
          <div className="mb-3 flex flex-col items-start">
            <div className="mobile-card-surface w-full max-w-[92%] rounded-[16px] p-3.5">
              {msg.choicePrompt && (
                <p
                  className="mb-2.5 text-[13.5px] font-medium leading-[19px]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                >
                  {localize(msg.choicePrompt)}
                </p>
              )}
              <div className="flex flex-col gap-1.5">
                {(msg.choiceOptions ?? []).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectChoiceOption(bot.id, msg.id, opt.id)}
                    className="press-scale-card flex w-full items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-colors"
                    style={{
                      backgroundColor: opt.selected
                        ? 'var(--grok-bot-bg-active)'
                        : 'var(--mobile-phone-bg)',
                      border: opt.selected
                        ? '1px solid var(--grok-bot-fill-emphasis)'
                        : '0.5px solid var(--grok-bot-border-default)',
                    }}
                  >
                    <span
                      className="mt-0.5 flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: opt.selected
                          ? 'var(--grok-bot-fill-emphasis)'
                          : 'transparent',
                        border: opt.selected
                          ? 'none'
                          : '1.5px solid var(--mobile-phone-dot)',
                        color: 'var(--grok-bot-bubble-user-ink)',
                      }}
                    >
                      {opt.selected && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className="block text-[13px] font-medium leading-[17px]"
                        style={{ color: 'var(--grok-bot-text-primary)' }}
                      >
                        {localize(opt.label)}
                      </span>
                      {opt.description && (
                        <span
                          className="mt-0.5 block text-[11.5px] leading-[15px]"
                          style={{ color: 'var(--mobile-phone-muted)' }}
                        >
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

        {msg.kind === 'screen_context' && msg.screenContext && (
          <div className="mb-3 flex flex-col items-end">
            <div
              className="max-w-[84%] rounded-[14px] px-3 py-2.5"
              style={{
                backgroundColor: 'var(--mobile-phone-control-bg)',
                border: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: 'var(--mobile-phone-muted)' }}
              >
                {msg.screenContext.sourceApp} · {localize(msg.screenContext.regionLabel)}
              </div>
              <p
                className="mt-1 text-[12.5px] leading-[17px]"
                style={{ color: 'var(--grok-bot-text-primary)' }}
              >
                {localize(msg.screenContext.excerpt)}
              </p>
            </div>
          </div>
        )}

        {msg.kind === 'approval' && msg.approval && (
          <div className="mb-3.5 flex flex-col items-start">
            <MobileApprovalCard
              approval={msg.approval}
              highlighted={highlightedApprovalId === msg.approval.id}
              onToast={onToast}
              onResolve={(decision, ruleChoice) => {
                resolveApproval(bot.id, msg.id, decision, ruleChoice);
                onToast(
                  decision === 'approve'
                    ? tx(
                        `已批准 · ${localize(msg.approval?.title ?? '')}`,
                        `Approved · ${msg.approval?.title ?? ''}`,
                      )
                    : tx(
                        `已拒绝 · ${localize(msg.approval?.title ?? '')}`,
                        `Discarded · ${msg.approval?.title ?? ''}`,
                      ),
                );
              }}
            />
          </div>
        )}

        {/* 紧凑 Emoji 反应选择器 */}
        <AnimatePresence>
          {isReactionOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -4 }}
              transition={{ duration: 0.14 }}
              className={`mb-2.5 flex w-fit items-center gap-1 rounded-full px-2 py-1 ${
                msg.kind === 'user' ? 'self-end' : 'self-start'
              } grok-popover-shadow`}
              style={{
                backgroundColor: 'var(--grok-bot-bg-elevated)',
                border: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    toggleReaction(bot.id, msg.id, emoji);
                    setReactionTargetId(null);
                  }}
                  className="press-scale-btn flex h-[28px] w-[28px] items-center justify-center rounded-full text-[15px] hover:bg-[var(--grok-bot-bg-hover)]"
                >
                  {emoji}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div
      className="relative flex h-full w-full min-w-0 flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--mobile-phone-bg)' }}
      onTouchStart={(e) => {
        const x = e.touches[0]?.clientX ?? 999;
        edgeTouchStartX.current = x <= 26 ? x : null;
      }}
      onTouchEnd={(e) => {
        if (edgeTouchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? 0;
        if (endX - edgeTouchStartX.current > 68) {
          onBack();
        }
        edgeTouchStartX.current = null;
      }}
    >
      {/* 悬浮液态毛玻璃顶部导航栏（绝对悬浮在消息流之上！） */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[54px] items-center justify-between gap-2 px-3.5 pt-1">
        {/* 左侧 `<` 返回圆钮 */}
        <button
          type="button"
          aria-label={tx('返回助手列表', 'Back to Bots')}
          onClick={onBack}
          className="ios-glass press-scale-btn pointer-events-auto flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          <ChevronLeft size={20} strokeWidth={2} className="-ml-0.5" />
        </button>

        {/* 居中 Bot 名称胶囊 */}
        <button
          type="button"
          onClick={() => setBotInfoOpen(true)}
          className="ios-glass press-scale-btn pointer-events-auto flex h-[36px] min-w-0 max-w-[66%] items-center gap-2 rounded-full pl-1.5 pr-3.5"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          <BotAvatar
            shape={bot.shape}
            color={bot.color}
            size={24}
            working={isWorking}
          />
          <span className="truncate text-[14.5px] font-semibold tracking-[-0.015em]">
            {bot.name}
          </span>
        </button>

        {/* 右侧 Monitor 云电脑圆钮 */}
        <button
          type="button"
          aria-label={tx('打开云端电脑', 'Open Cloud Computer')}
          onClick={() => setMobileCloudDetent('half')}
          className="ios-glass press-scale-btn pointer-events-auto relative flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          <Monitor size={17} strokeWidth={1.85} />
          {(isWorking || cloud.inControl) && (
            <span
              aria-hidden="true"
              className="animate-breathe absolute right-[5px] top-[5px] h-[7px] w-[7px] rounded-full"
              style={{
                backgroundColor: cloud.inControl
                  ? 'var(--grok-bot-text-warning)'
                  : 'var(--mobile-phone-dot-active)',
                boxShadow: '0 0 0 1.5px var(--mobile-phone-bg)',
              }}
            />
          )}
        </button>
      </header>

      {/* 迷你 Cloud 状态胶囊（仅活跃执行或接管中浮现） */}
      <AnimatePresence>
        {showMiniCloudPill && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-x-0 top-[56px] z-20 flex justify-center px-4"
          >
            <button
              type="button"
              onClick={() => setMobileCloudDetent('half')}
              className="press-scale-btn pointer-events-auto inline-flex h-[26px] max-w-[85%] items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium backdrop-blur-xl"
              style={{
                backgroundColor: cloud.inControl
                  ? 'color-mix(in srgb, var(--grok-bot-text-warning) 16%, var(--mobile-phone-bg))'
                  : 'color-mix(in srgb, var(--mobile-phone-dot-active) 14%, var(--mobile-phone-bg))',
                color: cloud.inControl
                  ? 'var(--grok-bot-text-warning)'
                  : 'var(--mobile-phone-dot-active)',
                border: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              <span className="animate-breathe h-[6px] w-[6px] shrink-0 rounded-full bg-current" />
              <span className="truncate">
                {cloud.inControl
                  ? tx('人工接管中 · 点击打开', "You're in control · Tap to open")
                  : tx(
                      `执行中 · ${localize(bot.workingLabel ?? 'Cloud Computer')}`,
                      `Working · ${bot.workingLabel ?? 'Cloud Computer'}`,
                    )}
              </span>
              <ChevronRight size={12} strokeWidth={2.2} className="shrink-0" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 主滚动消息流（顶部留白让消息滚入 .ios-glass 顶栏下方透出折射） */}
      <div
        ref={scrollRef}
        onClick={() => {
          if (reactionTargetId) setReactionTargetId(null);
        }}
        className={`mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3.5 pb-[106px] ${
          showMiniCloudPill ? 'pt-[102px]' : 'pt-[66px]'
        }`}
        style={{ overscrollBehavior: 'contain' }}
      >
        {/* 留出轻头部背景使首屏审批卡视觉落位对齐官方样机 */}
        {messages.map(renderMessage)}

        {isWorking && (
          <div className="mb-3 flex items-start">
            <div
              className="rounded-[18px] rounded-bl-[6px] px-3.5 py-2.5"
              style={{
                backgroundColor: 'var(--mobile-phone-bubble-bg)',
                border: '0.5px solid var(--mobile-phone-bubble-border)',
              }}
            >
              <TypingDots
                label={
                  bot.workingLabel
                    ? localize(bot.workingLabel)
                    : tx('思考中', 'Thinking')
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* 底部悬浮输入胶囊 */}
      <MobileComposer
        botId={bot.id}
        botName={bot.name}
        onToast={onToast}
        onOpenCloud={() => setMobileCloudDetent('half')}
        onSend={(text, mentions) => sendMessage(bot.id, text, { mentions })}
        onTriggerApproval={() =>
          sendMessage(
            bot.id,
            tx(
              '起草并发送这批跟进邮件',
              'Draft and send the follow-up email batch',
            ),
            {
              forceApproval: true,
              approvalCategory: 'send',
            },
          )
        }
      />

      {/* Bot 详情 / 记忆 / 静音 Bottom Sheet */}
      <AnimatePresence>
        {botInfoOpen && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setBotInfoOpen(false)}
              className="absolute inset-0 bg-black/32 backdrop-blur-[2px]"
            />

            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={tx(`${bot.name} 详情`, `${bot.name} details`)}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={GROK_SPRING_SHEET}
              className="relative z-10 flex max-h-[78%] flex-col rounded-t-[26px] px-4 pb-6 pt-2.5 shadow-2xl"
              style={{
                backgroundColor: 'var(--grok-bot-bg-elevated)',
                borderTop: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              <div className="mb-2 flex justify-center">
                <div
                  className="h-[5px] w-[36px] rounded-full"
                  style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
                />
              </div>

              <div className="flex items-start justify-between gap-3 pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <BotAvatar shape={bot.shape} color={bot.color} size={46} working={isWorking} />
                  <div className="min-w-0">
                    <h2
                      className="truncate text-[17px] font-semibold"
                      style={{ color: 'var(--grok-bot-text-primary)' }}
                    >
                      {bot.name}
                    </h2>
                    <p className="truncate text-[12.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                      {localize(bot.role)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={tx('关闭', 'Close')}
                  onClick={() => setBotInfoOpen(false)}
                  className="press-scale-btn flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--mobile-phone-control-text)',
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              {/* 快捷开关按钮 */}
              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    togglePinBot(bot.id);
                    onToast(
                      bot.pinned
                        ? tx(`已取消置顶 ${bot.name}`, `Unpinned ${bot.name}`)
                        : tx(`已置顶 ${bot.name}`, `Pinned ${bot.name}`),
                    );
                  }}
                  className="press-scale-btn flex h-[38px] items-center justify-center gap-1.5 rounded-full text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--grok-bot-text-primary)',
                  }}
                >
                  {bot.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                  <span>{bot.pinned ? tx('取消置顶', 'Unpin') : tx('置顶', 'Pin')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleMuteBot(bot.id);
                    onToast(
                      bot.muted
                        ? tx(`已取消静音 ${bot.name}`, `Unmuted ${bot.name}`)
                        : tx(`已静音 ${bot.name}`, `Muted ${bot.name}`),
                    );
                  }}
                  className="press-scale-btn flex h-[38px] items-center justify-center gap-1.5 rounded-full text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--grok-bot-text-primary)',
                  }}
                >
                  {bot.muted ? <Volume2 size={14} /> : <BellOff size={14} />}
                  <span>{bot.muted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}</span>
                </button>
              </div>

              {/* 记忆条目 */}
              <div className="mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto">
                <h3
                  className="mb-2 text-[12px] font-medium"
                  style={{ color: 'var(--mobile-phone-section-label)' }}
                >
                  {tx(`记忆 (${bot.memoryNotes.length})`, `Memory (${bot.memoryNotes.length})`)}
                </h3>
                <div
                  className="overflow-hidden rounded-[14px]"
                  style={{
                    backgroundColor: 'var(--mobile-phone-bg)',
                    border: '0.5px solid var(--grok-bot-border-default)',
                  }}
                >
                  {bot.memoryNotes.length === 0 ? (
                    <div className="px-3.5 py-4 text-center text-[12.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                      {tx('暂无已保存记忆', 'No saved notes')}
                    </div>
                  ) : (
                    bot.memoryNotes.map((note, idx) => (
                      <div key={idx}>
                        <div className="flex items-start justify-between gap-2 px-3.5 py-2.5">
                          <p
                            className="text-[12.5px] leading-[17px]"
                            style={{ color: 'var(--grok-bot-text-secondary)' }}
                          >
                            {localize(note)}
                          </p>
                          <button
                            type="button"
                            aria-label={tx('移除记忆条目', 'Remove memory note')}
                            onClick={() => {
                              clearBotMemory(bot.id, idx);
                              onToast(tx('已移除记忆条目', 'Memory note removed'));
                            }}
                            className="press-scale-btn shrink-0 p-1"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        {idx < bot.memoryNotes.length - 1 && (
                          <div className="mx-3.5 h-[0.5px]" style={{ backgroundColor: 'var(--mobile-phone-row-border)' }} />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
