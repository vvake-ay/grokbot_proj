import { useState } from 'react';
import { motion } from 'framer-motion';
import musePlushAvatar from '../assets/muse-plush-avatar.jpg';
import { MUSE_SPRING_POP } from '../motion/springs';
import { cn } from './cn';

export type MuseAvatarStatus = 'idle' | 'thinking' | 'listening';

export interface MuseAvatarProps {
  size?: number;
  showNameTag?: boolean;
  name?: string;
  status?: MuseAvatarStatus;
  className?: string;
  onClick?: () => void;
  title?: string;
  layoutId?: string;
}

export function MuseAvatar({
  size = 44,
  showNameTag = false,
  name = 'Muse',
  status = 'idle',
  className,
  onClick,
  title,
  layoutId,
}: MuseAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const ringPadding = Math.max(3, Math.round(size * 0.065));

  const content = (
    <>
      <motion.div
        layoutId={layoutId}
        animate={{ width: size, height: size }}
        transition={MUSE_SPRING_POP}
        whileHover={{ scale: 1.06, rotate: -2 }}
        whileTap={{ scale: 0.92 }}
        className="relative flex items-center justify-center rounded-full"
      >
        {/* 思考态：平滑旋转柔光环 */}
        {status === 'thinking' && (
          <span
            aria-hidden="true"
            className="muse-avatar-thinking-ring pointer-events-none absolute rounded-full opacity-90"
            style={{
              inset: -ringPadding,
              padding: ringPadding,
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />
        )}

        {/* 聆听态：双层向外扩散的声波呼吸环 */}
        {status === 'listening' && (
          <>
            <span
              aria-hidden="true"
              className="muse-avatar-listening-ripple pointer-events-none absolute -inset-1 rounded-full border-2"
              style={{ borderColor: 'var(--muse-accent)' }}
            />
            <span
              aria-hidden="true"
              className="muse-avatar-listening-ripple--delay pointer-events-none absolute -inset-1 rounded-full border-2"
              style={{ borderColor: 'var(--muse-accent)' }}
            />
          </>
        )}

        {/* 常态呼吸浮沉层（GPU 合成） */}
        <div
          className={cn(
            'h-full w-full overflow-hidden rounded-full',
            status === 'idle' && 'muse-avatar-idle-breathe'
          )}
          style={{
            backgroundColor: '#f3efe8',
            boxShadow: 'var(--muse-shadow-avatar)',
          }}
        >
          {!imgError ? (
            <img
              src={musePlushAvatar}
              alt={name}
              draggable={false}
              onError={() => setImgError(true)}
              className="h-full w-full scale-[1.12] object-cover object-[50%_54%]"
            />
          ) : (
            <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
              <rect width="64" height="64" fill="#efe7da" />
              <ellipse cx="32" cy="36" rx="22" ry="20" fill="#e6dac6" />
              <ellipse cx="32" cy="34" rx="14" ry="12" fill="#f7dfd0" />
              <circle cx="26.5" cy="32.5" r="2.1" fill="#231f20" />
              <circle cx="37.5" cy="32.5" r="2.1" fill="#231f20" />
              <path
                d="M28.5 38c1.9 1.6 5.1 1.6 7 0"
                fill="none"
                stroke="#6e5348"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </motion.div>

      {showNameTag && (
        <span
          className="mt-1 rounded-full px-2 py-0.5 text-[11px] font-medium tracking-[-0.01em]"
          style={{
            color: 'var(--muse-text-secondary)',
            backgroundColor: 'color-mix(in srgb, var(--muse-bg-canvas) 82%, transparent)',
          }}
        >
          {name}
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        className={cn(
          'relative inline-flex cursor-pointer flex-col items-center select-none',
          className
        )}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      title={title}
      className={cn('relative inline-flex flex-col items-center select-none', className)}
    >
      {content}
    </div>
  );
}
