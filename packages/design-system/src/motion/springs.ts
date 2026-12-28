import type { Transition } from 'framer-motion';

/**
 * 41 点实测 CSS linear(...) 弹簧曲线（提取自 grok.com/product/bot，峰值 1.078 @ 37.5%）
 */
export const GROK_SPRING_41_CSS =
  'linear(0 0%, 0.0334 2.5%, 0.1181 5%, 0.2337 7.5%, 0.3639 10%, 0.4963 12.5%, 0.6218 15%, 0.7346 17.5%, 0.8311 20%, 0.9102 22.5%, 0.9718 25%, 1.0172 27.5%, 1.0482 30%, 1.0672 32.5%, 1.0764 35%, 1.078 37.5%, 1.0743 40%, 1.0669 42.5%, 1.0575 45%, 1.0472 47.5%, 1.0369 50%, 1.0273 52.5%, 1.0188 55%, 1.0116 57.5%, 1.0057 60%, 1.0012 62.5%, 0.998 65%, 0.9958 67.5%, 0.9945 70%, 0.994 72.5%, 0.9939 75%, 0.9943 77.5%, 0.9949 80%, 0.9957 82.5%, 0.9965 85%, 0.9973 87.5%, 0.998 90%, 0.9987 92.5%, 0.9992 95%, 0.9996 97.5%, 1 100%)';

/** Reaction / Notch 弹入（等效实测 41 点曲线：320 / 18 / 1） */
export const GROK_SPRING_POP: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 18,
  mass: 1,
};

/** Bottom Sheet 弹出与吸附（340 / 32 / 0.9） */
export const GROK_SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

/** 左缘右滑返回与侧栏抽屉（380 / 34 / 1） */
export const GROK_SPRING_DRAWER: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 34,
  mass: 1,
};

/** Tab 指示器切换（420 / 30） */
export const GROK_SPRING_TAB: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
};

/** 列表行左滑快捷动作（360 / 30） */
export const GROK_SPRING_SWIPE: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 30,
};

/** 标准入场缓动 */
export const GROK_EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** 弹性退出缓动 */
export const GROK_EASE_SPRING = [0.25, 1, 0.5, 1] as const;

/** 按压与吸附快缓动 */
export const GROK_EASE_SNAP = [0.2, 0, 0, 1] as const;
