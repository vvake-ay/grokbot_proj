import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export interface MusePillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'glass' | 'accent' | 'subtle' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const SIZE_MAP = {
  xs: 'h-7 px-2.5 text-[12px] gap-1',
  sm: 'h-8 px-3 text-[12.5px] gap-1.5',
  md: 'h-9 px-4 text-[13.5px] gap-1.5',
  lg: 'h-11 px-6 text-[14.5px] gap-2',
} as const;

export function MusePillButton({
  variant = 'glass',
  size = 'sm',
  className,
  style,
  children,
  ...rest
}: MusePillButtonProps) {
  const variantClass =
    variant === 'glass'
      ? 'muse-glass-pill hover:brightness-[0.98]'
      : variant === 'accent'
      ? 'font-medium hover:brightness-[1.06]'
      : variant === 'subtle'
      ? 'hover:brightness-[0.96]'
      : variant === 'outline'
      ? 'border'
      : '';

  const variantStyle =
    variant === 'glass'
      ? { color: 'var(--muse-text-primary)' }
      : variant === 'accent'
      ? {
          backgroundColor: 'var(--muse-accent)',
          color: 'var(--muse-accent-on)',
        }
      : variant === 'subtle'
      ? {
          backgroundColor: 'var(--muse-bg-bubble)',
          color: 'var(--muse-text-primary)',
        }
      : variant === 'outline'
      ? {
          backgroundColor: 'transparent',
          color: 'var(--muse-text-primary)',
          borderColor: 'var(--muse-border-default)',
        }
      : {
          backgroundColor: 'transparent',
          color: 'var(--muse-text-secondary)',
        };

  return (
    <button
      type="button"
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-full font-medium transition-all duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45',
        SIZE_MAP[size],
        variantClass,
        className
      )}
      style={{ ...variantStyle, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}
