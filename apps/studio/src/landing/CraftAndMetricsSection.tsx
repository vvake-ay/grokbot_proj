import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  GITHUB_REPO_URL,
  type LandingCopy,
  type LaunchMode,
  type ProductCaseId,
} from './content';

interface CraftAndMetricsSectionProps {
  copy: LandingCopy;
  onLaunchCase: (product: ProductCaseId, mode?: LaunchMode) => void;
}

export function CraftAndMetricsSection({
  copy,
  onLaunchCase,
}: CraftAndMetricsSectionProps) {
  return (
    <>
      {/* Section 3 · 1:1 复刻方法论（02 / CRAFT） */}
      <section
        id="craft"
        className="ra-section-divider relative w-full py-16 sm:py-20 lg:py-28"
      >
        <div className="px-4 sm:px-6 lg:px-10">
          <div className="max-w-[680px]">
            <p
              className="font-mono text-[12px] font-medium tracking-[0.06em]"
              style={{ color: 'var(--ra-ink-quiet)' }}
            >
              {copy.craftEyebrow}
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
              {copy.craftTitle}
            </h2>
            <p
              className="mt-3.5 text-[15px] leading-[1.65]"
              style={{ color: 'var(--ra-ink-muted)' }}
            >
              {copy.craftLead}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
            {copy.craftPillars.map((pillar, idx) => (
              <motion.div
                key={pillar.index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.05,
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="ra-craft-card flex flex-col justify-between p-6"
              >
                <div>
                  <span
                    className="font-mono text-[12px] font-medium tabular-nums"
                    style={{ color: 'var(--ra-ink-quiet)' }}
                  >
                    {pillar.index}
                  </span>
                  <h3
                    className="mt-4 text-[16.5px] font-semibold tracking-[-0.015em]"
                    style={{ color: 'var(--ra-ink-primary)' }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    className="mt-2.5 text-[13.5px] leading-[1.65]"
                    style={{ color: 'var(--ra-ink-muted)' }}
                  >
                    {pillar.description}
                  </p>
                </div>

                <p
                  className="mt-6 border-t pt-3 font-mono text-[11px]"
                  style={{
                    borderColor: 'var(--ra-hairline)',
                    color: 'var(--ra-ink-quiet)',
                  }}
                >
                  {pillar.meta}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 架构指标带（4 列发丝线分隔，tabular-nums 大数字） */}
      <section
        id="metrics"
        className="ra-section-divider relative w-full"
        aria-label={copy.metricsEyebrow}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {copy.metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className={`flex flex-col gap-1.5 px-5 py-9 sm:px-8 sm:py-11 ${
                idx % 2 === 1 ? 'border-l' : ''
              } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-l' : ''}`}
              style={{ borderColor: 'var(--ra-hairline)' }}
            >
              <span
                className="font-semibold tabular-nums"
                style={{
                  fontFamily: 'var(--ra-font-display)',
                  fontSize: 'clamp(34px, 4vw, 52px)',
                  lineHeight: 1.02,
                  letterSpacing: '-0.03em',
                  color: 'var(--ra-ink-primary)',
                }}
              >
                {metric.value}
              </span>
              <span
                className="mt-1 text-[13.5px] font-medium"
                style={{ color: 'var(--ra-ink-secondary)' }}
              >
                {metric.label}
              </span>
              <span
                className="font-mono text-[11.5px]"
                style={{ color: 'var(--ra-ink-quiet)' }}
              >
                {metric.detail}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 收尾 CTA 区块 */}
      <section className="ra-section-divider relative w-full py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-10">
          <div className="max-w-[580px]">
            <h2
              className="font-semibold"
              style={{
                fontFamily: 'var(--ra-font-display)',
                fontSize: 'clamp(28px, 3.4vw, 42px)',
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
                color: 'var(--ra-ink-primary)',
                textWrap: 'balance',
              }}
            >
              {copy.ctaTitle}
            </h2>
            <p
              className="mt-3 text-[15px] leading-[1.65]"
              style={{ color: 'var(--ra-ink-muted)' }}
            >
              {copy.ctaSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchCase('grok', 'split')}
              className="ra-btn-primary h-10 px-5 text-[13.5px]"
            >
              <span>{copy.ctaPrimary}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => onLaunchCase('muse', 'split')}
              className="ra-btn-glass h-10 px-5 text-[13.5px]"
            >
              <span>{copy.ctaSecondary}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 极简 Footer */}
      <footer className="ra-section-divider relative w-full">
        <div className="flex flex-col gap-3 px-4 py-8 text-[12px] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div className="flex flex-col gap-1">
            <span
              className="font-medium"
              style={{ color: 'var(--ra-ink-secondary)' }}
            >
              {copy.footerNote}
            </span>
            <span
              className="font-mono text-[11px]"
              style={{ color: 'var(--ra-ink-quiet)' }}
            >
              {copy.footerDesignDna}
            </span>
          </div>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1 font-mono text-[12px] transition-opacity hover:opacity-80"
            style={{ color: 'var(--ra-ink-secondary)' }}
          >
            <span>{copy.footerGithub}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
          </a>
        </div>
      </footer>
    </>
  );
}
