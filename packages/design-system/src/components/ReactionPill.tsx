import type { CSSProperties } from 'react';
import { cn } from './cn';

export interface ReactionPillProps {
  emoji: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function ReactionPill({
  emoji,
  count,
  active = false,
  onClick,
  className,
  style,
}: ReactionPillProps) {
  const showCount = typeof count === 'number' && count > 1;
  const sharedClass = cn(
    'gb-reaction-pill',
    'animate-reaction-pop',
    !showCount && 'gb-reaction-pill--compact',
    onClick && 'gb-reaction-pill--interactive',
    active && 'gb-reaction-pill--active',
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={sharedClass}
        style={style}
      >
        <span aria-hidden="true">{emoji}</span>
        {showCount && <span className="tabular-nums">{count}</span>}
      </button>
    );
  }

  return (
    <span className={sharedClass} style={style}>
      <span aria-hidden="true">{emoji}</span>
      {showCount && <span className="tabular-nums">{count}</span>}
    </span>
  );
}
