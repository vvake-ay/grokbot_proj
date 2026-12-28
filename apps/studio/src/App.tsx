import { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { initCrossTabSync, useGrokBotStore, useLocale } from '@grok-bot/core';
import { DesktopApp } from '@grok-bot/desktop/App';
import { MobileApp } from '@grok-bot/mobile/App';
import { IPhoneFrame } from './components/IPhoneFrame';
import { StudioToolbar, type StudioViewMode } from './components/StudioToolbar';

const TOOLBAR_HEIGHT = 44;
const SPLIT_HORIZONTAL_BREAKPOINT = 1180;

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

export function App() {
  const { locale, tx } = useLocale();
  const resolvedTheme = useGrokBotStore((s) => s.resolvedTheme);
  const [mode, setMode] = useState<StudioViewMode>('split');
  const [showPhoneFrame, setShowPhoneFrame] = useState(true);
  const [viewport, setViewport] = useState<ViewportSize>(readViewportSize);

  // 初始化跨标签页/跨端口实时同步
  useEffect(() => {
    const cleanup = initCrossTabSync();
    return () => {
      cleanup();
    };
  }, []);

  // 将解析后的主题同步至根节点，驱动设计系统令牌与双端主题切换
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  // 同步文档语言属性与浏览器标题
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === 'zh-CN' ? 'Grok Bot 1:1 复刻工作台' : 'Grok Bot 1:1 Studio';
  }, [locale]);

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

  return (
    <div
      data-theme={resolvedTheme}
      className={`flex h-dvh w-screen flex-col overflow-hidden ${
        resolvedTheme === 'dark' ? 'dark' : ''
      }`}
      style={{
        backgroundColor: 'var(--grok-bot-bg-outer)',
        color: 'var(--grok-bot-text-primary)',
      }}
    >
      <StudioToolbar
        mode={mode}
        onModeChange={setMode}
        showPhoneFrame={showPhoneFrame}
        onTogglePhoneFrame={() => setShowPhoneFrame((prev) => !prev)}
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
            >
              <DesktopApp embedded showTrafficLights className="h-full w-full" />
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
              >
                <MobileApp embedded showStatusBar className="h-full w-full" />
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
            <DesktopApp embedded showTrafficLights className="h-full w-full" />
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
            >
              <MobileApp embedded showStatusBar className="h-full w-full" />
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
