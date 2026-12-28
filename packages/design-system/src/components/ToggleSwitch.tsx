import { motion } from 'framer-motion';
import { GROK_SPRING_TAB } from '../motion/springs';
import { cn } from './cn';

export type ToggleSwitchSize = 'sm' | 'md';

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: ToggleSwitchSize;
  className?: string;
  'aria-label'?: string;
}

const SIZE_MAP: Record<ToggleSwitchSize, { trackW: number; trackH: number; thumb: number; pad: number }> = {
  sm: { trackW: 36, trackH: 22, thumb: 18, pad: 2 },
  md: { trackW: 51, trackH: 31, thumb: 27, pad: 2 },
};

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  className,
  'aria-label': ariaLabel,
}: ToggleSwitchProps) {
  const { trackW, trackH, thumb, pad } = SIZE_MAP[size];
  const travel = trackW - thumb - pad * 2;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      data-checked={checked ? 'true' : 'false'}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={cn('gb-toggle', className)}
      style={{
        width: trackW,
        height: trackH,
        padding: pad,
      }}
    >
      <motion.span
        aria-hidden="true"
        className="gb-toggle__thumb"
        style={{ width: thumb, height: thumb }}
        initial={false}
        animate={{ x: checked ? travel : 0 }}
        transition={GROK_SPRING_TAB}
      />
    </button>
  );
}
