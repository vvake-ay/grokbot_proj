import { useEffect, useState } from 'react';
import { Wifi } from 'lucide-react';

export interface StatusBarProps {
  visible?: boolean;
  /** 是否正在运行后台 Bot（在灵动岛上渲染微弱呼吸点） */
  working?: boolean;
  /** 是否处于云电脑人工接管态 */
  inControl?: boolean;
}

export function StatusBar({
  visible = true,
  working = false,
  inControl = false,
}: StatusBarProps) {
  const [timeText, setTimeText] = useState('9:41');

  useEffect(() => {
    // 保持 iPhone 官方样机基准时间 9:41，仅在需要时可扩展真实时钟
    setTimeText('9:41');
  }, []);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none relative z-40 flex h-[54px] w-full shrink-0 select-none items-center justify-between px-6 pt-1"
      style={{ color: 'var(--mobile-phone-text-primary)' }}
      aria-hidden="true"
    >
      {/* 左侧时间 */}
      <span className="w-[54px] text-[15px] font-semibold tracking-[-0.02em] tabular-nums">
        {timeText}
      </span>

      {/* 居中 Dynamic Island 药丸 */}
      <div
        className="relative flex h-[32px] w-[112px] items-center justify-between rounded-full bg-black px-3 shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
        style={{
          boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.22)',
        }}
      >
        <span className="flex items-center gap-1.5">
          {(working || inControl) && (
            <span
              className="animate-breathe block h-[6px] w-[6px] rounded-full"
              style={{
                backgroundColor: inControl ? '#F19D38' : '#5EB8ED',
              }}
            />
          )}
        </span>
        {/* 模拟前置原深感镜头微光 */}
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

export function HomeIndicator({ className }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none flex h-[22px] w-full shrink-0 items-end justify-center pb-[7px] ${className ?? ''}`}
      aria-hidden="true"
    >
      <div
        className="h-[5px] w-[134px] rounded-full"
        style={{
          backgroundColor: 'var(--mobile-phone-text-primary)',
          opacity: 0.28,
        }}
      />
    </div>
  );
}
