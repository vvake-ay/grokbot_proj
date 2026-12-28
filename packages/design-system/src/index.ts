export const DESIGN_SYSTEM_VERSION = '0.1.0';

/* 原生 SVG 几何 Blob 头像系统 */
export {
  BotAvatar,
  type BotAvatarProps,
} from './avatars/BotAvatar';
export {
  BOT_MARKS,
  BOT_SHAPE_IDS,
  BOT_COLOR_PALETTE,
  MEETING_INVERTED_COLORS,
  MEETING_TILE_INVERTED_MARK,
  type BotShapeId,
  type BotMarkDefinition,
  type InvertedBotMarkStyle,
} from './avatars/botMarksData';

/* 动效弹簧与缓动预设 */
export {
  GROK_SPRING_41_CSS,
  GROK_SPRING_POP,
  GROK_SPRING_SHEET,
  GROK_SPRING_DRAWER,
  GROK_SPRING_TAB,
  GROK_SPRING_SWIPE,
  GROK_EASE_OUT,
  GROK_EASE_SPRING,
  GROK_EASE_SNAP,
} from './motion/springs';

/* 共享原子 UI 组件 */
export {
  PillButton,
  type PillButtonProps,
  type PillButtonVariant,
  type PillButtonSize,
} from './components/PillButton';
export {
  CircleIconButton,
  type CircleIconButtonProps,
  type CircleIconButtonVariant,
  type CircleBadgeDot,
} from './components/CircleIconButton';
export {
  ToggleSwitch,
  type ToggleSwitchProps,
  type ToggleSwitchSize,
} from './components/ToggleSwitch';
export { TypingDots, type TypingDotsProps } from './components/TypingDots';
export { StatusSpinner, type StatusSpinnerProps } from './components/StatusSpinner';
export { WaveformBars, type WaveformBarsProps } from './components/WaveformBars';
export { ReactionPill, type ReactionPillProps } from './components/ReactionPill';
export {
  StatusBadge,
  type StatusBadgeProps,
  type StatusBadgeVariant,
} from './components/StatusBadge';
export { Kbd, type KbdProps } from './components/Kbd';
