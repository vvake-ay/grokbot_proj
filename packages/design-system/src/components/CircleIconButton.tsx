import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

export type CircleIconButtonVariant = 'elevated' | 'glass' | 'ghost';
export type CircleBadgeDot = 'blue' | 'amber' | 'none';

export interface CircleIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: CircleIconButtonVariant;
  /** 按钮直径（px），常用 36 / 40 / 44，默认 36 */
  size?: number;
  badgeDot?: CircleBadgeDot;
}

export const CircleIconButton = forwardRef<HTMLButtonElement, CircleIconButtonProps>(
  function CircleIconButton(
    {
      variant = 'elevated',
      size = 36,
      badgeDot = 'none',
      className,
      style,
      type = 'button',
      children,
      ...rest
    },
    ref,
  ) {
    const badgeColor =
      badgeDot === 'blue'
        ? 'var(--grok-bot-unread-dot, #1F6FEB)'
        : badgeDot === 'amber'
          ? 'var(--grok-bot-approval-dot, #F19D38)'
          : null;

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'gb-circle-btn',
          variant === 'glass' ? 'ios-glass' : `gb-circle-btn--${variant}`,
          className,
        )}
        style={{
          width: size,
          height: size,
          // 确保 .ios-glass 内 overflow:hidden 不裁切角标；若需角标则保持 visible
          overflow: badgeColor ? 'visible' : undefined,
          ...style,
        }}
        {...rest}
      >
        {children}
        {badgeColor && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: size >= 40 ? 2 : 0,
              right: size >= 40 ? 2 : 0,
              width: 9,
              height: 9,
              borderRadius: '9999px',
              backgroundColor: badgeColor,
              boxShadow: '0 0 0 2px var(--grok-bot-bg-elevated)',
              pointerEvents: 'none',
            }}
          />
        )}
      </button>
    );
  },
);
