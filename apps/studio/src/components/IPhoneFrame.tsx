import type { ReactNode } from 'react';
import { useLocale } from '@grok-bot/core';

export interface IPhoneFrameProps {
  /** 是否显示钛金属手机外框（false 为纯净 390×844 视口） */
  showFrame?: boolean;
  /** 可用最大宽度（px），用于自动等比缩放 */
  maxWidth: number;
  /** 可用最大高度（px），用于自动等比缩放 */
  maxHeight: number;
  /** 内部渲染的移动端应用 */
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
}

const SCREEN_WIDTH = 390;
const SCREEN_HEIGHT = 844;
const CHASSIS_WIDTH = 414;
const CHASSIS_HEIGHT = 868;
const MIN_SCALE = 0.48;
const MAX_SCALE = 1;

export function IPhoneFrame({
  showFrame = true,
  maxWidth,
  maxHeight,
  children,
  ariaLabel,
  className = '',
}: IPhoneFrameProps) {
  const { tx } = useLocale();
  const baseWidth = showFrame ? CHASSIS_WIDTH : SCREEN_WIDTH;
  const baseHeight = showFrame ? CHASSIS_HEIGHT : SCREEN_HEIGHT;

  // 为两侧物理按键预留 6px 余量，保证缩放后绝不裁切
  const widthBudget = showFrame ? Math.max(200, maxWidth - 6) : Math.max(200, maxWidth);
  const heightBudget = Math.max(300, maxHeight);

  const rawScale = Math.min(widthBudget / baseWidth, heightBudget / baseHeight);
  const scale = Number(Math.max(MIN_SCALE, Math.min(MAX_SCALE, rawScale)).toFixed(4));

  const scaledWidth = Math.round(baseWidth * scale);
  const scaledHeight = Math.round(baseHeight * scale);

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{
        width: scaledWidth,
        height: scaledHeight,
      }}
      data-viewport-scale={scale}
      aria-label={
        ariaLabel ??
        (showFrame
          ? tx('iPhone 16 Pro 实体样机（390×844）', 'iPhone 16 Pro Device Frame (390×844)')
          : tx('纯净移动端视口（390×844）', 'Clean Mobile Viewport (390×844)'))
      }
    >
      <div
        className="origin-top-left will-change-transform"
        style={{
          width: baseWidth,
          height: baseHeight,
          transform: `scale(${scale})`,
        }}
      >
        {showFrame ? (
          <div className="studio-iphone-chassis">
            {/* 左侧动作键（静音切换） */}
            <span
              aria-hidden="true"
              className="studio-iphone-btn studio-iphone-btn--left"
              style={{ top: 148, height: 30 }}
            />
            {/* 左侧音量 + */}
            <span
              aria-hidden="true"
              className="studio-iphone-btn studio-iphone-btn--left"
              style={{ top: 204, height: 58 }}
            />
            {/* 左侧音量 - */}
            <span
              aria-hidden="true"
              className="studio-iphone-btn studio-iphone-btn--left"
              style={{ top: 278, height: 58 }}
            />
            {/* 右侧电源键 */}
            <span
              aria-hidden="true"
              className="studio-iphone-btn studio-iphone-btn--right"
              style={{ top: 224, height: 84 }}
            />

            {/* 顶部听筒极细微缝反光 */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[5.5px] h-[2.5px] w-[52px] -translate-x-1/2 rounded-full bg-black/25"
            />

            {/* 精确 390×844 内屏视口（状态栏与灵动岛由 MobileApp 内部负责渲染） */}
            <div className="studio-iphone-bezel">
              <div className="h-full w-full overflow-hidden select-text">
                {children}
              </div>
            </div>
          </div>
        ) : (
          <div className="studio-iphone-bare">
            <div className="h-full w-full overflow-hidden select-text">
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
