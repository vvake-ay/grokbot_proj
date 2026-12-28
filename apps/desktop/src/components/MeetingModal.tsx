import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, PhoneOff, X } from 'lucide-react';
import { BotAvatar, GROK_EASE_OUT } from '@grok-bot/design-system';
import { useLocale, type MeetingState } from '@grok-bot/core';

export interface MeetingModalProps {
  open: boolean;
  meeting: MeetingState;
  onClose: () => void;
  onToast: (text: string) => void;
}

export function MeetingModal({ open, meeting, onClose, onToast }: MeetingModalProps) {
  const { tx, localize } = useLocale();
  const [micMuted, setMicMuted] = useState(false);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(6px)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: GROK_EASE_OUT }}
            className="relative z-10 w-full max-w-[780px] rounded-3xl overflow-hidden grok-window-float flex flex-col"
            style={{
              backgroundColor: '#161615',
              border: '0.5px solid rgba(255,255,255,0.12)',
              color: '#F2F2F2',
            }}
          >
            {/* 顶栏 */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#28C840] animate-breathe" />
                <span className="text-[13.5px] font-semibold">{localize(meeting.title)}</span>
                <span className="text-[11.5px] text-white/50 font-mono tabular-nums">
                  {meeting.platform} · {meeting.durationLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:bg-white/10 cursor-pointer"
                aria-label={tx('关闭会议窗口', 'Close meeting')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3×2 视频网格（1:1 复刻深炭瓷砖 + Launch Bot 反色白底深灰眼 Blob） */}
            <div className="grid grid-cols-3 gap-2.5 p-4">
              {meeting.participants.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden flex items-center justify-center"
                  style={{
                    backgroundColor: p.isBot ? '#1C1C1C' : '#242422',
                    boxShadow: p.speaking
                      ? 'inset 0 0 0 2px #65AFE0'
                      : 'inset 0 0 0 1px rgba(255,255,255,0.08)',
                  }}
                >
                  {p.isBot ? (
                    <BotAvatar
                      shape={p.botShape ?? 'launch'}
                      size={66}
                      inverted
                      working={false}
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-[18px] font-semibold text-white"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.initials}
                    </div>
                  )}

                  {/* 左下角姓名角标 */}
                  <div className="absolute left-2.5 bottom-2 flex items-center gap-1.5 rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    <span>{p.name}</span>
                    {p.muted && <MicOff className="w-2.5 h-2.5 text-white/65" />}
                  </div>
                </div>
              ))}
            </div>

            {/* 实时纪要栏 + 底部控制 */}
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-t border-white/10 bg-[#1B1B1A]">
              <p className="text-[12px] text-white/70 truncate flex-1">
                {localize(meeting.transcriptSnippet)}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMicMuted((prev) => !prev)}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  style={{
                    backgroundColor: micMuted ? 'rgba(255,107,94,0.2)' : 'rgba(255,255,255,0.12)',
                    color: micMuted ? '#FF6B5E' : '#FFFFFF',
                  }}
                  aria-label={tx('切换静音', 'Toggle mute')}
                >
                  {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToast(
                      tx('已离开会议，纪要已同步至 Launch Bot', 'Left meeting · recap synced to Launch Bot')
                    );
                    onClose();
                  }}
                  className="h-9 px-4 rounded-full flex items-center gap-1.5 text-[12.5px] font-medium bg-[#C0362C] hover:bg-[#a92f26] text-white cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>{tx('离开', 'Leave')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
