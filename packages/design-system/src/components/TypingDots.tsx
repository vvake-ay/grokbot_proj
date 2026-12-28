import type { CSSProperties } from 'react';
import { cn } from './cn';

export interface TypingDotsProps {
  /** 可选状态文案，如 Thinking / Drafting / Working */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function TypingDots({ label, className, style }: TypingDotsProps) {
  return (
    <span
      className={cn(className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          height: 16,
        }}
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="animate-typing-dot"
            style={{
              width: 6,
              height: 6,
              borderRadius: '9999px',
              backgroundColor: 'var(--grok-bot-text-primary)',
              animationDelay: `${index * 0.15}s`,
            }}
          />
        ))}
      </span>
      {label && (
        <span
          className="animate-pending-label-in"
          style={{
            fontSize: 13,
            lineHeight: '18px',
            color: 'var(--grok-bot-text-tertiary)',
            fontWeight: 400,
          }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
