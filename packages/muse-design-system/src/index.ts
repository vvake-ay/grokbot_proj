import musePlushAvatar from './assets/muse-plush-avatar.jpg';
import museConnectHero from './assets/muse-connect-hero.jpg';
import museShalottCover from './assets/muse-shalott-cover.jpg';
import museMythFeed from './assets/muse-myth-feed.jpg';

export const MUSE_ASSETS = {
  plushAvatar: musePlushAvatar,
  connectHero: museConnectHero,
  shalottCover: museShalottCover,
  mythFeed: museMythFeed,
};

export { MuseAvatar } from './components/MuseAvatar';
export type { MuseAvatarProps, MuseAvatarStatus } from './components/MuseAvatar';

export { MusePillButton } from './components/MusePillButton';
export type { MusePillButtonProps } from './components/MusePillButton';

export { MuseToggle } from './components/MuseToggle';
export type { MuseToggleProps } from './components/MuseToggle';

export { MuseTypingDots } from './components/MuseTypingDots';
export { MuseWaveform } from './components/MuseWaveform';
export { cn } from './components/cn';

export {
  MUSE_SPRING_SOFT,
  MUSE_SPRING_POP,
  MUSE_SPRING_DRAWER,
} from './motion/springs';
