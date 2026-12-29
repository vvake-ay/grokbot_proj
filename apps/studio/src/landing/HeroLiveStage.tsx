import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useGrokBotStore } from '@grok-bot/core';
import { BotAvatar } from '@grok-bot/design-system';
import { DesktopApp } from '@grok-bot/desktop/App';
import { MobileApp } from '@grok-bot/mobile/App';
import { useMuseStore } from '@muse/core';
import { MuseAvatar } from '@muse/design-system';
import { MuseDesktopApp } from '@muse/desktop/App';
import { MuseMobileApp } from '@muse/mobile/App';
import type { LandingCopy, LaunchMode, ProductCaseId } from './content';

interface HeroLiveStageProps {
  copy: LandingCopy;
  onLaunchCase: (product: ProductCaseId, mode?: LaunchMode) => void;
  onScrollToCases: () => void;
}

const STAGE_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 36,
  mass: 0.9,
};

export function HeroLiveStage({
  copy,
  onLaunchCase,
  onScrollToCases,
}: HeroLiveStageProps) {
  const [activeStage, setActiveStage] = useState<ProductCaseId>('grok');
  const [isMobileStage, setIsMobileStage] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  const grokResolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const museResolvedTheme = useMuseStore((s) => s.resolvedTheme);
  const museAccentId = useMuseStore((s) => s.accentId);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsMobileStage(event.matches);
    };
    sync(mq);
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
    };
  }, []);

  const stageTabs: Array<{
    id: ProductCaseId;
    label: string;
    shortLabel: string;
    icon: React.JSX.Element;
  }> = [
    {
      id: 'grok',
      label: copy.stageTabGrok,
      shortLabel: '01 · Grok Bot',
      icon: <BotAvatar shape="launch" size={18} />,
    },
    {
      id: 'muse',
      label: copy.stageTabMuse,
      shortLabel: '02 · Muse',
      icon: (
        <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
          <MuseAvatar size={18} />
        </span>
      ),
    },
  ];

  return (
    <section
      id="top"
      className="ra-hero-backdrop relative w-full pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      <div className="px-4 sm:px-6 lg:px-10">
        {/* 左对齐张力 Display H1 */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="max-w-[920px]"
        >
          <h1
            className="font-semibold"
            style={{
              fontFamily: 'var(--ra-font-display)',
              fontSize: 'clamp(34px, 4.8vw, 62px)',
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: 'var(--ra-ink-primary)',
              textWrap: 'balance',
            }}
          >
            <span className="block">{copy.heroTitleLine1}</span>
            <span
              className="mt-1.5 block font-medium"
              style={{
                fontSize: 'clamp(26px, 3.6vw, 48px)',
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
                color: 'var(--ra-ink-secondary)',
              }}
            >
              {copy.heroTitleLine2}
            </span>
          </h1>

          {/* 克制两行副标题（最大宽 640px） */}
          <p
            className="mt-6 max-w-[640px] text-[15.5px] leading-[1.65] sm:text-[16.5px]"
            style={{ color: 'var(--ra-ink-muted)' }}
          >
            {copy.heroLead}
          </p>
        </motion.div>

        {/* Linear 标志性左右不对称操作行 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
          className="mt-8 flex flex-wrap items-center justify-between gap-4 sm:mt-9"
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchCase('grok', 'split')}
              className="ra-btn-primary h-10 px-5 text-[13.5px]"
            >
              <span>{copy.heroCtaGrok}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => onLaunchCase('muse', 'split')}
              className="ra-btn-glass h-10 px-5 text-[13.5px]"
            >
              <span>{copy.heroCtaMuse}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onScrollToCases}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--ra-badge-bg)',
              borderColor: 'var(--ra-hairline)',
              color: 'var(--ra-ink-secondary)',
            }}
          >
            <span className="ra-live-dot shrink-0" aria-hidden="true" />
            <span>{copy.heroLiveBadge}</span>
            <ArrowDown className="h-3 w-3 opacity-70" strokeWidth={2} />
          </button>
        </motion.div>

        {/* Hero 下方通栏「活体实时产品舞台」 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.23, 1, 0.32, 1] }}
          className="ra-stage-shell mt-10 sm:mt-12"
        >
          {/* 舞台顶栏（46px）：左侧丝滑弹性 Tab + 右侧全屏双端联调药丸 */}
          <div className="ra-stage-topbar flex items-center justify-between gap-2 px-2.5 sm:px-4">
            <div
              role="tablist"
              aria-label={copy.stageInteractiveHint}
              className="flex min-w-0 items-center gap-1 overflow-x-auto py-1"
            >
              {stageTabs.map((tab) => {
                const isActive = activeStage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveStage(tab.id)}
                    className="relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:gap-2 sm:px-3 sm:text-[12.5px]"
                    style={{
                      color: isActive
                        ? 'var(--ra-ink-primary)'
                        : 'var(--ra-ink-muted)',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="ra-hero-stage-tab"
                        transition={STAGE_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full"
                        style={{
                          backgroundColor: 'var(--ra-tab-active-bg)',
                          border: '1px solid var(--ra-tab-active-border)',
                        }}
                      />
                    )}
                    <span className="relative z-10 inline-flex shrink-0 items-center">
                      {tab.icon}
                    </span>
                    <span className="relative z-10 font-mono text-[11.5px] tracking-[-0.01em] sm:hidden">
                      {tab.shortLabel}
                    </span>
                    <span className="relative z-10 hidden font-mono text-[12px] tracking-[-0.01em] sm:inline">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span
                className="hidden items-center gap-1.5 font-mono text-[11px] lg:inline-flex"
                style={{ color: 'var(--ra-ink-quiet)' }}
              >
                <span className="ra-live-dot" aria-hidden="true" />
                {copy.stageInteractiveHint}
              </span>
              <button
                type="button"
                onClick={() => onLaunchCase(activeStage, 'split')}
                className="ra-btn-glass h-7 px-3 text-[12px]"
              >
                <span className="hidden sm:inline">{copy.stageFullscreenCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>
          </div>

          {/* 舞台内容区：桌面端嵌入真实 DesktopApp / MuseDesktopApp，窄屏自动切为原生 MobileApp / MuseMobileApp */}
          <div className="relative h-[560px] w-full max-w-full overflow-hidden md:h-[580px] lg:h-[600px]">
            <AnimatePresence mode="wait" initial={false}>
              {activeStage === 'grok' ? (
                <motion.div
                  key={isMobileStage ? 'stage-grok-mobile' : 'stage-grok-desktop'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  data-theme={grokResolvedTheme === 'dark' ? 'cursor-dark' : 'light'}
                  className="h-full w-full overflow-hidden text-left"
                  style={{
                    colorScheme: grokResolvedTheme,
                    backgroundColor: 'var(--grok-bot-bg-editor)',
                    color: 'var(--grok-bot-text-primary)',
                  }}
                >
                  {isMobileStage ? (
                    <MobileApp
                      embedded
                      showStatusBar={false}
                      className="h-full w-full"
                    />
                  ) : (
                    <DesktopApp
                      embedded
                      showTrafficLights
                      className="h-full w-full"
                    />
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key={isMobileStage ? 'stage-muse-mobile' : 'stage-muse-desktop'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  data-muse-theme={museResolvedTheme}
                  data-muse-accent={museAccentId}
                  className="h-full w-full overflow-hidden text-left"
                  style={{
                    colorScheme: museResolvedTheme,
                    backgroundColor: 'var(--muse-bg-canvas)',
                    color: 'var(--muse-text-primary)',
                  }}
                >
                  {isMobileStage ? (
                    <MuseMobileApp
                      embedded
                      showStatusBar={false}
                      className="h-full w-full"
                    />
                  ) : (
                    <MuseDesktopApp embedded className="h-full w-full" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
