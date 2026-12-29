import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Gift,
  Globe,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  formatDuration,
  useMuseLocale,
  useMuseStore,
  type MuseMessage,
} from '@muse/core';
import {
  MUSE_ASSETS,
  MUSE_SPRING_DRAWER,
  MUSE_SPRING_POP,
  MuseAvatar,
  MusePillButton,
  MuseTypingDots,
  MuseWaveform,
  cn,
} from '@muse/design-system';
import { MobileTopHeader } from './MobileTopHeader';

export interface MobileChatViewProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
  onOpenSpace: (spaceId: string) => void;
}

const COVER_MAP = {
  shalott: MUSE_ASSETS.shalottCover,
  myth: MUSE_ASSETS.mythFeed,
  connect: MUSE_ASSETS.connectHero,
} as const;

export function MobileChatView({
  onOpenDrawer,
  onOpenStatus,
  onOpenSpace,
}: MobileChatViewProps) {
  const { tx, tb } = useMuseLocale();
  const activeThreadId = useMuseStore((s) => s.activeThreadId);
  const messages = useMuseStore((s) => s.messages);
  const isThinking = useMuseStore((s) => s.isThinking);
  const composerDraft = useMuseStore((s) => s.composerDraft);
  const voiceMode = useMuseStore((s) => s.voiceMode);
  const podcastPlayer = useMuseStore((s) => s.podcastPlayer);

  const setComposerDraft = useMuseStore((s) => s.setComposerDraft);
  const setVoiceMode = useMuseStore((s) => s.setVoiceMode);
  const setInviteOpen = useMuseStore((s) => s.setInviteOpen);
  const sendMessage = useMuseStore((s) => s.sendMessage);
  const triggerSuggestion = useMuseStore((s) => s.triggerSuggestion);
  const resolveApproval = useMuseStore((s) => s.resolveApproval);
  const togglePodcastPlay = useMuseStore((s) => s.togglePodcastPlay);
  const seekPodcast = useMuseStore((s) => s.seekPodcast);
  const skipPodcast = useMuseStore((s) => s.skipPodcast);
  const cyclePodcastSpeed = useMuseStore((s) => s.cyclePodcastSpeed);
  const triggerDemoScenario = useMuseStore((s) => s.triggerDemoScenario);
  const createSideChat = useMuseStore((s) => s.createSideChat);
  const showToast = useMuseStore((s) => s.showToast);

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceExpanded, setVoiceExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const threadMessages = useMemo(
    () => messages.filter((m) => m.threadId === activeThreadId),
    [messages, activeThreadId]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [threadMessages.length, isThinking, activeThreadId]);

  useEffect(() => {
    if (!voiceMode) {
      setVoiceMuted(false);
      setVoiceExpanded(false);
    }
  }, [voiceMode]);

  const handleSend = () => {
    if (!composerDraft.trim()) return;
    sendMessage(composerDraft, { threadId: activeThreadId });
  };

  const handleCopyPrompt = async (prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // 忽略受限剪贴板环境
    }
    showToast(tx('已复制提示词', 'Prompt copied'));
  };

  const avatarStatus = voiceMode ? 'listening' : isThinking ? 'thinking' : 'idle';

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* 顶部悬浮栏：左 `=` | 中大头像+名牌 | 右 `[📞 | 🎁]` 或 Voice Mode 三键竖向胶囊 */}
      <MobileTopHeader
        onOpenDrawer={onOpenDrawer}
        onOpenStatus={onOpenStatus}
        avatarStatus={avatarStatus}
        avatarSize={56}
        hideAvatar={voiceMode}
        rightSlot={
          <AnimatePresence mode="wait" initial={false}>
            {voiceMode ? (
              <motion.div
                key="voice-controls"
                initial={{ opacity: 0, scale: 0.86, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.86, y: -6 }}
                transition={MUSE_SPRING_POP}
                className="muse-mobile-top-pill flex flex-col items-center gap-1 rounded-full p-1"
              >
                <button
                  type="button"
                  onClick={() => setVoiceMode(false)}
                  aria-label={tx('挂断语音', 'End voice mode')}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white transition-transform active:scale-90"
                  style={{ backgroundColor: '#ef4444' }}
                >
                  <PhoneOff size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceMuted((v) => !v)}
                  aria-label={voiceMuted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
                  style={{
                    backgroundColor: voiceMuted ? 'var(--muse-bg-active)' : 'transparent',
                    color: voiceMuted ? 'var(--muse-danger)' : 'var(--muse-text-primary)',
                  }}
                >
                  {voiceMuted ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceExpanded((v) => !v)}
                  aria-label={
                    voiceExpanded ? tx('收起语音窗口', 'Compact voice') : tx('全屏语音', 'Expand voice')
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {voiceExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="chat-actions"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={MUSE_SPRING_POP}
                className="muse-mobile-top-pill flex h-9 items-center overflow-hidden rounded-full px-0.5"
              >
                <button
                  type="button"
                  onClick={() => setVoiceMode(true)}
                  aria-label={tx('开启语音通话', 'Start voice call')}
                  className="flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  <Phone size={15} strokeWidth={1.95} />
                </button>
                <span
                  aria-hidden="true"
                  className="h-4 w-px"
                  style={{ backgroundColor: 'var(--muse-border-default)' }}
                />
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  aria-label={tx('邀请与额度', 'Invite and usage')}
                  className="flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  <Gift size={15} strokeWidth={1.95} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        }
      />

      {/* Voice Mode 实时语音舞台（半屏 / 全屏无缝弹簧展开） */}
      <AnimatePresence>
        {voiceMode && (
          <motion.section
            initial={{ opacity: 0, scale: 0.92, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -16 }}
            transition={MUSE_SPRING_DRAWER}
            className={cn(
              'relative z-10 flex shrink-0 flex-col items-center justify-center px-6 text-center',
              voiceExpanded ? 'flex-1 pt-10' : 'pt-[54px] pb-4'
            )}
          >
            <div className="relative flex items-center justify-center">
              {!voiceMuted && (
                <>
                  <span
                    aria-hidden="true"
                    className="muse-mobile-voice-ring pointer-events-none absolute rounded-full"
                    style={{
                      width: voiceExpanded ? 196 : 132,
                      height: voiceExpanded ? 196 : 132,
                      border: '2px solid color-mix(in srgb, var(--muse-accent) 42%, transparent)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="muse-mobile-voice-ring pointer-events-none absolute rounded-full"
                    style={{
                      width: voiceExpanded ? 196 : 132,
                      height: voiceExpanded ? 196 : 132,
                      animationDelay: '1.1s',
                      border: '2px solid color-mix(in srgb, var(--muse-accent) 30%, transparent)',
                    }}
                  />
                </>
              )}
              <motion.div
                animate={{ scale: voiceMuted ? 0.95 : 1 }}
                transition={MUSE_SPRING_POP}
                className="relative z-10"
              >
                <MuseAvatar
                  size={voiceExpanded ? 176 : 118}
                  name="Muse"
                  status={voiceMuted ? 'idle' : 'listening'}
                />
              </motion.div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <MuseWaveform active={!voiceMuted} />
              <span
                className="text-[13px] font-medium"
                style={{
                  color: voiceMuted ? 'var(--muse-text-tertiary)' : 'var(--muse-text-primary)',
                }}
              >
                {voiceMuted ? tx('麦克风已静音', 'Muted') : tx('正在聆听…', 'Listening…')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setVoiceMode(false);
                sendMessage(
                  tx(
                    '帮我总结《夏洛特夫人》的三个光线关键词',
                    'Summarize three lighting keywords for Lady of Shalott'
                  ),
                  { threadId: activeThreadId }
                );
              }}
              className="mt-3 cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--muse-accent-soft)',
                color: 'var(--muse-accent-text)',
              }}
            >
              {tx('模拟语音提问', 'Simulate voice prompt')}
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      {/* 消息滚动流 */}
      <motion.div
        ref={scrollRef}
        animate={{ opacity: voiceMode && voiceExpanded ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className={cn(
          'muse-no-scrollbar flex-1 overflow-y-auto px-3.5 pb-[76px]',
          voiceMode ? 'pt-2' : 'pt-[90px]',
          voiceMode && voiceExpanded && 'pointer-events-none hidden'
        )}
      >
        {threadMessages.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center px-6 text-center">
            <p className="text-[13.5px]" style={{ color: 'var(--muse-text-tertiary)' }}>
              {tx('还没有消息，发句话开始吧', 'No messages yet. Say hello to start.')}
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {threadMessages.map((msg, idx) => {
              const prev = idx > 0 ? threadMessages[idx - 1] : null;
              const isConsecutiveAssistant =
                prev && prev.kind !== 'user' && msg.kind !== 'user' && !msg.groupTime;
              return (
                <div
                  key={msg.id}
                  style={{ marginTop: idx === 0 ? 0 : isConsecutiveAssistant ? 6 : 12 }}
                >
                  {msg.groupTime && (
                    <div className="my-2 flex justify-center">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums"
                        style={{
                          color: 'var(--muse-text-tertiary)',
                        }}
                      >
                        {msg.groupTime}
                      </span>
                    </div>
                  )}

                  <MessageItem
                    msg={msg}
                    podcastPlayer={podcastPlayer}
                    onSuggestion={(sug) => triggerSuggestion(sug, activeThreadId)}
                    onResolveApproval={resolveApproval}
                    onTogglePodcast={togglePodcastPlay}
                    onSeekPodcast={seekPodcast}
                    onSkipPodcast={skipPodcast}
                    onCycleSpeed={cyclePodcastSpeed}
                    onCopyPrompt={handleCopyPrompt}
                    onOpenSpace={onOpenSpace}
                  />
                </div>
              );
            })}
          </div>
        )}

        {isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2.5 flex justify-start"
          >
            <div className="muse-mobile-assistant-bubble rounded-[20px] rounded-bl-[6px] px-4 py-3">
              <MuseTypingDots />
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* 底部渐隐遮罩 */}
      <div className="muse-mobile-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[74px]" />

      {/* 快捷操作气泡菜单 */}
      <AnimatePresence>
        {quickMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={MUSE_SPRING_POP}
            className="muse-glass-popover absolute bottom-[62px] left-3.5 z-30 flex flex-col gap-1 rounded-[18px] p-1.5"
          >
            <button
              type="button"
              onClick={() => {
                setQuickMenuOpen(false);
                triggerDemoScenario('vm_browser_approval');
              }}
              className="flex cursor-pointer items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[12.5px] font-medium active:scale-[0.98]"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <Globe size={14} style={{ color: 'var(--muse-accent-text)' }} />
              {tx('演示浏览器任务', 'Demo VM browser')}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuickMenuOpen(false);
                triggerDemoScenario('podcast_generate');
              }}
              className="flex cursor-pointer items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[12.5px] font-medium active:scale-[0.98]"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <Play size={14} style={{ color: 'var(--muse-accent-text)' }} />
              {tx('播放油画播客', 'Play painting podcast')}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuickMenuOpen(false);
                createSideChat();
              }}
              className="flex cursor-pointer items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[12.5px] font-medium active:scale-[0.98]"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <Sparkles size={14} style={{ color: 'var(--muse-accent-text)' }} />
              {tx('开启新旁聊', 'Start side chat')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 单行悬浮输入胶囊（紧贴纯图标 5-Tab 底栏上方） */}
      <div className="absolute inset-x-3.5 bottom-1.5 z-20">
        <div className="muse-composer-shell flex h-[46px] items-center gap-1.5 px-2">
          <button
            type="button"
            onClick={() => setQuickMenuOpen((v) => !v)}
            aria-label={tx('快捷操作', 'Quick actions')}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
            style={{
              backgroundColor: quickMenuOpen ? 'var(--muse-bg-active)' : 'transparent',
              color: 'var(--muse-text-secondary)',
            }}
          >
            <Plus
              size={19}
              strokeWidth={1.9}
              className={cn('transition-transform duration-200', quickMenuOpen && 'rotate-45')}
            />
          </button>

          <input
            value={composerDraft}
            onChange={(e) => setComposerDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            onFocus={() => setQuickMenuOpen(false)}
            placeholder={tx('消息', 'Message')}
            className="min-w-0 flex-1 bg-transparent px-0.5 text-[14.5px] outline-none"
            style={{ color: 'var(--muse-text-primary)' }}
          />

          <AnimatePresence mode="wait" initial={false}>
            {composerDraft.trim() ? (
              <motion.button
                key="send-btn"
                type="button"
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.65, opacity: 0 }}
                transition={MUSE_SPRING_POP}
                onClick={handleSend}
                aria-label={tx('发送消息', 'Send message')}
                className="muse-mobile-play-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full active:scale-90"
              >
                <ArrowUp size={16} strokeWidth={2.4} />
              </motion.button>
            ) : (
              <motion.button
                key="mic-btn"
                type="button"
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.75, opacity: 0 }}
                transition={MUSE_SPRING_POP}
                onClick={() => setVoiceMode(true)}
                aria-label={tx('语音输入', 'Voice input')}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full active:scale-90"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                <Mic size={18} strokeWidth={1.85} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

interface MessageItemProps {
  msg: MuseMessage;
  podcastPlayer: {
    podcastId: string | null;
    playing: boolean;
    currentSec: number;
    speed: 1 | 1.25 | 1.5 | 2;
  };
  onSuggestion: (sug: NonNullable<MuseMessage['suggestions']>[number]) => void;
  onResolveApproval: (id: string, decision: 'approved' | 'denied') => void;
  onTogglePodcast: (podcastId?: string) => void;
  onSeekPodcast: (sec: number) => void;
  onSkipPodcast: (delta: number) => void;
  onCycleSpeed: () => void;
  onCopyPrompt: (prompt: string) => void;
  onOpenSpace: (spaceId: string) => void;
}

function MessageItem({
  msg,
  podcastPlayer,
  onSuggestion,
  onResolveApproval,
  onTogglePodcast,
  onSeekPodcast,
  onSkipPodcast,
  onCycleSpeed,
  onCopyPrompt,
  onOpenSpace,
}: MessageItemProps) {
  const { tx, tb } = useMuseLocale();
  const [skipAnim, setSkipAnim] = useState<'back' | 'fwd' | null>(null);

  if (msg.kind === 'user') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="flex justify-end"
      >
        <div className="muse-mobile-user-bubble max-w-[82%] whitespace-pre-wrap rounded-[20px] rounded-br-[6px] px-3.5 py-2.5 text-[14px] leading-[1.45]">
          {msg.text ? tb(msg.text) : null}
        </div>
      </motion.div>
    );
  }

  // 严格还原 Gizmodo Japan 实测 iPhone 播客卡：方形封面 + 进度条 + 居中 ↺15 / 实心深色 ▶ / ↻15 + 右侧 1x
  if (msg.kind === 'podcast' && msg.podcast) {
    const pod = msg.podcast;
    const isCurrent = podcastPlayer.podcastId === pod.id;
    const isPlaying = isCurrent && podcastPlayer.playing;
    const currentSec = isCurrent ? podcastPlayer.currentSec : 0;
    const pct = Math.min(100, Math.round((currentSec / pod.durationSec) * 100));

    const handleSkip = (delta: number) => {
      setSkipAnim(delta < 0 ? 'back' : 'fwd');
      onSkipPodcast(delta);
      window.setTimeout(() => setSkipAnim(null), 260);
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="muse-mobile-card overflow-hidden rounded-[22px] p-3.5"
      >
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px]">
            <img
              src={COVER_MAP[pod.coverKey]}
              alt={tb(pod.title)}
              className="h-full w-full object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center gap-[3px] bg-black/30 pb-2">
                {[0, 0.2, 0.1].map((delay, i) => (
                  <span
                    key={i}
                    className="muse-mobile-eq-bar h-4 w-[3px] rounded-full bg-white"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className="truncate text-[14px] font-semibold tracking-[-0.01em]"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              {tb(pod.title)}
            </h3>
            <p
              className="mt-0.5 text-[12px]"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              {tb(pod.subtitle)}
            </p>
          </div>
        </div>

        {/* 进度条 */}
        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={pod.durationSec}
            value={Math.floor(currentSec)}
            onChange={(e) => onSeekPodcast(Number(e.target.value))}
            aria-label={tx('播客进度', 'Podcast progress')}
            className="muse-audio-range muse-mobile-range"
            style={{
              background: `linear-gradient(to right, var(--muse-text-primary) 0%, var(--muse-text-primary) ${pct}%, var(--muse-border-default) ${pct}%, var(--muse-border-default) 100%)`,
            }}
          />
          <div
            className="mt-1 flex justify-between text-[11px] tabular-nums"
            style={{ color: 'var(--muse-text-tertiary)' }}
          >
            <span>{formatDuration(currentSec)}</span>
            <span>{formatDuration(pod.durationSec)}</span>
          </div>
        </div>

        {/* 居中播放控制：↺15 / 实心深色 ▶ / ↻15 + 右侧 1x */}
        <div className="relative mt-2 flex items-center justify-center">
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              animate={{ rotate: skipAnim === 'back' ? -24 : 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleSkip(-15)}
              aria-label={tx('后退15秒', 'Back 15 seconds')}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full active:scale-90"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <RotateCcw size={20} strokeWidth={1.8} />
              <span className="absolute text-[7px] font-bold tabular-nums">15</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              transition={MUSE_SPRING_POP}
              onClick={() => onTogglePodcast(pod.id)}
              aria-label={isPlaying ? tx('暂停', 'Pause') : tx('播放', 'Play')}
              className="muse-mobile-play-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-full shadow-sm"
            >
              {isPlaying ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" className="ml-0.5" />
              )}
            </motion.button>

            <motion.button
              type="button"
              animate={{ rotate: skipAnim === 'fwd' ? 24 : 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleSkip(15)}
              aria-label={tx('前进15秒', 'Forward 15 seconds')}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full active:scale-90"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <RotateCw size={20} strokeWidth={1.8} />
              <span className="absolute text-[7px] font-bold tabular-nums">15</span>
            </motion.button>
          </div>

          <button
            type="button"
            onClick={onCycleSpeed}
            className="absolute right-0 cursor-pointer rounded-full px-2 py-1 text-[12px] font-semibold tabular-nums transition-colors active:scale-95"
            style={{
              backgroundColor: 'var(--muse-bg-panel)',
              color: 'var(--muse-text-secondary)',
            }}
          >
            {podcastPlayer.speed}x
          </button>
        </div>
      </motion.div>
    );
  }

  if (msg.kind === 'vm_browser' && msg.vmBrowser) {
    const vm = msg.vmBrowser;
    const statusLabel =
      vm.status === 'completed'
        ? tx('已完成', 'Done')
        : vm.status === 'awaiting_approval'
        ? tx('待确认', 'Approval')
        : tx('运行中', 'Live');
    const statusColor =
      vm.status === 'completed'
        ? 'var(--muse-success)'
        : vm.status === 'awaiting_approval'
        ? 'var(--muse-warning)'
        : 'var(--muse-accent)';

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="muse-mobile-card overflow-hidden rounded-[20px]"
      >
        <div
          className="flex items-center justify-between gap-2 px-3 py-2"
          style={{
            backgroundColor: 'var(--muse-bg-panel)',
            borderBottom: '1px solid var(--muse-border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <Globe size={13} style={{ color: 'var(--muse-text-tertiary)' }} />
            <span
              className="truncate text-[11px] font-medium"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              {vm.url}
            </span>
          </div>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
            style={{ backgroundColor: 'var(--muse-bg-card)', color: statusColor }}
          >
            {statusLabel}
          </span>
        </div>

        <div
          className="relative h-[104px] w-full overflow-hidden p-3"
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--muse-accent-soft) 55%, var(--muse-bg-card)), var(--muse-bg-panel))',
          }}
        >
          <p className="text-[12px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
            {tb(vm.pageTitle)}
          </p>
          <div className="mt-2 space-y-1.5">
            <div className="h-2 w-4/5 rounded-full" style={{ backgroundColor: 'var(--muse-border-subtle)' }} />
            <div className="h-2 w-3/5 rounded-full" style={{ backgroundColor: 'var(--muse-border-subtle)' }} />
          </div>
          <motion.span
            animate={{ left: `${vm.cursorX}%`, top: `${vm.cursorY}%` }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--muse-accent)',
              boxShadow: '0 0 0 5px var(--muse-accent-soft)',
            }}
          />
          <div
            className="absolute inset-x-3 bottom-2.5 h-1 overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--muse-border-subtle)' }}
          >
            <motion.div
              animate={{ width: `${vm.progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{ backgroundColor: statusColor }}
            />
          </div>
        </div>

        <div className="space-y-2 p-3">
          <div className="space-y-1">
            {vm.steps.map((step) => (
              <div key={step.id} className="flex items-center gap-2 text-[11.5px]">
                <CheckCircle2
                  size={13}
                  style={{
                    color: step.done ? 'var(--muse-success)' : 'var(--muse-text-tertiary)',
                  }}
                />
                <span
                  style={{
                    color: step.done ? 'var(--muse-text-primary)' : 'var(--muse-text-tertiary)',
                  }}
                >
                  {tb(step.label)}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11.5px] leading-[1.4]" style={{ color: 'var(--muse-text-secondary)' }}>
            {tb(vm.extractedNote)}
          </p>
        </div>
      </motion.div>
    );
  }

  if (msg.kind === 'approval' && msg.approval) {
    const apr = msg.approval;
    const isPending = apr.status === 'pending';
    const isApproved = apr.status === 'approved';

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="muse-mobile-card rounded-[20px] p-3.5"
        style={{
          border: isPending
            ? '1px solid color-mix(in srgb, var(--muse-danger) 35%, transparent)'
            : '1px solid var(--muse-border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldAlert
              size={14}
              style={{
                color: isPending
                  ? 'var(--muse-danger)'
                  : isApproved
                  ? 'var(--muse-success)'
                  : 'var(--muse-text-tertiary)',
              }}
            />
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.03em]"
              style={{
                color: isPending
                  ? 'var(--muse-danger)'
                  : isApproved
                  ? 'var(--muse-success)'
                  : 'var(--muse-text-tertiary)',
              }}
            >
              {tb(apr.eyebrow)}
            </span>
          </div>
          {!isPending && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium"
              style={{
                backgroundColor: isApproved
                  ? 'var(--muse-success-soft)'
                  : 'var(--muse-bg-panel)',
                color: isApproved ? 'var(--muse-success)' : 'var(--muse-text-secondary)',
              }}
            >
              {isApproved ? <Check size={11} /> : <XCircle size={11} />}
              {isApproved ? tx('已批准', 'Approved') : tx('已拒绝', 'Denied')}
            </span>
          )}
        </div>

        <h4 className="mt-2 text-[14px] font-semibold leading-[1.35]" style={{ color: 'var(--muse-text-primary)' }}>
          {tb(apr.title)}
        </h4>
        <p className="mt-1 text-[12px] leading-[1.45]" style={{ color: 'var(--muse-text-secondary)' }}>
          {tb(apr.description)}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span
            className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
            style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-secondary)' }}
          >
            {apr.site}
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
            style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-secondary)' }}
          >
            {tb(apr.scope)}
          </span>
        </div>

        {isPending && (
          <div className="mt-3 flex items-center gap-2">
            <MusePillButton
              variant="accent"
              size="sm"
              className="flex-1"
              onClick={() => onResolveApproval(apr.id, 'approved')}
            >
              {tb(apr.primaryLabel)}
            </MusePillButton>
            <MusePillButton
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onResolveApproval(apr.id, 'denied')}
            >
              {tb(apr.secondaryLabel)}
            </MusePillButton>
          </div>
        )}
      </motion.div>
    );
  }

  if (msg.kind === 'image' && msg.image) {
    const img = msg.image;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="muse-mobile-card max-w-[90%] overflow-hidden rounded-[20px]"
      >
        <img src={COVER_MAP[img.assetKey]} alt={tb(img.title)} className="h-[216px] w-full object-cover" />
        <div className="p-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="truncate text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
              {tb(img.title)}
            </h4>
            <button
              type="button"
              onClick={() => onCopyPrompt(img.prompt)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium active:scale-95"
              style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-secondary)' }}
            >
              <Copy size={11} />
              {tx('复制', 'Copy')}
            </button>
          </div>
          {msg.text && (
            <p className="mt-1 text-[12px] leading-[1.4]" style={{ color: 'var(--muse-text-secondary)' }}>
              {tb(msg.text)}
            </p>
          )}
        </div>
      </motion.div>
    );
  }

  if (msg.kind === 'schedule_confirm') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="muse-mobile-card flex items-start gap-2.5 rounded-[18px] p-3"
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--muse-success-soft)', color: 'var(--muse-success)' }}
        >
          <CalendarCheck2 size={15} />
        </span>
        <div className="min-w-0 flex-1">
          {msg.title && (
            <h4 className="text-[13px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
              {tb(msg.title)}
            </h4>
          )}
          {msg.text && (
            <p className="mt-0.5 text-[12px] leading-[1.4]" style={{ color: 'var(--muse-text-secondary)' }}>
              {tb(msg.text)}
            </p>
          )}
        </div>
      </motion.div>
    );
  }

  if (msg.kind === 'space_card' && msg.spaceCard) {
    const sc = msg.spaceCard;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={MUSE_SPRING_POP}
        className="space-y-1.5"
      >
        {msg.text && (
          <div className="muse-mobile-assistant-bubble max-w-[90%] rounded-[20px] rounded-bl-[6px] px-3.5 py-2.5 text-[14px] leading-[1.48]">
            {tb(msg.text)}
          </div>
        )}
        <button
          type="button"
          onClick={() => onOpenSpace(sc.spaceId)}
          className="muse-mobile-card flex w-full max-w-[90%] cursor-pointer items-center justify-between gap-3 rounded-[18px] p-3 text-left transition-transform active:scale-[0.98]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-[18px]"
              style={{ backgroundColor: 'var(--muse-bg-panel)' }}
            >
              {sc.emoji}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                {tb(sc.title)}
              </p>
              <p className="truncate text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                {tb(sc.subtitle)}
              </p>
            </div>
          </div>
          <ExternalLink size={14} style={{ color: 'var(--muse-text-tertiary)' }} />
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={MUSE_SPRING_POP}
      className="flex justify-start"
    >
      <div className="muse-mobile-assistant-bubble max-w-[92%] rounded-[20px] rounded-bl-[6px] px-3.5 py-2.5 text-[13.5px] leading-[1.52]">
        {msg.kind === 'tip' && msg.title && (
          <div className="mb-1.5 flex items-start gap-1.5">
            {msg.emoji && <span className="text-[15px] leading-[1.3]">{msg.emoji}</span>}
            <h3 className="text-[13.5px] font-semibold leading-[1.35]">{tb(msg.title)}</h3>
          </div>
        )}

        {msg.text && <p className="whitespace-pre-line">{tb(msg.text)}</p>}

        {msg.suggestions && msg.suggestions.length > 0 && (
          <div className="mt-2.5 space-y-1.5">
            {msg.suggestions.map((sug) => (
              <motion.button
                key={sug.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => onSuggestion(sug)}
                className="muse-dashed-suggestion flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-[12.5px] font-medium leading-[1.35]"
              >
                <span>{tb(sug.label)}</span>
                <ArrowUp
                  size={13}
                  className="shrink-0 rotate-45"
                  style={{ color: 'var(--muse-text-tertiary)' }}
                />
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
