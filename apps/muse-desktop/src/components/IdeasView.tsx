import { motion } from 'framer-motion';
import { MoreHorizontal, PanelLeft } from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_SPRING_POP } from '@muse/design-system';

export function IdeasView() {
  const { tb, tx } = useMuseLocale();
  const ideas = useMuseStore((s) => s.ideas);
  const startIdea = useMuseStore((s) => s.startIdea);

  const featured = ideas.filter((i) => i.section === 'featured');
  const productivity = ideas.filter((i) => i.section === 'productivity');
  const health = ideas.filter((i) => i.section === 'health');

  const renderGroup = (items: typeof ideas, heading?: string) => (
    <section className={heading ? 'mt-8' : 'mt-6'}>
      {heading && (
        <h2
          className="mb-3 text-[15px] font-semibold"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {heading}
        </h2>
      )}
      <div className="space-y-1.5">
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...MUSE_SPRING_POP, delay: Math.min(idx * 0.04, 0.24) }}
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => startIdea(item.id)}
            className="muse-hover-surface group flex w-full cursor-pointer items-start gap-4 rounded-2xl px-2.5 py-3 text-left"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center text-[26px] transition-transform duration-200 select-none group-hover:scale-110 group-hover:-rotate-6">
              {item.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className="text-[14.5px] font-medium leading-snug"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {tb(item.title)}
              </p>
              <p
                className="mt-0.5 text-[13px] leading-relaxed"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                {tb(item.description)}
              </p>
            </div>
            <MoreHorizontal
              className="mt-2 h-4 w-4 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-80"
              style={{ color: 'var(--muse-text-secondary)' }}
            />
          </motion.button>
        ))}
      </div>
    </section>
  );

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

      <div className="mx-auto max-w-[700px] pt-2">
        <h1
          className="text-[28px] font-bold tracking-[-0.02em]"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('点子', 'Ideas')}
        </h1>
        <p
          className="mt-2 text-[14.5px]"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {tx(
            '我一直在思考各种新奇的方式来帮你。我会把我觉得超棒的点子放在这里。',
            'I’m always thinking up fresh ways to help. You’ll find my favorite ideas here.'
          )}
        </p>

        {renderGroup(featured)}
        {renderGroup(productivity, tx('效率提升', 'Productivity'))}
        {renderGroup(health, tx('健康与健身', 'Health & Fitness'))}
      </div>
    </div>
  );
}
