import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info } from 'lucide-react';
import { useLocale } from '@grok-bot/core';
import { GROK_EASE_OUT } from '@grok-bot/design-system';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success';
}

export interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  const { localize } = useLocale();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-[120]">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: GROK_EASE_OUT }}
            className="flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] font-medium grok-popover-shadow"
            style={{
              backgroundColor: 'var(--grok-bot-fill-emphasis)',
              color: 'var(--grok-bot-bubble-user-ink)',
            }}
          >
            {toast.tone === 'success' ? (
              <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--grok-bot-text-success)' }} />
            ) : (
              <Info className="w-3.5 h-3.5 shrink-0 opacity-70" />
            )}
            <span>{localize(toast.text)}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
