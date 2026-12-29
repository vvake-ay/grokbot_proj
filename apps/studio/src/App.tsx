import { useCallback, useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { initCrossTabSync, useGrokBotStore, useLocale } from '@grok-bot/core';
import { DesktopApp } from '@grok-bot/desktop/App';
import { MobileApp } from '@grok-bot/mobile/App';
import { initMuseCrossTabSync, useMuseLocale, useMuseStore } from '@muse/core';
import { MuseDesktopApp } from '@muse/desktop/App';
import { MuseMobileApp } from '@muse/mobile/App';
import { IPhoneFrame } from './components/IPhoneFrame';
import {
  StudioToolbar,
  type StudioProductMode,
  type StudioViewMode,
} from './components/StudioToolbar';
import { LandingPage } from './landing/LandingPage';

type StudioSurface = 'landing' | 'studio';
type LandingTheme = 'dark' | 'light';

const TOOLBAR_HEIGHT = 44;
const SPLIT_HORIZONTAL_BREAKPOINT = 1180;
const LANDING_THEME_STORAGE_KEY = 'ra-landing-theme-v1';

interface ViewportSize {
  width: number;
  height: number;
}

function readViewportSize(): ViewportSize {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900 };
  }
  return { width: window.innerWidth, height: window.innerHeight };
}

function readInitialSurface(): StudioSurface {
  if (typeof window === 'undefined') {
    return 'landing';
  }
  const view = new URLSearchParams(window.location.search).get('view');
  return view === 'studio' ? 'studio' : 'landing';
}

function readInitialProduct(): StudioProductMode {
  if (typeof window === 'undefined') {
    return 'muse';
  }
  const param = new URLSearchParams(window.location.search).get('app');
  return param === 'grok' ? 'grok' : 'muse';
}

function readInitialMode(): StudioViewMode {
  if (typeof window === 'undefined') {
    return 'split';
  }
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param === 'desktop' || param === 'mobile' || param === 'split') {
    return param;
  }
  return 'split';
}

function readInitialLandingTheme(): LandingTheme {
  if (typeof window === 'undefined') {
    return 'dark';
  }
  try {
    const saved = window.localStorage.getItem(LANDING_THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // 忽略隐私模式或禁用存储异常
  }
  return 'dark';
}

function replaceStudioUrl(nextProduct: StudioProductMode, nextMode: StudioViewMode) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set('view', 'studio');
  url.searchParams.set('app', nextProduct);
  url.searchParams.set('mode', nextMode);
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

export function App() {
  const grokLocale = useLocale();
  const grokResolvedTheme = useGrokBotStore((s) => s.resolvedTheme);

  const museLocale = useMuseLocale();
  const museResolvedTheme = useMuseStore((s) => s.resolvedTheme);
  const museAccentId = useMuseStore((s) => s.accentId);

  const [surface, setSurface] = useState<StudioSurface>(readInitialSurface);
  const [product, setProduct] = useState<StudioProductMode>(readInitialProduct);
  const [mode, setMode] = useState<StudioViewMode>(readInitialMode);
  const [showPhoneFrame, setShowPhoneFrame] = useState(true);
  const [landingTheme, setLandingTheme] = useState<LandingTheme>(readInitialLandingTheme);
  const [viewport, setViewport] = useState<ViewportSize>(readViewportSize);

  const isLanding = surface === 'landing';
  const isMuse = product === 'muse';
  const activeTheme = isLanding
    ? landingTheme
    : isMuse
      ? museResolvedTheme
      : grokResolvedTheme;
  const activeLocale = isMuse ? museLocale.locale : grokLocale.locale;
  const tx = isMuse ? museLocale.tx : grokLocale.tx;

  // 挂载时同时初始化双产品跨标签页/跨端口实时同步，避免切换产品时丢同步
  useEffect(() => {
    const cleanupGrok = initCrossTabSync();
    const cleanupMuse = initMuseCrossTabSync();
    return () => {
      cleanupGrok();
      cleanupMuse();
    };
  }, []);

  // 挂载时对齐双产品语言，防止历史本地存储差异导致切换后语种不一致
  useEffect(() => {
    const grokCurrent = useGrokBotStore.getState().locale;
    const museCurrent = useMuseStore.getState().locale;
    if (grokCurrent !== museCurrent) {
      const targetLocale = isMuse ? museCurrent : grokCurrent;
      useGrokBotStore.getState().setLocale(targetLocale);
      useMuseStore.getState().setLocale(targetLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 从官网首页拉起指定案例工作台
  const handleLaunchCase = useCallback(
    (nextProduct: StudioProductMode, nextMode: StudioViewMode = 'split') => {
      setProduct(nextProduct);
      setMode(nextMode);
      setSurface('studio');
      replaceStudioUrl(nextProduct, nextMode);
    },
    [],
  );

  // 从工作台返回官网首页并清理 URL 查询参数
  const handleBackToLanding = useCallback(() => {
    setSurface('landing');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState(null, '', `${url.pathname}${url.hash}`);
    }
  }, []);

  // 切换产品模式并同步 URL 查询参数
  const handleProductChange = useCallback(
    (nextProduct: StudioProductMode) => {
      setProduct(nextProduct);
      if (surface === 'studio') {
        replaceStudioUrl(nextProduct, mode);
      }
    },
    [mode, surface],
  );

  // 切换视图模式并同步 URL 查询参数
  const handleModeChange = useCallback(
    (nextMode: StudioViewMode) => {
      setMode(nextMode);
      if (surface === 'studio') {
        replaceStudioUrl(product, nextMode);
      }
    },
    [product, surface],
  );

  // 官网与双产品全局语言 100% 统一同步切换
  const handleToggleLocale = useCallback(() => {
    const nextLocale = activeLocale === 'zh-CN' ? 'en' : 'zh-CN';
    useGrokBotStore.getState().setLocale(nextLocale);
    useMuseStore.getState().setLocale(nextLocale);
  }, [activeLocale]);

  // 官网深/浅主题切换并持久化（Linear Obsidian ↔ Anthropic Ivory）
  const handleToggleLandingTheme = useCallback(() => {
    setLandingTheme((prev) => {
      const next: LandingTheme = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LANDING_THEME_STORAGE_KEY, next);
        } catch {
          // 忽略隐私模式或禁用存储异常
        }
      }
      return next;
    });
  }, []);

  // 将解析后的主题与强调色同步至根节点，驱动设计系统令牌与双端主题切换
  useEffect(() => {
    const root = document.documentElement;
    // 官网模式完全依赖 .ra-landing[data-ra-theme]，禁止向 <html> 挂全局 .dark 或 data-theme="dark"，
    // 防止 glass.css 中的 `.dark .ios-glass` 与 `[data-theme="dark"] .ios-glass` 穿透污染 Hero 舞台内浅色 <MobileApp /> / <DesktopApp />
    if (isLanding) {
      delete root.dataset.theme;
      root.classList.remove('dark');
    } else {
      root.dataset.theme = activeTheme;
      root.classList.toggle('dark', surface === 'studio' && activeTheme === 'dark');
    }
    root.style.colorScheme = activeTheme;

    if (!isLanding && isMuse) {
      root.dataset.museTheme = museResolvedTheme;
      root.dataset.museAccent = museAccentId;
    } else {
      delete root.dataset.museTheme;
      delete root.dataset.museAccent;
    }
  }, [activeTheme, isLanding, isMuse, museAccentId, museResolvedTheme, surface]);

  // 同步文档语言属性与浏览器标题
  useEffect(() => {
    document.documentElement.lang = activeLocale;
    if (isLanding) {
      document.title =
        activeLocale === 'zh-CN'
          ? '复刻万物 · Replicate Anything — 1:1 交互产品复刻实验室'
          : 'Replicate Anything — 1:1 Interactive Product Replication Studio';
      return;
    }
    if (isMuse) {
      document.title =
        activeLocale === 'zh-CN' ? 'Meta Muse 1:1 复刻工作台' : 'Meta Muse 1:1 Studio';
    } else {
      document.title =
        activeLocale === 'zh-CN' ? 'Grok Bot 1:1 复刻工作台' : 'Grok Bot 1:1 Studio';
    }
  }, [activeLocale, isLanding, isMuse]);

  // 实时跟踪视口尺寸，确保 iPhone 样机在任意屏幕下等比缩放无溢出
  useEffect(() => {
    const handleResize = () => {
      setViewport(readViewportSize());
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (isLanding) {
    return (
      <LandingPage
        onLaunchCase={handleLaunchCase}
        locale={activeLocale}
        onToggleLocale={handleToggleLocale}
        landingTheme={landingTheme}
        onToggleLandingTheme={handleToggleLandingTheme}
      />
    );
  }

  const stageHeight = Math.max(360, viewport.height - TOOLBAR_HEIGHT);
  const isWideSplit = viewport.width >= SPLIT_HORIZONTAL_BREAKPOINT;

  // 计算双端联动右侧样机的最大可用尺寸（预留上下留白，一屏完整展示且给左侧 Desktop 充足阅读宽度）
  const splitPaddingY = stageHeight < 780 ? 20 : 32;
  const splitPhoneMaxHeight = Math.max(360, stageHeight - splitPaddingY);
  const splitPhoneMaxWidth = isWideSplit
    ? Math.min(418, Math.round(viewport.width * 0.3))
    : Math.max(260, viewport.width - 32);
  const narrowSplitPhoneMaxHeight = Math.max(460, Math.min(720, stageHeight - 28));

  // 计算手机端 1:1 居中样机的最大可用尺寸
  const soloPhoneMaxHeight = Math.max(360, stageHeight - 40);
  const soloPhoneMaxWidth = Math.max(260, viewport.width - 32);

  const phoneAriaLabel = showPhoneFrame
    ? tx('iPhone 16 Pro 实体样机（390×844）', 'iPhone 16 Pro Device Frame (390×844)')
    : tx('纯净移动端视口（390×844）', 'Clean Mobile Viewport (390×844)');

  const desktopNode = isMuse ? (
    <MuseDesktopApp embedded className="h-full w-full" />
  ) : (
    <DesktopApp embedded showTrafficLights className="h-full w-full" />
  );

  const mobileNode = isMuse ? (
    <MuseMobileApp embedded showStatusBar className="h-full w-full" />
  ) : (
    <MobileApp embedded showStatusBar className="h-full w-full" />
  );

  return (
    <div
      data-theme={activeTheme}
      data-muse-theme={isMuse ? museResolvedTheme : undefined}
      data-muse-accent={isMuse ? museAccentId : undefined}
      className={`flex h-dvh w-screen flex-col overflow-hidden ${
        activeTheme === 'dark' ? 'dark' : ''
      }`}
      style={{
        backgroundColor: 'var(--grok-bot-bg-outer)',
        color: 'var(--grok-bot-text-primary)',
      }}
    >
      <StudioToolbar
        product={product}
        onProductChange={handleProductChange}
        mode={mode}
        onModeChange={handleModeChange}
        showPhoneFrame={showPhoneFrame}
        onTogglePhoneFrame={() => setShowPhoneFrame((prev) => !prev)}
        onBackToHome={handleBackToLanding}
      />

      <main
        className="studio-canvas-bg relative min-h-0 w-full flex-1 overflow-hidden"
        style={{ height: stageHeight }}
      >
        {/* 模式 1：双端联动（宽屏左右同屏并排，窄屏垂直紧凑自适应） */}
        {mode === 'split' && (
          <div
            className={
              isWideSplit
                ? 'flex h-full w-full items-center gap-4 px-4 py-3 xl:gap-5 xl:px-5 xl:py-4'
                : 'studio-no-scrollbar flex h-full w-full flex-col items-center gap-4 overflow-y-auto px-3 py-3'
            }
          >
            {/* 左侧：完整桌面端窗口 */}
            <section
              aria-label={tx('桌面端工作台', 'Desktop Workspace')}
              className={
                isWideSplit
                  ? 'studio-desktop-shell h-full min-w-0 flex-1'
                  : 'studio-desktop-shell h-[540px] w-full shrink-0'
              }
              style={isMuse ? { backgroundColor: 'var(--muse-bg-canvas)' } : undefined}
            >
              {desktopNode}
            </section>

            {/* 右侧：真实比例 iPhone 16 Pro 实体样机框 */}
            <section
              aria-label={tx('手机端样机', 'Mobile Preview')}
              className="flex shrink-0 items-center justify-center"
            >
              <IPhoneFrame
                showFrame
                maxWidth={splitPhoneMaxWidth}
                maxHeight={isWideSplit ? splitPhoneMaxHeight : narrowSplitPhoneMaxHeight}
                ariaLabel={phoneAriaLabel}
              >
                {mobileNode}
              </IPhoneFrame>
            </section>
          </div>
        )}

        {/* 模式 2：桌面端 1:1（全视口完整工作台） */}
        {mode === 'desktop' && (
          <section
            aria-label={tx('桌面端 1:1 视图', 'Desktop 1:1 View')}
            className="h-full w-full overflow-hidden"
          >
            {desktopNode}
          </section>
        )}

        {/* 模式 3：手机端 1:1（居中实体样机 / 纯净 390×844 视口） */}
        {mode === 'mobile' && (
          <section
            aria-label={tx('手机端 1:1 视图', 'Mobile 1:1 View')}
            className="relative flex h-full w-full items-center justify-center p-4"
          >
            <IPhoneFrame
              showFrame={showPhoneFrame}
              maxWidth={soloPhoneMaxWidth}
              maxHeight={soloPhoneMaxHeight}
              ariaLabel={phoneAriaLabel}
            >
              {mobileNode}
            </IPhoneFrame>

            {/* 极轻量移动端视口切换钮（窄屏工具栏内隐藏时保留入口） */}
            <button
              type="button"
              onClick={() => setShowPhoneFrame((prev) => !prev)}
              className="fixed bottom-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors sm:hidden"
              style={{
                backgroundColor: 'var(--grok-bot-bg-elevated)',
                color: 'var(--grok-bot-text-secondary)',
                border: '0.5px solid var(--grok-bot-border-default)',
                boxShadow: 'var(--grok-shadow-popover)',
              }}
            >
              <Smartphone className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>
                {showPhoneFrame
                  ? tx('纯净视口', 'Clean View')
                  : tx('带手机外框', 'Phone Frame')}
              </span>
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
