import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useMuseLocale } from '@muse/core';
import { MUSE_SPRING_POP, MuseAvatar, type MuseAvatarStatus } from '@muse/design-system';

export interface MobileTopHeaderProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
  avatarStatus?: MuseAvatarStatus;
  avatarSize?: number;
  rightSlot?: ReactNode;
  hideAvatar?: boolean;
}

/**
 * 真实 Muse from Meta iOS 顶部悬浮栏：
 * 左 `=` 圆形按钮（双短横线，无文字）/ 中 大号活体毛绒头像 + 紧贴下沿的 Muse 名牌 / 右 胶囊操作区
 */
export function MobileTopHeader({
  onOpenDrawer,
  onOpenStatus,
  avatarStatus = 'idle',
  avatarSize = 56,
  rightSlot,
  hideAvatar = false,
}: MobileTopHeaderProps) {
  const { tx } = useMuseLocale();

  return (
    <>
      {/* 顶部柔和渐变遮罩 */}
      <div className="muse-mobile-top-fade pointer-events-none absolute inset-x-0 top-0 z-10 h-[106px]" />

      <header className="pointer-events-none absolute inset-x-0 top-1 z-20 flex items-start justify-between px-3.5">
        {/* 左：圆形双横线 `=` 按钮 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onOpenDrawer}
          aria-label={tx('打开导航抽屉', 'Open menu')}
          className="muse-mobile-top-pill pointer-events-auto mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="14" height="1.8" rx="0.9" fill="currentColor" />
            <rect x="1" y="6.8" width="14" height="1.8" rx="0.9" fill="currentColor" />
          </svg>
        </motion.button>

        {/* 中：大号活体毛绒 MuseAvatar + 紧贴下沿的 Muse 小名牌 */}
        <div className="pointer-events-auto flex flex-col items-center">
          {!hideAvatar && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={MUSE_SPRING_POP}
              onClick={onOpenStatus}
              aria-label={tx('查看 Muse 状态与活动', 'View Muse status and activity')}
              className="relative flex cursor-pointer flex-col items-center select-none"
            >
              <MuseAvatar size={avatarSize} name="Muse" status={avatarStatus} />
              <span
                className="muse-mobile-top-pill relative z-10 -mt-2.5 rounded-full px-2.5 py-[1px] text-[10.5px] font-semibold tracking-[-0.01em]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                Muse
              </span>
            </motion.button>
          )}
        </div>

        {/* 右：槽位（聊天页为 [📞 | 🎁]，目标页为 ...） */}
        <div className="pointer-events-auto mt-1 flex min-w-[36px] shrink-0 justify-end">
          {rightSlot}
        </div>
      </header>
    </>
  );
}
