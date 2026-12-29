import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Gift, X } from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';

export function MobileInviteModal() {
  const { tx } = useMuseLocale();
  const inviteOpen = useMuseStore((s) => s.inviteOpen);
  const setInviteOpen = useMuseStore((s) => s.setInviteOpen);
  const usagePercent = useMuseStore((s) => s.usagePercent);
  const inviteCodeRedeemed = useMuseStore((s) => s.inviteCodeRedeemed);
  const redeemInviteCode = useMuseStore((s) => s.redeemInviteCode);
  const showToast = useMuseStore((s) => s.showToast);

  const [code, setCode] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText('https://muse.meta.com/invite/MUSE-2026');
    } catch {
      // 忽略受限剪贴板
    }
    showToast(tx('已复制邀请链接', 'Invite link copied'));
  };

  return (
    <AnimatePresence>
      {inviteOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInviteOpen(false)}
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={MUSE_SPRING_POP}
            className="muse-glass-sheet relative z-10 w-full rounded-[26px] p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift size={17} style={{ color: 'var(--muse-accent-text)' }} />
                <h2
                  className="text-[16px] font-semibold"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {tx('邀请好友', 'Invite friends')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                aria-label={tx('关闭', 'Close')}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--muse-bg-hover)',
                  color: 'var(--muse-text-secondary)',
                }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between text-[12px]">
                  <span style={{ color: 'var(--muse-text-secondary)' }}>
                    {tx('本周额度已用', 'Weekly usage')}
                  </span>
                  <span className="font-semibold tabular-nums">{usagePercent}%</span>
                </div>
                <div
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${usagePercent}%`, backgroundColor: 'var(--muse-accent)' }}
                  />
                </div>
              </div>

              <MusePillButton variant="subtle" size="sm" className="w-full" onClick={handleCopy}>
                <Copy size={13} />
                {tx('复制邀请链接', 'Copy invite link')}
              </MusePillButton>

              {inviteCodeRedeemed ? (
                <p
                  className="flex items-center justify-center gap-1 text-[12px] font-medium"
                  style={{ color: 'var(--muse-success)' }}
                >
                  <Check size={13} />
                  {tx('邀请码已兑现', 'Invite code redeemed')}
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && redeemInviteCode(code)) setCode('');
                    }}
                    placeholder={tx('兑现邀请码…', 'Redeem invite code…')}
                    className="min-w-0 flex-1 rounded-full px-3 py-1.5 text-[12.5px] outline-none"
                    style={{
                      backgroundColor: 'var(--muse-bg-panel)',
                      color: 'var(--muse-text-primary)',
                    }}
                  />
                  <MusePillButton
                    variant="accent"
                    size="xs"
                    disabled={!code.trim()}
                    onClick={() => {
                      if (redeemInviteCode(code)) setCode('');
                    }}
                  >
                    {tx('兑现', 'Redeem')}
                  </MusePillButton>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
