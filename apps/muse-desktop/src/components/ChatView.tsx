import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  CalendarClock,
  Gift,
  Menu,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import {
  MUSE_ASSETS,
  MUSE_SPRING_POP,
  MuseAvatar,
  MusePillButton,
  MuseTypingDots,
  MuseWaveform,
  cn,
} from '@muse/design-system';
import { PodcastCard } from './PodcastCard';
import { SentinelApprovalCard } from './SentinelApprovalCard';
import { VmBrowserCard } from './VmBrowserCard';

export interface ChatViewProps {
  compact?: boolean;
  isSplit?: boolean;
  hideSideToggle?: boolean;
}

export function ChatView({
  compact = false,
  isSplit = false,
  hideSideToggle = false,
}: ChatViewProps) {
  const { tb, tx } = useMuseLocale();
  const messages = useMuseStore((s) => s.messages);
  const activeThreadId = useMuseStore((s) => s.activeThreadId);
  const threads = useMuseStore((s) => s.threads);
  const isThinking = useMuseStore((s) => s.isThinking);
  const composerDraft = useMuseStore((s) => s.composerDraft);
  const splitDraft = useMuseStore((s) => s.splitDraft);
  const voiceMode = useMuseStore((s) => s.voiceMode);
  const sideChatsOpen = useMuseStore((s) => s.sideChatsOpen);

  const setSideChatsOpen = useMuseStore((s) => s.setSideChatsOpen);
  const setInviteOpen = useMuseStore((s) => s.setInviteOpen);
  const setComposerDraft = useMuseStore((s) => s.setComposerDraft);
  const setSplitDraft = useMuseStore((s) => s.setSplitDraft);
  const setVoiceMode = useMuseStore((s) => s.setVoiceMode);
  const sendMessage = useMuseStore((s) => s.sendMessage);
  const triggerSuggestion = useMuseStore((s) => s.triggerSuggestion);
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const showToast = useMuseStore((s) => s.showToast);

  const [isMuted, setIsMuted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const threadMessages = messages.filter((m) => m.threadId === activeThreadId);
  const currentThread = threads.find((t) => t.id === activeThreadId);
  const draft = isSplit ? splitDraft : composerDraft;
  const setDraft = isSplit ? setSplitDraft : setComposerDraft;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [threadMessages.length, isThinking]);

  useEffect(() => {
    if (!voiceMode) setIsMuted(false);
  }, [voiceMode]);

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    sendMessage(trimmed, { threadId: activeThreadId, isSplit });
  };

  const avatarSize = voiceMode ? (compact ? 72 : 88) : compact ? 42 : 48;

  return (
    <div
      className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      {/* 顶部渐隐层与悬浮控制栏 */}
      <motion.div
        animate={{ height: voiceMode ? 178 : 96 }}
        transition={MUSE_SPRING_POP}
        className="muse-chat-top-fade pointer-events-none absolute inset-x-0 top-0 z-20"
      />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-4 pt-3.5">
        {/* 左上角 [≡ 聊天] */}
        <div className="pointer-events-auto">
          {!hideSideToggle && !sideChatsOpen && (
            <MusePillButton
              variant="glass"
              size="sm"
              onClick={() => setSideChatsOpen(true)}
            >
              <Menu className="h-3.5 w-3.5" strokeWidth={2} />
              <span>
                {currentThread && !currentThread.isMain
                  ? tb(currentThread.title)
                  : tx('聊天', 'Chat')}
              </span>
            </MusePillButton>
          )}
        </div>

        {/* 居中悬浮毛绒 Muse 头像 + 语音陪伴态平滑放大 */}
        <div className="pointer-events-auto flex flex-col items-center">
          <MuseAvatar
            size={avatarSize}
            showNameTag={!voiceMode}
            name="Muse"
            status={voiceMode && !isMuted ? 'listening' : isThinking ? 'thinking' : 'idle'}
          />

          <AnimatePresence>
            {voiceMode && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.9 }}
                transition={MUSE_SPRING_POP}
                className="muse-glass-pill mt-2.5 flex items-center gap-2 rounded-full px-3 py-1.5"
              >
                <MuseWaveform
                  active={!isMuted}
                  color={isMuted ? 'var(--muse-text-tertiary)' : 'var(--muse-accent)'}
                />
                <span
                  className="text-[11.5px] font-medium whitespace-nowrap"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  {isMuted ? tx('已静音', 'Muted') : tx('语音通话中', 'Voice active')}
                </span>
                <span
                  className="h-3.5 w-px"
                  style={{ backgroundColor: 'var(--muse-border-default)' }}
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}
                  title={isMuted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}
                  className="muse-hover-surface flex h-6 w-6 cursor-pointer items-center justify-center rounded-full"
                  style={{
                    color: isMuted ? 'var(--muse-danger)' : 'var(--muse-text-primary)',
                  }}
                >
                  {isMuted ? (
                    <MicOff className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <Mic className="h-3.5 w-3.5" strokeWidth={2} />
                  )}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setVoiceMode(false)}
                  aria-label={tx('挂断语音', 'End voice call')}
                  title={tx('挂断语音', 'End voice call')}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: 'var(--muse-danger)' }}
                >
                  <PhoneOff className="h-3.5 w-3.5" strokeWidth={2} />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 右上角 [📞] [🎁 邀请] */}
        <div className="pointer-events-auto flex items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.92 }}
            transition={MUSE_SPRING_POP}
            onClick={() => setVoiceMode(!voiceMode)}
            aria-label={voiceMode ? tx('挂断语音通话', 'End voice call') : tx('语音通话', 'Voice call')}
            aria-pressed={voiceMode}
            title={voiceMode ? tx('挂断语音通话', 'End voice call') : tx('语音通话', 'Voice call')}
            className="muse-glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: voiceMode ? 'var(--muse-danger)' : undefined,
              color: voiceMode ? '#ffffff' : 'var(--muse-text-primary)',
            }}
          >
            {voiceMode ? (
              <PhoneOff className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Phone className="h-3.5 w-3.5" strokeWidth={1.9} />
            )}
          </motion.button>

          <MusePillButton
            variant="glass"
            size="sm"
            onClick={() => setInviteOpen(true)}
            className={compact ? 'px-2.5' : undefined}
          >
            <Gift className="h-3.5 w-3.5" strokeWidth={1.9} />
            {!compact && <span>{tx('邀请', 'Invite')}</span>}
          </MusePillButton>
        </div>
      </header>

      {/* 消息滚动区 */}
      <motion.div
        ref={scrollRef}
        animate={{ paddingTop: voiceMode ? 176 : 104 }}
        transition={MUSE_SPRING_POP}
        className="muse-scroll flex-1 overflow-y-auto px-5 pb-28"
      >
        <div
          className={cn(
            'mx-auto flex flex-col gap-4',
            compact || isSplit ? 'max-w-[520px]' : 'max-w-[660px]'
          )}
        >
          {threadMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={MUSE_SPRING_POP}
              className="flex flex-col gap-2"
            >
              {msg.groupTime && (
                <div
                  className="my-2 text-center text-[11.5px] font-medium tabular-nums"
                  style={{ color: 'var(--muse-text-tertiary)' }}
                >
                  {msg.groupTime}
                </div>
              )}

              {/* 用户消息气泡 */}
              {msg.kind === 'user' && msg.text && (
                <div className="flex justify-end">
                  <div
                    className="max-w-[82%] rounded-[20px] px-4 py-2.5 text-[14px] leading-relaxed"
                    style={{
                      backgroundColor: 'var(--muse-accent)',
                      color: 'var(--muse-accent-on)',
                    }}
                  >
                    {tb(msg.text)}
                  </div>
                </div>
              )}

              {/* 播客卡片 */}
              {msg.kind === 'podcast' && msg.podcast && (
                <div className="flex justify-start">
                  <PodcastCard podcast={msg.podcast} />
                </div>
              )}

              {/* VM 实时浏览器卡片 */}
              {msg.kind === 'vm_browser' && msg.vmBrowser && (
                <div className="flex justify-start">
                  <VmBrowserCard vm={msg.vmBrowser} />
                </div>
              )}

              {/* Sentinel 审批卡片 */}
              {msg.kind === 'approval' && msg.approval && (
                <div className="flex justify-start">
                  <SentinelApprovalCard approval={msg.approval} />
                </div>
              )}

              {/* 定时排期确认 */}
              {msg.kind === 'schedule_confirm' && (
                <div className="flex justify-start">
                  <div
                    className="max-w-[460px] rounded-[22px] border p-4"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                      boxShadow: 'var(--muse-shadow-card)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-[12px] font-medium"
                      style={{ color: 'var(--muse-success)' }}
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>{msg.title ? tb(msg.title) : ''}</span>
                    </div>
                    {msg.text && (
                      <p
                        className="mt-1.5 text-[13.5px] leading-relaxed"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {tb(msg.text)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* 生成图片卡片 */}
              {msg.kind === 'image' && msg.image && (
                <div className="flex justify-start">
                  <div
                    className="max-w-[360px] overflow-hidden rounded-[22px]"
                    style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                  >
                    <img
                      src={
                        msg.image.assetKey === 'myth'
                          ? MUSE_ASSETS.mythFeed
                          : MUSE_ASSETS.shalottCover
                      }
                      alt={tb(msg.image.title)}
                      className="aspect-square w-full object-cover"
                    />
                    <div className="p-3.5">
                      <p
                        className="text-[13.5px] font-medium"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(msg.image.title)}
                      </p>
                      {msg.text && (
                        <p
                          className="mt-1 text-[12px] leading-relaxed"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(msg.text)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 空间创建确认卡 */}
              {msg.kind === 'space_card' && msg.spaceCard && (
                <div className="flex justify-start">
                  <div
                    className="w-full max-w-[460px] rounded-[22px] p-4"
                    style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                  >
                    {msg.text && (
                      <p
                        className="text-[14px] leading-relaxed"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(msg.text)}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSpaceId(msg.spaceCard!.spaceId);
                        setActiveTab('library');
                      }}
                      className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm"
                      style={{
                        backgroundColor: 'var(--muse-bg-card)',
                        borderColor: 'var(--muse-border-default)',
                      }}
                    >
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-[20px]"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        {msg.spaceCard.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-[13.5px] font-semibold"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          {tb(msg.spaceCard.title)}
                        </p>
                        <p
                          className="text-[12px]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(msg.spaceCard.subtitle)}
                        </p>
                      </div>
                      <Sparkles
                        className="h-4 w-4 shrink-0"
                        style={{ color: 'var(--muse-accent-text)' }}
                      />
                    </button>
                  </div>
                </div>
              )}

              {/* 普通助手气泡 / 小贴士气泡（含虚线建议条） */}
              {(msg.kind === 'assistant' || msg.kind === 'tip') && (
                <div className="flex justify-start">
                  <div
                    className="w-full max-w-[540px] rounded-[22px] px-4 py-3.5"
                    style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                  >
                    {msg.title && (
                      <h4
                        className="mb-1.5 flex items-center gap-1.5 text-[14.5px] font-semibold"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {msg.emoji && <span>{msg.emoji}</span>}
                        <span>{tb(msg.title)}</span>
                      </h4>
                    )}
                    {msg.text && (
                      <p
                        className="whitespace-pre-line text-[14px] leading-[1.6]"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(msg.text)}
                      </p>
                    )}

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-3 flex flex-col gap-2">
                        {msg.suggestions.map((sug) => (
                          <button
                            key={sug.id}
                            type="button"
                            onClick={() => triggerSuggestion(sug, activeThreadId)}
                            className="muse-dashed-suggestion group flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-[13.5px] leading-snug"
                          >
                            <span className="min-w-0 flex-1">{tb(sug.label)}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform duration-150 group-hover:translate-x-1 group-hover:opacity-90"
                              strokeWidth={2}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          <AnimatePresence>
            {isThinking && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.94 }}
                transition={{ duration: 0.16 }}
                className="flex justify-start"
              >
                <div
                  className="inline-flex items-center gap-2 rounded-[22px] px-4 py-3"
                  style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                >
                  <MuseTypingDots />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* 底部渐隐遮罩 + 悬浮胶囊输入框 */}
      <div className="muse-chat-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[96px]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-4 pb-4">
        <div
          className={cn(
            'muse-composer-shell pointer-events-auto mx-auto flex items-center gap-2 px-3 py-2',
            compact || isSplit ? 'max-w-[520px]' : 'max-w-[660px]'
          )}
        >
          <button
            type="button"
            title={tx('添加附件或工具', 'Add attachment or tool')}
            aria-label={tx('添加附件或工具', 'Add attachment or tool')}
            onClick={() =>
              showToast(tx('已打开附件与工具快捷面板', 'Attachment picker ready'))
            }
            className="muse-hover-surface flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </button>

          {voiceMode ? (
            <div className="flex flex-1 items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2.5">
                <MuseWaveform
                  active={!isMuted}
                  color={isMuted ? 'var(--muse-text-tertiary)' : 'var(--muse-accent)'}
                />
                <span className="text-[13px]" style={{ color: 'var(--muse-text-secondary)' }}>
                  {isMuted ? tx('麦克风已静音', 'Microphone muted') : tx('正在聆听语音…', 'Listening…')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVoiceMode(false)}
                className="cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--muse-bg-bubble)',
                  color: 'var(--muse-text-primary)',
                }}
              >
                {tx('结束', 'Done')}
              </button>
            </div>
          ) : (
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={tx('消息', 'Message')}
              className="min-w-0 flex-1 bg-transparent py-1 text-[14.5px] outline-none placeholder:opacity-55"
              style={{ color: 'var(--muse-text-primary)' }}
            />
          )}

          <button
            type="button"
            title={tx('语音模式', 'Voice mode')}
            aria-label={tx('语音模式', 'Voice mode')}
            onClick={() => setVoiceMode(!voiceMode)}
            className="muse-hover-surface flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
            style={{
              color: voiceMode ? 'var(--muse-accent)' : 'var(--muse-text-primary)',
            }}
          >
            <Mic className="h-[18px] w-[18px]" strokeWidth={1.85} />
          </button>

          <AnimatePresence initial={false}>
            {draft.trim().length > 0 && (
              <motion.button
                key="send-btn"
                type="button"
                title={tx('发送', 'Send')}
                aria-label={tx('发送', 'Send')}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                whileTap={{ scale: 0.88 }}
                transition={MUSE_SPRING_POP}
                onClick={handleSubmit}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--muse-accent)',
                  color: 'var(--muse-accent-on)',
                }}
              >
                <ArrowUp className="h-[16px] w-[16px]" strokeWidth={2.3} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
