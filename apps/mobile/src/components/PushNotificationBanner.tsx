import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useGrokBotStore, useLocale } from '@grok-bot/core';
import { BotAvatar, GROK_SPRING_POP } from '@grok-bot/design-system';

export interface PushNotificationBannerProps {
  onOpen: (botId: string, approvalId?: string) => void;
  onQuickApprove?: (botId: string, messageId: string, approvalTitle: string) => void;
}

export function PushNotificationBanner({
  onOpen,
  onQuickApprove,
}: PushNotificationBannerProps) {
  const { tx, localize } = useLocale();
  const resolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const banner = useGrokBotStore((s) => s.activePushBanner);
  const messagesByBot = useGrokBotStore((s) => s.messagesByBot);
  const dismissPushBanner = useGrokBotStore((s) => s.dismissPushBanner);
  const openPushBanner = useGrokBotStore((s) => s.openPushBanner);
  const resolveApproval = useGrokBotStore((s) => s.resolveApproval);

  const handleOpen = () => {
    if (!banner) return;
    const { botId, approvalId } = banner;
    openPushBanner(banner);
    onOpen(botId, approvalId);
  };

  const handleQuickApprove = () => {
    if (!banner) return;
    const botMessages = messagesByBot[banner.botId] ?? [];
    const matchedMsg = banner.messageId
      ? botMessages.find((m) => m.id === banner.messageId)
      : banner.approvalId
        ? botMessages.find((m) => m.approval?.id === banner.approvalId)
        : botMessages.find((m) => m.approval?.status === 'pending');

    if (matchedMsg) {
      resolveApproval(banner.botId, matchedMsg.id, 'approve', 'once');
      dismissPushBanner();
      onQuickApprove?.(banner.botId, matchedMsg.id, banner.title);
    } else {
      handleOpen();
    }
  };

  return (
    <AnimatePresence>
      {banner && (
        <motion.div
          key={banner.id}
          initial={{ y: -88, opacity: 0, scale: 0.88 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -76, opacity: 0, scale: 0.92 }}
          transition={GROK_SPRING_POP}
          className="absolute inset-x-3 top-[52px] z-50"
        >
          <div
            role="alert"
            onClick={handleOpen}
            className="flex cursor-pointer items-center gap-2.5 rounded-[20px] px-3 py-2.5 backdrop-blur-2xl"
            style={{
              backgroundColor:
                resolvedTheme === 'dark'
                  ? 'rgba(38, 38, 38, 0.96)'
                  : 'rgba(255, 255, 255, 0.96)',
              border: '0.5px solid var(--grok-bot-border-default)',
              boxShadow:
                resolvedTheme === 'dark'
                  ? '0 14px 34px rgba(0, 0, 0, 0.52), 0 2px 6px rgba(0, 0, 0, 0.32)'
                  : '0 14px 34px rgba(0, 0, 0, 0.16), 0 2px 6px rgba(0, 0, 0, 0.06)',
            }}
          >
            <BotAvatar
              shape={banner.botShape}
              color={banner.botColor}
              size={34}
              needsApproval={Boolean(banner.approvalId)}
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="truncate text-[12.5px] font-semibold leading-[16px]"
                  style={{ color: 'var(--grok-bot-text-primary)' }}
                >
                  {banner.botName}
                </span>
                <span
                  className="text-[11px] leading-[14px]"
                  style={{ color: 'var(--grok-bot-text-tertiary)' }}
                >
                  {tx('刚刚', 'now')}
                </span>
              </div>
              <p
                className="mt-0.5 truncate text-[12.5px] leading-[16px]"
                style={{ color: 'var(--grok-bot-text-secondary)' }}
              >
                {localize(banner.title)}
              </p>
            </div>

            <div
              className="flex shrink-0 items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {banner.approvalId && (
                <button
                  type="button"
                  onClick={handleQuickApprove}
                  className="press-scale-btn inline-flex h-[28px] items-center gap-1 rounded-full px-2.5 text-[12px] font-medium"
                  style={{
                    backgroundColor: 'var(--grok-bot-fill-emphasis)',
                    color: 'var(--grok-bot-bubble-user-ink)',
                  }}
                >
                  <Check size={12} strokeWidth={2.4} />
                  <span>{tx('批准', 'Approve')}</span>
                </button>
              )}
              <button
                type="button"
                aria-label={tx('关闭通知', 'Dismiss notification')}
                onClick={() => dismissPushBanner()}
                className="press-scale-btn flex h-[28px] w-[28px] items-center justify-center rounded-full"
                style={{
                  color: 'var(--grok-bot-text-tertiary)',
                  backgroundColor: 'var(--mobile-phone-control-bg)',
                }}
              >
                <X size={13} strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
