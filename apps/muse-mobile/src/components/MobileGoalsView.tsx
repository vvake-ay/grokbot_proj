import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  Heart,
  MoreHorizontal,
  Palette,
  Plus,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  GOAL_CATEGORIES,
  useMuseLocale,
  useMuseStore,
  type MuseGoalCategoryId,
} from '@muse/core';
import { MUSE_SPRING_POP } from '@muse/design-system';
import { MobileTopHeader } from './MobileTopHeader';

export interface MobileGoalsViewProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
  onOpenSettings: () => void;
}

const CAT_ICONS: Record<MuseGoalCategoryId, typeof Heart> = {
  health: Heart,
  relationships: Users,
  finance: Wallet,
  career: Briefcase,
  hobbies: Palette,
  productivity: Zap,
  other: Sparkles,
};

/**
 * 1:1 对齐 Apple App Store「Muse from Meta」右侧真机 Goals 页：
 * 绿色圆点 `● 追踪中` / 蓝色圆点 `● 目标` / 展开式 `创建目标` 7 大类别
 */
export function MobileGoalsView({
  onOpenDrawer,
  onOpenStatus,
  onOpenSettings,
}: MobileGoalsViewProps) {
  const { tx, tb } = useMuseLocale();
  const goals = useMuseStore((s) => s.goals);
  const createGoalFromCategory = useMuseStore((s) => s.createGoalFromCategory);
  const toggleGoalActive = useMuseStore((s) => s.toggleGoalActive);
  const isThinking = useMuseStore((s) => s.isThinking);
  const showToast = useMuseStore((s) => s.showToast);

  const [showAllTracking, setShowAllTracking] = useState(false);
  const [showAllGoals, setShowAllGoals] = useState(false);
  const [expandedCat, setExpandedCat] = useState<MuseGoalCategoryId | null>(null);
  const [customTitle, setCustomTitle] = useState('');

  // 演示用追踪事项（与真实 active goals 并列展现）
  const trackingItems = [
    {
      id: 'trk-dinner',
      title: tx('周末艺术展预约', 'Museum ticket reservations'),
      subtitle: tx('西岸美术馆常设展与特展', 'West Bund Gallery evening slots'),
    },
    {
      id: 'trk-subs',
      title: tx('月度订阅巡检', 'Subscription audit'),
      subtitle: tx('自动标记 90 天未打开的应用', 'Flag unused apps before renewal'),
    },
    {
      id: 'trk-flight',
      title: tx('春季京都机票提醒', 'Spring Kyoto fare watch'),
      subtitle: tx('低于预算阈值时推送通知', 'Ping when direct fares drop'),
    },
  ];

  const visibleTracking = showAllTracking ? trackingItems : trackingItems.slice(0, 1);
  const visibleGoals = showAllGoals ? goals : goals.slice(0, 2);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MobileTopHeader
        onOpenDrawer={onOpenDrawer}
        onOpenStatus={onOpenStatus}
        avatarStatus={isThinking ? 'thinking' : 'idle'}
        rightSlot={
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenSettings}
            aria-label={tx('更多选项', 'More options')}
            className="muse-mobile-top-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            <MoreHorizontal size={18} />
          </motion.button>
        }
      />

      <div className="muse-no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pb-8 pt-[86px]">
        <h1
          className="text-[26px] font-bold tracking-[-0.03em]"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('目标', 'Goals')}
        </h1>

        {/* 绿色圆点：追踪中 */}
        <section>
          <div className="mb-2 flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: '#22c55e' }}
            />
            <h2
              className="text-[13px] font-semibold"
              style={{ color: '#16a34a' }}
            >
              {tx('追踪中', 'Tracking')}
            </h2>
          </div>

          <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
            {visibleTracking.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  showToast(tx(`已查看「${item.title}」`, `Opened ${item.title}`))
                }
                className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-transform active:scale-[0.99]"
                style={{
                  borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                }}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-[5px]"
                  style={{ border: '1.5px solid var(--muse-border-strong)' }}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-[14px] font-medium"
                    style={{ color: 'var(--muse-text-primary)' }}
                  >
                    {item.title}
                  </p>
                  <p
                    className="truncate text-[12px]"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {item.subtitle}
                  </p>
                </div>
                <ChevronRight size={15} style={{ color: 'var(--muse-text-tertiary)' }} />
              </button>
            ))}
          </div>

          {trackingItems.length > 1 && (
            <button
              type="button"
              onClick={() => setShowAllTracking((v) => !v)}
              className="mt-2 inline-flex cursor-pointer items-center gap-1 px-1 text-[12px] font-medium"
              style={{ color: 'var(--muse-text-tertiary)' }}
            >
              {showAllTracking
                ? tx('收起', 'Show less')
                : tx(`展开另外 ${trackingItems.length - 1} 项`, `Show ${trackingItems.length - 1} more`)}
              <ChevronDown
                size={13}
                className={showAllTracking ? 'rotate-180 transition-transform' : 'transition-transform'}
              />
            </button>
          )}
        </section>

        {/* 蓝色圆点：目标 */}
        <section>
          <div className="mb-2 flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: '#2563eb' }}
            />
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--muse-accent-text)' }}
            >
              {tx('目标', 'Goals')}
            </h2>
          </div>

          {goals.length === 0 ? (
            <div className="muse-mobile-inset rounded-[20px] px-4 py-5 text-center">
              <p className="text-[13px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                {tx('从下方挑选一个类别开始', 'Pick a category below to start')}
              </p>
            </div>
          ) : (
            <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
              {visibleGoals.map((goal, idx) => (
                <div
                  key={goal.id}
                  className="flex items-center gap-3 px-3.5 py-3"
                  style={{
                    borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleGoalActive(goal.id)}
                    aria-label={goal.active ? tx('暂停目标', 'Pause goal') : tx('启用目标', 'Resume goal')}
                    className="flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] transition-colors"
                    style={{
                      backgroundColor: goal.active ? 'var(--muse-accent)' : 'transparent',
                      border: goal.active ? 'none' : '1.5px solid var(--muse-border-strong)',
                      color: '#ffffff',
                    }}
                  >
                    {goal.active && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path
                          d="M1.2 4.1L3.6 6.5L8.8 1.3"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[14px] font-medium"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      {tb(goal.title)}
                    </p>
                    <p
                      className="truncate text-[12px]"
                      style={{ color: 'var(--muse-text-secondary)' }}
                    >
                      {tb(goal.nextStep)}
                    </p>
                    <div
                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: goal.progress / 100 }}
                        transition={MUSE_SPRING_POP}
                        className="h-full origin-left rounded-full"
                        style={{
                          backgroundColor: goal.active
                            ? 'var(--muse-accent)'
                            : 'var(--muse-text-tertiary)',
                        }}
                      />
                    </div>
                  </div>
                  <ChevronRight size={15} style={{ color: 'var(--muse-text-tertiary)' }} />
                </div>
              ))}
            </div>
          )}

          {goals.length > 2 && (
            <button
              type="button"
              onClick={() => setShowAllGoals((v) => !v)}
              className="mt-2 inline-flex cursor-pointer items-center gap-1 px-1 text-[12px] font-medium"
              style={{ color: 'var(--muse-text-tertiary)' }}
            >
              {showAllGoals
                ? tx('收起', 'Show less')
                : tx(`展开另外 ${goals.length - 2} 项`, `Show ${goals.length - 2} more`)}
              <ChevronDown
                size={13}
                className={showAllGoals ? 'rotate-180 transition-transform' : 'transition-transform'}
              />
            </button>
          )}
        </section>

        {/* 创建目标（7 大类别） */}
        <section>
          <h2
            className="mb-2 text-[14px] font-semibold"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tx('创建目标', 'Create a goal')}
          </h2>
          <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
            {GOAL_CATEGORIES.map((cat, idx) => {
              const Icon = CAT_ICONS[cat.id];
              const isOpen = expandedCat === cat.id;
              return (
                <div
                  key={cat.id}
                  style={{
                    borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCat(isOpen ? null : cat.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={16} style={{ color: 'var(--muse-text-secondary)' }} />
                      <span
                        className="text-[14px] font-medium"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(cat.label)}
                      </span>
                    </span>
                    <Plus
                      size={16}
                      className={isOpen ? 'rotate-45 transition-transform' : 'transition-transform'}
                      style={{ color: 'var(--muse-text-tertiary)' }}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-2 px-3.5 pb-3"
                      >
                        <p
                          className="text-[12px]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(cat.description)}
                        </p>
                        <div className="flex items-center gap-2">
                          <input
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                createGoalFromCategory(cat.id, customTitle);
                                setCustomTitle('');
                                setExpandedCat(null);
                              }
                            }}
                            placeholder={tb(cat.sampleTitle)}
                            className="min-w-0 flex-1 rounded-full px-3 py-1.5 text-[12.5px] outline-none"
                            style={{
                              backgroundColor: 'var(--muse-bg-panel)',
                              color: 'var(--muse-text-primary)',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              createGoalFromCategory(cat.id, customTitle);
                              setCustomTitle('');
                              setExpandedCat(null);
                            }}
                            className="shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold"
                            style={{
                              backgroundColor: 'var(--muse-accent)',
                              color: 'var(--muse-accent-on)',
                            }}
                          >
                            {tx('添加', 'Add')}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
