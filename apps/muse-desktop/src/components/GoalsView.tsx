import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  CheckSquare,
  ChevronRight,
  CircleDollarSign,
  Heart,
  Monitor,
  Palette,
  PanelLeft,
  Users,
} from 'lucide-react';
import {
  GOAL_CATEGORIES,
  useMuseLocale,
  useMuseStore,
  type MuseGoalCategoryId,
} from '@muse/core';
import { MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';

const CATEGORY_ICONS: Record<MuseGoalCategoryId, typeof Heart> = {
  health: Heart,
  relationships: Users,
  finance: CircleDollarSign,
  career: Briefcase,
  hobbies: Palette,
  productivity: Monitor,
  other: CheckSquare,
};

export function GoalsView() {
  const { tb, tx } = useMuseLocale();
  const goals = useMuseStore((s) => s.goals);
  const createGoalFromCategory = useMuseStore((s) => s.createGoalFromCategory);
  const toggleGoalActive = useMuseStore((s) => s.toggleGoalActive);
  const [selectedCat, setSelectedCat] = useState<MuseGoalCategoryId | null>(null);
  const [customTitle, setCustomTitle] = useState('');

  return (
    <div
      className="muse-scroll relative flex-1 overflow-y-auto px-8 py-8"
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      <div
        className="absolute left-5 top-5 flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ color: 'var(--muse-text-secondary)' }}
      >
        <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </div>

      <div className="mx-auto max-w-[680px] pt-2">
        <h1
          className="text-[28px] font-bold tracking-[-0.02em]"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('目标', 'Goals')}
        </h1>
        <p
          className="mt-2 text-[14.5px] leading-relaxed"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {tx(
            '选择一个类别，告诉我你想要的目标，我将为你量身定制一个计划，并随着你的成长不断改进。',
            'Pick a category and tell me what you want to achieve. I’ll tailor a plan that evolves with you.'
          )}
        </p>

        {/* 创建目标 7 大类别 */}
        <h2
          className="mt-8 text-[14.5px] font-semibold"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('创建目标', 'Create a goal')}
        </h2>

        <div className="mt-2 space-y-0.5">
          {GOAL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const expanded = selectedCat === cat.id;
            return (
              <div key={cat.id}>
                <button
                  type="button"
                  onClick={() => setSelectedCat(expanded ? null : cat.id)}
                  className="muse-hover-surface flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-3 text-left"
                >
                  <span className="flex items-center gap-3.5">
                    <Icon
                      className="h-[19px] w-[19px]"
                      strokeWidth={1.7}
                      style={{ color: 'var(--muse-text-secondary)' }}
                    />
                    <span
                      className="text-[14.5px] font-medium"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      {tb(cat.label)}
                    </span>
                  </span>
                  <ChevronRight
                    className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
                    style={{ color: 'var(--muse-text-tertiary)' }}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div
                        className="mb-2 ml-9 rounded-2xl border p-3.5"
                        style={{
                          backgroundColor: 'var(--muse-bg-panel)',
                          borderColor: 'var(--muse-border-default)',
                        }}
                      >
                        <p
                          className="text-[12.5px]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(cat.description)}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <input
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder={tb(cat.sampleTitle)}
                            className="min-w-[200px] flex-1 rounded-full border px-3.5 py-1.5 text-[13px] outline-none"
                            style={{
                              backgroundColor: 'var(--muse-bg-input)',
                              borderColor: 'var(--muse-border-default)',
                              color: 'var(--muse-text-primary)',
                            }}
                          />
                          <MusePillButton
                            variant="accent"
                            size="sm"
                            onClick={() => {
                              createGoalFromCategory(cat.id, customTitle);
                              setCustomTitle('');
                              setSelectedCat(null);
                            }}
                          >
                            {tx('创建计划', 'Start plan')}
                          </MusePillButton>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* 进行中的目标 */}
        {goals.length > 0 && (
          <section className="mt-10">
            <h2
              className="mb-3 text-[14.5px] font-semibold"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              {tx('进行中', 'Active goals')}
            </h2>
            <div className="space-y-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-2xl border p-4"
                  style={{
                    backgroundColor: 'var(--muse-bg-card)',
                    borderColor: 'var(--muse-border-default)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className="text-[14px] font-semibold"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(goal.title)}
                      </p>
                      <p
                        className="mt-0.5 text-[12px]"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {tb(goal.cadence)} · {tb(goal.nextStep)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleGoalActive(goal.id)}
                      className="cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                      style={{
                        backgroundColor: goal.active
                          ? 'var(--muse-accent-soft)'
                          : 'var(--muse-bg-bubble)',
                        color: goal.active
                          ? 'var(--muse-accent-text)'
                          : 'var(--muse-text-secondary)',
                      }}
                    >
                      {goal.active ? tx('跟进中', 'Active') : tx('已暂停', 'Paused')}
                    </button>
                  </div>
                  <div
                    className="mt-3 h-1.5 overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                  >
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.max(0, Math.min(1, goal.progress / 100)) }}
                      transition={MUSE_SPRING_POP}
                      className="h-full origin-left rounded-full"
                      style={{
                        backgroundColor: 'var(--muse-accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
