import { Check, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  useMuseLocale,
  useMuseStore,
  type MuseSentinelApprovalPayload,
} from '@muse/core';
import { MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';

export function SentinelApprovalCard({
  approval,
}: {
  approval: MuseSentinelApprovalPayload;
}) {
  const { tb, tx } = useMuseLocale();
  const resolveApproval = useMuseStore((s) => s.resolveApproval);

  const isPending = approval.status === 'pending';
  const isApproved = approval.status === 'approved';

  return (
    <div
      className="w-full max-w-[460px] rounded-[22px] border p-4"
      style={{
        backgroundColor: 'var(--muse-bg-card)',
        borderColor: isPending ? 'var(--muse-border-strong)' : 'var(--muse-border-subtle)',
        boxShadow: 'var(--muse-shadow-card)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium"
          style={{ color: 'var(--muse-accent-text)' }}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {tb(approval.eyebrow)}
        </span>
        <AnimatePresence>
          {!isPending && (
            <motion.span
              key={approval.status}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={MUSE_SPRING_POP}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{
                color: isApproved ? 'var(--muse-success)' : 'var(--muse-text-secondary)',
                backgroundColor: isApproved
                  ? 'var(--muse-success-soft)'
                  : 'var(--muse-bg-bubble)',
              }}
            >
              {isApproved ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              {isApproved ? tx('已批准', 'Approved') : tx('已拒绝', 'Denied')}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <h4
        className="mt-2 text-[14.5px] font-semibold"
        style={{ color: 'var(--muse-text-primary)' }}
      >
        {tb(approval.title)}
      </h4>
      <p
        className="mt-1.5 text-[12.5px] leading-relaxed"
        style={{ color: 'var(--muse-text-secondary)' }}
      >
        {tb(approval.description)}
      </p>

      <div
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-3 py-2 text-[11.5px]"
        style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-secondary)' }}
      >
        <span className="font-mono">{approval.site}</span>
        <span>·</span>
        <span>{tb(approval.scope)}</span>
      </div>

      <AnimatePresence>
        {isPending && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-3.5 flex items-center gap-2 overflow-hidden"
          >
            <MusePillButton
              variant="accent"
              size="sm"
              onClick={() => resolveApproval(approval.id, 'approved')}
            >
              {tb(approval.primaryLabel)}
            </MusePillButton>
            <MusePillButton
              variant="subtle"
              size="sm"
              onClick={() => resolveApproval(approval.id, 'denied')}
            >
              {tb(approval.secondaryLabel)}
            </MusePillButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
