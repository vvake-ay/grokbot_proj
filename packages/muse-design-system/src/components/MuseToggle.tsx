import { cn } from './cn';

export interface MuseToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function MuseToggle({
  checked,
  onChange,
  label,
  disabled,
  className,
}: MuseToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45',
        className
      )}
      style={{
        backgroundColor: checked ? 'var(--muse-accent)' : 'var(--muse-border-strong)',
      }}
    >
      <span
        className="pointer-events-none inline-block h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200"
        style={{
          transform: checked ? 'translateX(21px)' : 'translateX(3px)',
        }}
      />
    </button>
  );
}
