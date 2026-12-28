import type { CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

export type StatusBadgeVariant = 'working' | 'control' | 'success' | 'danger' | 'neutral';

export interface StatusBadgeProps {
  variant?: StatusBadgeVariant;
  dot?: boolean;
  pulse?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function StatusBadge({
  variant = 'neutral',
  dot = true,
  pulse = false,
  icon,
  children,
  className,
  style,
}: StatusBadgeProps) {
  return (
    <span
      className={cn('gb-status-badge', `gb-status-badge--${variant}`, className)}
      style={style}
    >
      {icon ?? (
        dot && (
          <span
            aria-hidden="true"
            className={cn('gb-status-badge__dot', pulse && 'animate-breathe')}
          />
        )
      )}
      <span>{children}</span>
    </span>
  );
}
