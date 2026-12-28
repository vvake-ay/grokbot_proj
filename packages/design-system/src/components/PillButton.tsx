import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn';

export type PillButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type PillButtonSize = 'xs' | 'sm' | 'md';

export interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(function PillButton(
  {
    variant = 'primary',
    size = 'sm',
    loading = false,
    icon,
    disabled,
    className,
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'gb-pill-btn',
        `gb-pill-btn--${variant}`,
        `gb-pill-btn--${size}`,
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="animate-bot-spin"
          style={{
            width: size === 'xs' ? 11 : 13,
            height: size === 'xs' ? 11 : 13,
            borderRadius: '9999px',
            border: '1.5px solid currentColor',
            borderTopColor: 'transparent',
            opacity: 0.85,
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      ) : (
        icon
      )}
      {children}
    </button>
  );
});
