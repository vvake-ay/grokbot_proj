import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMuseLocale, useMuseStore, type MuseIdeaItem } from '@muse/core';
import { MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';
import { MobileTopHeader } from './MobileTopHeader';

export interface MobileIdeasViewProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
  onIdeaStarted: (idea: MuseIdeaItem) => void;
}

export function MobileIdeasView({
  onOpenDrawer,
  onOpenStatus,
  onIdeaStarted,
}: MobileIdeasViewProps) {
  const { tx, tb } = useMuseLocale();
  const ideas = useMuseStore((s) => s.ideas);
  const isThinking = useMuseStore((s) => s.isThinking);
  const startIdea = useMuseStore((s) => s.startIdea);

  const sections: Array<{
    key: 'featured' | 'productivity' | 'health';
    title: string;
  }> = [
    { key: 'featured', title: tx('精选', 'Featured') },
    { key: 'productivity', title: tx('效率提升', 'Productivity') },
    { key: 'health', title: tx('健康与健身', 'Health & Fitness') },
  ];

  const handleEnable = (idea: MuseIdeaItem) => {
    startIdea(idea.id);
    onIdeaStarted(idea);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MobileTopHeader
        onOpenDrawer={onOpenDrawer}
        onOpenStatus={onOpenStatus}
        avatarStatus={isThinking ? 'thinking' : 'idle'}
      />

      <div className="muse-no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 pb-6 pt-[86px]">
        <h1
          className="text-[24px] font-bold tracking-[-0.03em]"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('点子', 'Ideas')}
        </h1>

        {sections.map((section) => {
          const items = ideas.filter((i) => i.section === section.key);
          if (items.length === 0) return null;
          return (
            <section key={section.key}>
              <h2
                className="mb-2.5 text-[13px] font-semibold tracking-[0.01em]"
                style={{ color: 'var(--muse-text-secondary)' }}
              >
                {section.title}
              </h2>
              <div className="space-y-2.5">
                {items.map((idea, idx) => (
                  <motion.div
                    key={idea.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...MUSE_SPRING_POP, delay: idx * 0.035 }}
                    className="muse-mobile-card rounded-[20px] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] text-[20px]"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        {idea.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3
                          className="text-[14px] font-semibold leading-[1.35]"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          {tb(idea.title)}
                        </h3>
                        <p
                          className="mt-1 text-[12px] leading-[1.45]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(idea.description)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex justify-end">
                      <MusePillButton
                        variant="accent"
                        size="sm"
                        onClick={() => handleEnable(idea)}
                      >
                        {tx('一键启用', 'Try it')}
                        <ArrowRight size={13} />
                      </MusePillButton>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
