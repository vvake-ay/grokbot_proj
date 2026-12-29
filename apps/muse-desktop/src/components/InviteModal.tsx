import { Copy, Gift, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';

export function InviteModal() {
  const { tx } = useMuseLocale();
  const open = useMuseStore((s) => s.inviteOpen);
  const setOpen = useMuseStore((s) => s.setInviteOpen);
  const showToast = useMuseStore((s) => s.showToast);

  const inviteUrl = 'https://muse.meta.com/invite/MUSE-2026';

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(inviteUrl);
    } catch {
      // 忽略
    }
    showToast(tx('已复制邀请链接', 'Invite link copied'));
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="absolute inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={MUSE_SPRING_POP}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-[24px] border p-5"
            style={{
              backgroundColor: 'var(--muse-bg-modal)',
              borderColor: 'var(--muse-border-default)',
              boxShadow: 'var(--muse-shadow-modal)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[16px] font-bold" style={{ color: 'var(--muse-text-primary)' }}>
                <Gift className="h-4 w-4" style={{ color: 'var(--muse-accent-text)' }} />
                {tx('邀请好友体验 Muse', 'Invite friends to Muse')}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="muse-hover-surface flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--muse-text-secondary)' }}>
              {tx(
                '分享专属链接后，对方加入即可在「Muse 互联功能」中与你的 Muse 协同安排共享计划。',
                'Once they join, your Muses can coordinate shared plans inside Muse Connect.'
              )}
            </p>
            <div
              className="mt-4 rounded-xl px-3 py-2.5 font-mono text-[12px]"
              style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-secondary)' }}
            >
              {inviteUrl}
            </div>
            <MusePillButton variant="accent" size="md" onClick={handleCopy} className="mt-4 w-full">
              <Copy className="h-3.5 w-3.5" />
              <span>{tx('复制邀请链接', 'Copy invite link')}</span>
            </MusePillButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
