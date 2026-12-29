import { useCallback, useRef } from 'react';
import './landing.css';
import { getLandingCopy } from './content';
import { CraftAndMetricsSection } from './CraftAndMetricsSection';
import { FeaturedCasesSection } from './FeaturedCasesSection';
import { HeroLiveStage } from './HeroLiveStage';
import { LandingHeader } from './LandingHeader';

export interface LandingPageProps {
  onLaunchCase: (
    product: 'grok' | 'muse',
    mode?: 'split' | 'desktop' | 'mobile'
  ) => void;
  locale: 'zh-CN' | 'en';
  onToggleLocale: () => void;
  landingTheme: 'dark' | 'light';
  onToggleLandingTheme: () => void;
}

export function LandingPage({
  onLaunchCase,
  locale,
  onToggleLocale,
  landingTheme,
  onToggleLandingTheme,
}: LandingPageProps): React.JSX.Element {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const copy = getLandingCopy(locale);

  const handleScrollTo = useCallback((sectionId: string) => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return;

    if (sectionId === 'top') {
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = scroller.querySelector<HTMLElement>(`#${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div
      ref={scrollContainerRef}
      data-ra-theme={landingTheme}
      className="ra-landing h-dvh w-screen overflow-y-auto overflow-x-hidden scroll-smooth"
    >
      <LandingHeader
        copy={copy}
        locale={locale}
        onToggleLocale={onToggleLocale}
        landingTheme={landingTheme}
        onToggleLandingTheme={onToggleLandingTheme}
        onLaunchCase={onLaunchCase}
        onScrollTo={handleScrollTo}
      />

      {/* 精密建筑制图骨架：1280px 贯穿全页 1px 左右竖线 */}
      <main className="ra-frame-wrap ra-blueprint-rails min-h-[calc(100dvh-108px)]">
        <HeroLiveStage
          copy={copy}
          onLaunchCase={onLaunchCase}
          onScrollToCases={() => handleScrollTo('cases')}
        />

        <FeaturedCasesSection
          copy={copy}
          locale={locale}
          landingTheme={landingTheme}
          onLaunchCase={onLaunchCase}
        />

        <CraftAndMetricsSection copy={copy} onLaunchCase={onLaunchCase} />
      </main>
    </div>
  );
}
