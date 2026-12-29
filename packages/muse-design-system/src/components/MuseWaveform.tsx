import { cn } from './cn';

export function MuseWaveform({
  active = true,
  className,
  color = 'var(--muse-accent)',
}: {
  active?: boolean;
  className?: string;
  color?: string;
}) {
  const heights = [0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.4];
  return (
    <span className={cn('inline-flex h-4 items-center gap-[2.5px]', className)} aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className="w-[2.5px] rounded-full transition-transform"
          style={{
            height: `${Math.round(h * 16)}px`,
            backgroundColor: color,
            transformOrigin: 'center',
            animation: active
              ? `muse-wave-bar ${0.7 + (i % 3) * 0.16}s ease-in-out ${i * 0.08}s infinite`
              : 'none',
          }}
        />
      ))}
    </span>
  );
}
