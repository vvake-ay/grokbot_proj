import { CheckCircle2, Globe, Lock, MousePointer2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMuseLocale, type MuseVmBrowserPayload } from '@muse/core';
import { MUSE_ASSETS } from '@muse/design-system';

export function VmBrowserCard({ vm }: { vm: MuseVmBrowserPayload }) {
  const { tb, tx } = useMuseLocale();

  const statusText =
    vm.status === 'running'
      ? tx('正在浏览', 'Browsing live')
      : vm.status === 'awaiting_approval'
      ? tx('等待确认', 'Awaiting Sentinel')
      : tx('已完成', 'Completed');

  const statusColor =
    vm.status === 'completed'
      ? 'var(--muse-success)'
      : vm.status === 'awaiting_approval'
      ? 'var(--muse-warning)'
      : 'var(--muse-accent-text)';

  const isRunning = vm.status === 'running';

  return (
    <div
      className="w-full max-w-[490px] overflow-hidden rounded-[22px] border"
      style={{
        backgroundColor: 'var(--muse-bg-card)',
        borderColor: 'var(--muse-border-default)',
        boxShadow: 'var(--muse-shadow-card)',
      }}
    >
      {/* 浏览器顶栏 */}
      <div
        className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5"
        style={{
          backgroundColor: 'var(--muse-bg-panel)',
          borderColor: 'var(--muse-border-subtle)',
        }}
      >
        <div
          className="flex min-w-0 flex-1 items-center gap-2 rounded-full px-2.5 py-1 text-[11.5px]"
          style={{ backgroundColor: 'var(--muse-bg-input)' }}
        >
          <Lock className="h-3 w-3 shrink-0 opacity-60" />
          <span className="truncate font-mono" style={{ color: 'var(--muse-text-secondary)' }}>
            {vm.url}
          </span>
        </div>
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
          style={{
            color: statusColor,
            backgroundColor: `color-mix(in srgb, ${statusColor} 12%, transparent)`,
          }}
        >
          <Globe className={`h-3 w-3 ${isRunning ? 'animate-pulse' : ''}`} />
          {statusText}
        </span>
      </div>

      {/* 隔离 VM 浏览器实时视窗 */}
      <div
        className="relative h-[156px] overflow-hidden px-4 py-3"
        style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
      >
        <div className="flex gap-3.5">
          <img
            src={MUSE_ASSETS.shalottCover}
            alt="Pre-Raphaelite reference"
            className="h-[118px] w-[118px] shrink-0 rounded-xl object-cover shadow-sm"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-[13px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
              {tb(vm.pageTitle)}
            </p>
            <div className="h-2 w-4/5 rounded-full" style={{ backgroundColor: 'var(--muse-bg-bubble)' }} />
            <div className="h-2 w-3/5 rounded-full" style={{ backgroundColor: 'var(--muse-bg-bubble)' }} />
            <p className="pt-1 text-[12px] leading-relaxed" style={{ color: 'var(--muse-text-secondary)' }}>
              {tb(vm.extractedNote)}
            </p>
          </div>
        </div>

        {/* 模拟 VM 光标 + 移动点击涟漪圈 */}
        <motion.div
          animate={{ left: `${vm.cursorX}%`, top: `${vm.cursorY}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
          className="pointer-events-none absolute flex items-center gap-1"
        >
          <span
            key={`${vm.cursorX}-${vm.cursorY}`}
            aria-hidden="true"
            className="muse-vm-ripple absolute -left-1.5 -top-1.5 h-6 w-6 rounded-full border"
            style={{ borderColor: 'var(--muse-accent)' }}
          />
          <MousePointer2
            className="relative h-4 w-4 drop-shadow-sm"
            style={{ color: 'var(--muse-accent)', fill: 'var(--muse-accent)' }}
          />
          <span
            className="relative rounded-full px-1.5 py-0.5 text-[10px] font-medium text-white shadow-sm"
            style={{ backgroundColor: 'var(--muse-accent)' }}
          >
            Muse VM
          </span>
        </motion.div>

        {/* 进度条（运行中带柔和微光扫过） */}
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] overflow-hidden"
          style={{ backgroundColor: 'var(--muse-border-subtle)' }}
        >
          <div
            className="relative h-full overflow-hidden transition-all duration-500"
            style={{
              width: `${vm.progress}%`,
              backgroundColor: statusColor,
            }}
          >
            {isRunning && (
              <span
                aria-hidden="true"
                className="muse-vm-shimmer absolute inset-y-0 left-0 w-1/2"
              />
            )}
          </div>
        </div>
      </div>

      {/* 步骤清单 */}
      <div className="space-y-1.5 px-3.5 py-3">
        {vm.steps.map((step) => (
          <div key={step.id} className="flex items-center gap-2 text-[12px]">
            <motion.span
              animate={{ scale: step.done ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className="flex shrink-0"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0"
                style={{
                  color: step.done ? 'var(--muse-success)' : 'var(--muse-text-tertiary)',
                }}
              />
            </motion.span>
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
    </div>
  );
}
