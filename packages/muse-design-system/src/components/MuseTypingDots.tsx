import { cn } from './cn';

export function MuseTypingDots({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)} aria-label="typing">
      <span
        className="muse-dot-1 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'var(--muse-text-tertiary)' }}
      />
      <span
        className="muse-dot-2 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'var(--muse-text-tertiary)' }}
      />
      <span
        className="muse-dot-3 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'var(--muse-text-tertiary)' }}
      />
    </span>
  );
}
