import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useMuseLocale, useMuseStore, type MuseNavTab } from '@muse/core';
import { MUSE_SPRING_POP, MuseAvatar } from '@muse/design-system';

export interface MobileNotificationBannerProps {
  onNavigateTab: (target: MuseNavTab, threadId?: string) => void;
}

export function MobileNotificationBanner({ onNavigateTab }: MobileNotificationBannerProps) {
  const { tb, tx } = useMuseLocale();
  const banner = useMuseStore((s) => s.banner);
  const dismissBanner = useMuseStore((s) => s.dismissBanner);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => {
      dismissBanner();
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [banner, dismissBanner]);

  return (
    <AnimatePresence>
      {banner && (
        <motion.div
          key={banner.id}
          initial={{ y: -96, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -96, opacity: 0, scale: 0.95 }}
          transition={MUSE_SPRING_POP}
          className="absolute inset-x-3 top-[54px] z-50"
        >
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              onNavigateTab(banner.targetTab, banner.threadId);
              dismissBanner();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab(banner.targetTab, banner.threadId);
                dismissBanner();
              }
            }}
            className="muse-mobile-banner flex cursor-pointer items-center gap-3 rounded-[20px] px-3 py-2.5 transition-transform active:scale-[0.985]"
          >
            <MuseAvatar size={36} status="idle" className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className="truncate text-[13px] font-semibold tracking-[-0.01em]"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {tb(banner.title)}
                </p>
                <span
                  className="shrink-0 text-[11px]"
                  style={{ color: 'var(--muse-text-tertiary)' }}
                >
                  {tx('刚刚', 'Now')}
                </span>
              </div>
              <p
                className="mt-0.5 line-clamp-2 text-[12px] leading-[1.35]"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                {tb(banner.body)}
              </p>
            </div>
            <button
              type="button"
              aria-label={tx('关闭通知', 'Dismiss notification')}
              onClick={(e) => {
                e.stopPropagation();
                dismissBanner();
              }}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
              style={{
                color: 'var(--muse-text-tertiary)',
                backgroundColor: 'var(--muse-bg-hover)',
              }}
            >
              <X size={13} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
