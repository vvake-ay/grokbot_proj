import type { CSSProperties } from 'react';
import { BotAvatar } from '../avatars/BotAvatar';
import type { BotShapeId } from '../avatars/botMarksData';
import { cn } from './cn';

export interface StatusSpinnerProps {
  /** 外环直径（px），默认 20 */
  size?: number;
  /** 描边粗细（px），默认 1.75 */
  strokeWidth?: number;
  /** 旋转弧颜色，默认跟随当前主题强调/工作态色 */
  color?: string;
  /** 可选中心嵌套的迷你 BotAvatar */
  avatarShape?: BotShapeId;
  avatarColor?: string;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
}

export function StatusSpinner({
  size = 20,
  strokeWidth = 1.75,
  color = 'var(--mobile-phone-dot-active, #278dcc)',
  avatarShape,
  avatarColor,
  className,
  style,
  'aria-label': ariaLabel = 'Loading',
}: StatusSpinnerProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const avatarSize = Math.max(10, Math.round(size * 0.56));

  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn(className)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="animate-bot-spin"
        aria-hidden="true"
        style={{ display: 'block' }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--grok-bot-border-default)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.28} ${circumference * 0.72}`}
        />
      </svg>
      {avatarShape && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <BotAvatar shape={avatarShape} color={avatarColor} size={avatarSize} />
        </span>
      )}
    </span>
  );
}
