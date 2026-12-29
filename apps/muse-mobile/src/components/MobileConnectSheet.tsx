import { AnimatePresence, motion } from 'framer-motion';
import { UserPlus, Users, X } from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_DRAWER, MusePillButton, MuseToggle } from '@muse/design-system';

export interface MobileConnectSheetProps {
  open: boolean;
  onClose: () => void;
}

export function MobileConnectSheet({ open, onClose }: MobileConnectSheetProps) {
  const { tx, tb } = useMuseLocale();
  const connections = useMuseStore((s) => s.connections);
  const toggleConnectionShare = useMuseStore((s) => s.toggleConnectionShare);
  const addSimulatedConnection = useMuseStore((s) => s.addSimulatedConnection);

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
          />
          <motion.section
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={MUSE_SPRING_DRAWER}
            className="muse-glass-sheet relative z-10 flex max-h-[86%] flex-col overflow-hidden rounded-t-[30px]"
          >
            <header
              className="flex shrink-0 items-center justify-between px-4 pb-3 pt-4"
              style={{ borderBottom: '1px solid var(--muse-border-subtle)' }}
            >
              <div className="flex items-center gap-2">
                <Users size={17} style={{ color: 'var(--muse-accent-text)' }} />
                <h2
                  className="text-[16px] font-semibold"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {tx('Muse 互联', 'Muse Connect')}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={tx('关闭', 'Close')}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--muse-bg-hover)',
                  color: 'var(--muse-text-secondary)',
                }}
              >
                <X size={16} />
              </button>
            </header>

            <div className="muse-no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-3.5">
              <div className="muse-mobile-card overflow-hidden rounded-[22px]">
                <img
                  src={MUSE_ASSETS.connectHero}
                  alt={tx('Muse 互联', 'Muse Connect')}
                  className="h-[152px] w-full object-cover"
                />
                <div className="p-3.5">
                  <p
                    className="text-[12.5px] leading-[1.48]"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {tx(
                      '与好友的 Muse 安全连接，按需共享日程或协作安排，敏感操作仍由你确认。',
                      'Connect securely with friends’ Muses to coordinate schedules with approval controls.'
                    )}
                  </p>
                  <MusePillButton
                    variant="accent"
                    size="sm"
                    className="mt-3 w-full"
                    onClick={addSimulatedConnection}
                  >
                    <UserPlus size={14} />
                    {tx('生成互联邀请', 'Invite a friend’s Muse')}
                  </MusePillButton>
                </div>
              </div>

              {connections.map((conn) => (
                <div key={conn.id} className="muse-mobile-card rounded-[20px] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className="truncate text-[14px] font-semibold"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {conn.name}
                      </h3>
                      <p
                        className="text-[11.5px]"
                        style={{ color: 'var(--muse-text-tertiary)' }}
                      >
                        {conn.handle} · {tb(conn.city)} · {tb(conn.lastSynced)}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                      style={{
                        backgroundColor:
                          conn.status === 'connected'
                            ? 'var(--muse-success-soft)'
                            : 'var(--muse-bg-panel)',
                        color:
                          conn.status === 'connected'
                            ? 'var(--muse-success)'
                            : 'var(--muse-text-secondary)',
                      }}
                    >
                      {conn.status === 'connected'
                        ? tx('已连接', 'Connected')
                        : tx('待确认', 'Pending')}
                    </span>
                  </div>

                  <div
                    className="mt-3 space-y-2.5 pt-2.5"
                    style={{ borderTop: '1px solid var(--muse-border-subtle)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[12.5px]"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {tx('共享空闲日程', 'Share calendar availability')}
                      </span>
                      <MuseToggle
                        checked={conn.shareCalendar}
                        onChange={() => toggleConnectionShare(conn.id, 'shareCalendar')}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[12.5px]"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {tx('敏感操作需确认', 'Require approval')}
                      </span>
                      <MuseToggle
                        checked={conn.requireApproval}
                        onChange={() => toggleConnectionShare(conn.id, 'requireApproval')}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
