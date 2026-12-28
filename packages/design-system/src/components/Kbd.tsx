import type { CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

export interface KbdProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Kbd({ children, className, style }: KbdProps) {
  return (
    <kbd className={cn('gb-kbd', className)} style={style}>
      {children}
    </kbd>
  );
}
