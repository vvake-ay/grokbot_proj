import { Wifi } from 'lucide-react';

export interface MobileStatusBarProps {
  visible?: boolean;
  /** Muse 正在思考或执行 VM 任务时，在灵动岛左侧呈现呼吸点 */
  active?: boolean;
  /** 是否有待处理的 Sentinel 审批 */
  needsApproval?: boolean;
}

export function MobileStatusBar({
  visible = true,
  active = false,
  needsApproval = false,
}: MobileStatusBarProps) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none relative z-40 flex h-[52px] w-full shrink-0 select-none items-center justify-between px-6 pt-1"
      style={{ color: 'var(--muse-text-primary)' }}
      aria-hidden="true"
    >
      {/* 左侧时间 */}
      <span className="w-[54px] text-[15px] font-semibold tracking-[-0.02em] tabular-nums">
        9:41
      </span>

      {/* 居中灵动岛留白 */}
      <div
        className="relative flex h-[32px] w-[112px] items-center justify-between rounded-full bg-black px-3"
        style={{
          boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.08), 0 1px 3px rgba(0,0,0,0.22)',
        }}
      >
        <span className="flex items-center gap-1.5">
          {(active || needsApproval) && (
            <span
              className="muse-pulse-ring block h-[6px] w-[6px] rounded-full"
              style={{
                backgroundColor: needsApproval ? 'var(--muse-danger)' : 'var(--muse-accent)',
              }}
            />
          )}
        </span>
        <span className="h-[10px] w-[10px] rounded-full bg-[#111520] ring-1 ring-white/10" />
      </div>

      {/* 右侧信号 / Wi-Fi / 电池 */}
      <div className="flex w-[64px] items-center justify-end gap-1.5">
        <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor" aria-hidden="true">
          <rect x="0.5" y="7" width="2.5" height="3.5" rx="0.8" />
          <rect x="4.5" y="5" width="2.5" height="5.5" rx="0.8" />
          <rect x="8.5" y="2.8" width="2.5" height="7.7" rx="0.8" />
          <rect x="12.5" y="0.5" width="2.5" height="10" rx="0.8" />
        </svg>
        <Wifi size={14} strokeWidth={2.2} />
        <div className="relative flex items-center">
          <div
            className="flex h-[11.5px] w-[22px] items-center rounded-[3.2px] p-[1.5px]"
            style={{
              border: '1px solid currentColor',
              opacity: 0.9,
            }}
          >
            <div className="h-full w-[82%] rounded-[1.5px] bg-current" />
          </div>
          <div
            className="ml-[1px] h-[4px] w-[1.5px] rounded-r-full bg-current"
            style={{ opacity: 0.55 }}
          />
        </div>
      </div>
    </div>
  );
}

export function MobileHomeIndicator({ className }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none flex h-[18px] w-full shrink-0 items-end justify-center pb-[5px] ${className ?? ''}`}
      aria-hidden="true"
    >
      <div
        className="h-[4.5px] w-[128px] rounded-full"
        style={{
          backgroundColor: 'var(--muse-text-primary)',
          opacity: 0.24,
        }}
      />
    </div>
  );
}
