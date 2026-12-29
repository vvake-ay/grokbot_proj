import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP } from '@muse/design-system';

export function ShortcutsModal() {
  const { tx } = useMuseLocale();
  const open = useMuseStore((s) => s.shortcutsOpen);
  const setOpen = useMuseStore((s) => s.setShortcutsOpen);

  const items = [
    { label: tx('打开全局搜索', 'Open Spotlight search'), keys: 'Ctrl + K' },
    { label: tx('打开设置', 'Open Settings'), keys: 'Ctrl + ,' },
    { label: tx('查看快捷键', 'Keyboard shortcuts'), keys: 'Ctrl + /' },
    { label: tx('关闭浮层或弹窗', 'Close modal or overlay'), keys: 'Esc' },
  ];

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
            className="w-full max-w-[380px] rounded-[24px] border p-5"
            style={{
              backgroundColor: 'var(--muse-bg-modal)',
              borderColor: 'var(--muse-border-default)',
              boxShadow: 'var(--muse-shadow-modal)',
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[16px] font-bold" style={{ color: 'var(--muse-text-primary)' }}>
                {tx('键盘快捷键', 'Keyboard shortcuts')}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="muse-hover-surface flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.keys}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px]"
                  style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                >
                  <span style={{ color: 'var(--muse-text-primary)' }}>{item.label}</span>
                  <kbd
                    className="rounded-md px-2 py-0.5 font-mono text-[11px]"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      color: 'var(--muse-text-secondary)',
                      boxShadow: '0 0 0 0.5px var(--muse-border-default)',
                    }}
                  >
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
