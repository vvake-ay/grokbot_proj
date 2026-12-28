import type { CSSProperties } from 'react';
import { cn } from './cn';

export interface WaveformBarsProps {
  /** 是否处于录音跳动状态 */
  active?: boolean;
  /** 竖条数量，默认 5 */
  bars?: number;
  /** 容器高度（px），默认 18 */
  height?: number;
  /** 竖条颜色 */
  color?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_WEIGHTS = [0.55, 0.9, 1.0, 0.75, 0.48, 0.85, 0.65, 0.92, 0.5];

export function WaveformBars({
  active = true,
  bars = 5,
  height = 18,
  color = 'currentColor',
  className,
  style,
}: WaveformBarsProps) {
  const count = Math.max(3, Math.min(bars, 16));

  return (
    <span
      aria-hidden="true"
      className={cn(className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2.5,
        height,
        ...style,
      }}
    >
      {Array.from({ length: count }).map((_, index) => {
        const weight = DEFAULT_WEIGHTS[index % DEFAULT_WEIGHTS.length] ?? 0.7;
        const barH = Math.round(height * weight);
        return (
          <span
            key={index}
            className={active ? 'animate-waveform' : undefined}
            style={
              {
                display: 'block',
                width: 2.5,
                borderRadius: 9999,
                backgroundColor: color,
                '--bar-h': `${barH}px`,
                height: active ? `${barH}px` : `${Math.max(4, Math.round(barH * 0.4))}px`,
                animationDelay: `${(index * 0.11).toFixed(2)}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
