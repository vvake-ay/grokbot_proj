import { motion } from 'framer-motion';
import { ArrowRight, Monitor, Smartphone } from 'lucide-react';
import { BotAvatar } from '@grok-bot/design-system';
import { MuseAvatar } from '@muse/design-system';
import {
  GROK_SHOWCASE_BOTS,
  GROK_SWATCHES,
  MUSE_ACCENT_SWATCHES,
  type LandingCopy,
  type LandingLocale,
  type LandingTheme,
  type LaunchMode,
  type ProductCaseId,
  type SpecRow,
} from './content';

interface FeaturedCasesSectionProps {
  copy: LandingCopy;
  locale: LandingLocale;
  landingTheme: LandingTheme;
  onLaunchCase: (product: ProductCaseId, mode?: LaunchMode) => void;
}

function SpecTable({ rows }: { rows: SpecRow[] }) {
  return (
    <dl
      className="mt-6 border-t"
      style={{ borderColor: 'var(--ra-hairline)' }}
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-col gap-0.5 border-b py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
          style={{ borderColor: 'var(--ra-hairline)' }}
        >
          <dt
            className="shrink-0 text-[12.5px] font-medium"
            style={{ color: 'var(--ra-ink-quiet)' }}
          >
            {row.label}
          </dt>
          <dd
            className="text-[13px] leading-snug sm:text-right"
            style={{ color: 'var(--ra-ink-secondary)' }}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CaseActionBar({
  product,
  copy,
  onLaunchCase,
}: {
  product: ProductCaseId;
  copy: LandingCopy;
  onLaunchCase: (product: ProductCaseId, mode?: LaunchMode) => void;
}) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onLaunchCase(product, 'split')}
        className="ra-btn-primary h-9 px-4 text-[13px]"
      >
        <span>{copy.launchSplit}</span>
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => onLaunchCase(product, 'desktop')}
        className="ra-btn-glass h-9 px-3.5 text-[12.5px]"
      >
        <Monitor className="h-3.5 w-3.5" strokeWidth={1.7} />
        <span>{copy.launchDesktop}</span>
      </button>
      <button
        type="button"
        onClick={() => onLaunchCase(product, 'mobile')}
        className="ra-btn-glass h-9 px-3.5 text-[12.5px]"
      >
        <Smartphone className="h-3.5 w-3.5" strokeWidth={1.7} />
        <span>{copy.launchMobile}</span>
      </button>
    </div>
  );
}

export function FeaturedCasesSection({
  copy,
  locale,
  landingTheme,
  onLaunchCase,
}: FeaturedCasesSectionProps) {
  const musePillList = [copy.musePill1, copy.musePill2, copy.musePill3];

  return (
    <section
      id="cases"
      className="ra-section-divider relative w-full py-16 sm:py-20 lg:py-28"
    >
      <div className="px-4 sm:px-6 lg:px-10">
        {/* 章节眉标与标题 */}
        <div className="max-w-[720px]">
          <p
            className="font-mono text-[12px] font-medium tracking-[0.06em]"
            style={{ color: 'var(--ra-ink-quiet)' }}
          >
            {copy.casesEyebrow}
          </p>
          <h2
            className="mt-3 font-semibold"
            style={{
              fontFamily: 'var(--ra-font-display)',
              fontSize: 'clamp(26px, 3vw, 38px)',
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              color: 'var(--ra-ink-primary)',
              textWrap: 'balance',
            }}
          >
            {copy.casesTitle}
          </h2>
          <p
            className="mt-3.5 text-[15px] leading-[1.65]"
            style={{ color: 'var(--ra-ink-muted)' }}
          >
            {copy.casesLead}
          </p>
        </div>

        {/* 两张对称大气的 28px 建筑展台案例卡 */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-2">
          {/* ── Case 01 · xAI Grok Bot ── */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="ra-case-card flex flex-col"
          >
            {/* 40×40px 正交网格光学展台区 */}
            <div className="ra-optical-grid flex min-h-[250px] flex-col items-center justify-between gap-6 px-6 py-8 sm:min-h-[272px] sm:px-8">
              <div className="flex w-full items-center justify-between">
                <span
                  className="font-mono text-[11px] font-medium tracking-[0.04em]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  {copy.grokBadge}
                </span>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  SVG · 6 BLOBS
                </span>
              </div>

              {/* 6 款真实官方原生 SVG BotAvatar 角色 */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                {GROK_SHOWCASE_BOTS.map((bot) => (
                  <motion.div
                    key={bot.shape}
                    whileHover={{ y: -6, scale: 1.07 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="flex flex-col items-center gap-2"
                    title={locale === 'zh-CN' ? bot.nameZh : bot.nameEn}
                  >
                    <BotAvatar
                      shape={bot.shape}
                      size={48}
                      title={locale === 'zh-CN' ? bot.nameZh : bot.nameEn}
                    />
                    <span
                      className="font-mono text-[10.5px]"
                      style={{ color: 'var(--ra-ink-quiet)' }}
                    >
                      {locale === 'zh-CN' ? bot.nameZh : bot.nameEn}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* 实测色板小圆点条 */}
              <div
                className="flex flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-1.5"
                style={{
                  backgroundColor: 'var(--ra-surface)',
                  borderColor: 'var(--ra-hairline)',
                }}
              >
                <span
                  className="mr-1 font-mono text-[10.5px]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  {copy.grokSwatchLabel}
                </span>
                {GROK_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={`${sw.label} · ${sw.hex}`}
                    aria-label={`${sw.label} ${sw.hex}`}
                    className="h-3.5 w-3.5 rounded-full border"
                    style={{
                      backgroundColor: sw.hex,
                      borderColor: 'rgba(128, 128, 128, 0.28)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* 卡片主体 + 发丝级规格表 + 操作条 */}
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3
                  className="text-[22px] font-semibold tracking-[-0.02em] sm:text-[24px]"
                  style={{
                    fontFamily: 'var(--ra-font-display)',
                    color: 'var(--ra-ink-primary)',
                  }}
                >
                  {copy.grokTitle}
                </h3>
                <p
                  className="mt-2 text-[14.5px] leading-[1.6]"
                  style={{ color: 'var(--ra-ink-muted)' }}
                >
                  {copy.grokSubtitle}
                </p>
                <SpecTable rows={copy.grokSpecs} />
              </div>

              <CaseActionBar
                product="grok"
                copy={copy}
                onLaunchCase={onLaunchCase}
              />
            </div>
          </motion.article>

          {/* ── Case 02 · Meta Muse ── */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
            className="ra-case-card flex flex-col"
          >
            {/* 40×40px 正交网格光学展台区（隔离 data-muse-theme 以适配头像柔影） */}
            <div
              data-muse-theme={landingTheme}
              className="ra-optical-grid flex min-h-[250px] flex-col items-center justify-between gap-5 px-6 py-8 sm:min-h-[272px] sm:px-8"
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="font-mono text-[11px] font-medium tracking-[0.04em]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  {copy.museBadge}
                </span>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  MUSE · 8 ACCENTS
                </span>
              </div>

              {/* 活体毛绒 MuseAvatar + 标志性虚线建议胶囊 */}
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center justify-center">
                  <MuseAvatar size={64} status="idle" name="Meta Muse" />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {musePillList.map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full border border-dashed px-3 py-1 text-[11.5px] font-medium"
                      style={{
                        borderColor: 'var(--ra-hairline-strong)',
                        color: 'var(--ra-ink-secondary)',
                        backgroundColor: 'var(--ra-surface-glass)',
                      }}
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              {/* 8 套官方明暗自适应强调色点阵 */}
              <div
                className="flex flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-1.5"
                style={{
                  backgroundColor: 'var(--ra-surface)',
                  borderColor: 'var(--ra-hairline)',
                }}
              >
                <span
                  className="mr-1 font-mono text-[10.5px]"
                  style={{ color: 'var(--ra-ink-quiet)' }}
                >
                  {copy.museAccentLabel}
                </span>
                {MUSE_ACCENT_SWATCHES.map((sw) => (
                  <span
                    key={sw.hex}
                    title={`${sw.label} · ${sw.hex}`}
                    aria-label={`${sw.label} ${sw.hex}`}
                    className="h-3.5 w-3.5 rounded-full border"
                    style={{
                      backgroundColor: sw.hex,
                      borderColor: 'rgba(128, 128, 128, 0.24)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* 卡片主体 + 发丝级规格表 + 操作条 */}
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3
                  className="text-[22px] font-semibold tracking-[-0.02em] sm:text-[24px]"
                  style={{
                    fontFamily: 'var(--ra-font-display)',
                    color: 'var(--ra-ink-primary)',
                  }}
                >
                  {copy.museTitle}
                </h3>
                <p
                  className="mt-2 text-[14.5px] leading-[1.6]"
                  style={{ color: 'var(--ra-ink-muted)' }}
                >
                  {copy.museSubtitle}
                </p>
                <SpecTable rows={copy.museSpecs} />
              </div>

              <CaseActionBar
                product="muse"
                copy={copy}
                onLaunchCase={onLaunchCase}
              />
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
