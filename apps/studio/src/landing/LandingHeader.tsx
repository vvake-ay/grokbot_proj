import { useState } from 'react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import {
  GITHUB_REPO_URL,
  type LandingCopy,
  type LandingLocale,
  type LandingTheme,
  type LaunchMode,
  type ProductCaseId,
} from './content';

interface LandingHeaderProps {
  copy: LandingCopy;
  locale: LandingLocale;
  onToggleLocale: () => void;
  landingTheme: LandingTheme;
  onToggleLandingTheme: () => void;
  onLaunchCase: (product: ProductCaseId, mode?: LaunchMode) => void;
  onScrollTo: (sectionId: string) => void;
}

/** 精致几何双框镜像 Logo 图标（表达 1:1 映射与双端同源复刻） */
function BrandMirrorLogo() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2.75"
        y="3.75"
        width="12.5"
        height="12.5"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="8.75"
        y="7.75"
        width="12.5"
        height="12.5"
        rx="3.2"
        fill="var(--ra-bg)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="15" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

/** 轻量单色 GitHub 图标（lucide-react v1 移除品牌图标，使用标准 24px 路径） */
function GitHubIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function LandingHeader({
  copy,
  locale,
  onToggleLocale,
  landingTheme,
  onToggleLandingTheme,
  onLaunchCase,
  onScrollTo,
}: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'cases', label: copy.navCases },
    { id: 'craft', label: copy.navCraft },
    { id: 'metrics', label: copy.navMetrics },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onScrollTo(id);
  };

  return (
    <>
      {/* 顶部极细公告条（36px，致敬 Linear 首屏顶条） */}
      <div className="ra-top-banner relative z-30 w-full">
        <div className="ra-frame-wrap flex min-h-[36px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-2 text-[12px] leading-snug">
            <span className="ra-live-dot shrink-0" aria-hidden="true" />
            <span
              className="truncate font-medium"
              style={{ color: 'var(--ra-ink-secondary)' }}
            >
              {copy.bannerText}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onLaunchCase('grok', 'split')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[12px] font-medium transition-opacity hover:opacity-80"
            style={{ color: 'var(--ra-ink-primary)' }}
          >
            <span className="hidden sm:inline">{copy.bannerCta}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* 吸顶 72px 建筑级毛玻璃导航栏 */}
      <header className="ra-sticky-header sticky top-0 z-30 w-full">
        <div className="ra-frame-wrap flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
          {/* 顶栏底边与版心竖线交汇的 8px 空心圆制图节点 */}
          <span className="ra-corner-node ra-corner-node--left" aria-hidden="true" />
          <span className="ra-corner-node ra-corner-node--right" aria-hidden="true" />

          {/* 左：品牌标识 */}
          <button
            type="button"
            onClick={() => onScrollTo('top')}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-85"
            style={{ color: 'var(--ra-ink-primary)' }}
          >
            <BrandMirrorLogo />
            <span className="flex items-baseline gap-2">
              <span
                className="text-[14.5px] font-semibold tracking-[-0.02em]"
                style={{ fontFamily: 'var(--ra-font-display)' }}
              >
                Replicate Anything
              </span>
              {locale === 'zh-CN' && (
                <span
                  className="hidden text-[12px] font-normal sm:inline"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  {copy.brandSub}
                </span>
              )}
            </span>
          </button>

          {/* 中：居中胶囊锚点导航（桌面端显示） */}
          <nav
            aria-label={locale === 'zh-CN' ? '主导航' : 'Primary Navigation'}
            className="ra-nav-capsule hidden items-center gap-0.5 p-1 lg:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="ra-btn-ghost h-8 px-3.5 text-[13px]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* 右：控制区（中/EN、Obsidian/Ivory、GitHub、进入工作台） */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleLocale}
              className="ra-btn-glass h-8 px-2.5 text-[12px] sm:px-3"
              aria-label={locale === 'zh-CN' ? '切换至英文' : 'Switch to Chinese'}
              title={locale === 'zh-CN' ? '切换至英文' : 'Switch to Chinese'}
            >
              <span
                className="font-mono tracking-[0.01em]"
                style={{
                  color:
                    locale === 'zh-CN'
                      ? 'var(--ra-ink-primary)'
                      : 'var(--ra-ink-quiet)',
                }}
              >
                中
              </span>
              <span style={{ color: 'var(--ra-hairline-strong)' }}>/</span>
              <span
                className="font-mono tracking-[0.01em]"
                style={{
                  color:
                    locale === 'en'
                      ? 'var(--ra-ink-primary)'
                      : 'var(--ra-ink-quiet)',
                }}
              >
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLandingTheme}
              className="ra-btn-glass h-8 px-2.5 text-[12px] sm:px-3"
              aria-label={
                landingTheme === 'dark'
                  ? locale === 'zh-CN'
                    ? '切换至浅色纸感主题'
                    : 'Switch to Ivory light theme'
                  : locale === 'zh-CN'
                    ? '切换至深色曜石主题'
                    : 'Switch to Obsidian dark theme'
              }
              title={
                landingTheme === 'dark'
                  ? `${copy.themeLabelDark} → ${copy.themeLabelLight}`
                  : `${copy.themeLabelLight} → ${copy.themeLabelDark}`
              }
            >
              {landingTheme === 'dark' ? (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.8} />
              ) : (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
              <span className="hidden md:inline font-mono text-[11.5px]">
                {landingTheme === 'dark'
                  ? copy.themeLabelDark
                  : copy.themeLabelLight}
              </span>
            </button>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="ra-btn-glass hidden h-8 w-8 items-center justify-center sm:inline-flex"
              aria-label="GitHub Repository"
              title="GitHub"
            >
              <GitHubIcon />
            </a>

            <button
              type="button"
              onClick={() => onLaunchCase('grok', 'split')}
              className="ra-btn-primary hidden h-8 px-3.5 text-[12.5px] sm:inline-flex lg:h-9 lg:px-4 lg:text-[13px]"
            >
              {copy.navEnterStudio}
            </button>

            {/* 移动端简洁菜单按钮 */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="ra-btn-glass inline-flex h-8 w-8 items-center justify-center lg:hidden"
              aria-label={locale === 'zh-CN' ? '导航菜单' : 'Toggle menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        {/* 移动端下拉导航面板 */}
        {mobileMenuOpen && (
          <div
            className="border-t px-4 py-3 lg:hidden"
            style={{
              borderColor: 'var(--ra-hairline)',
              backgroundColor: 'var(--ra-bg)',
            }}
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="ra-btn-ghost h-10 w-full justify-start px-3 text-[14px]"
                >
                  {item.label}
                </button>
              ))}
              <div
                className="my-1.5 h-px w-full"
                style={{ backgroundColor: 'var(--ra-hairline)' }}
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLaunchCase('grok', 'split');
                  }}
                  className="ra-btn-primary h-9 flex-1 px-4 text-[13px]"
                >
                  {copy.navEnterStudio}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.9} />
                </button>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="ra-btn-glass h-9 w-9 shrink-0 items-center justify-center"
                  aria-label="GitHub Repository"
                >
                  <GitHubIcon />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
