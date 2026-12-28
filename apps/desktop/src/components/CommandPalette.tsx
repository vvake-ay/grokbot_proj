import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  Compass,
  Languages,
  Moon,
  Plus,
  ScanEye,
  Search,
  Settings,
  Sun,
  Video,
} from 'lucide-react';
import { BotAvatar, GROK_EASE_OUT, Kbd } from '@grok-bot/design-system';
import { useLocale, type Bot, type ResolvedTheme } from '@grok-bot/core';

export interface CommandPaletteProps {
  open: boolean;
  bots: Bot[];
  resolvedTheme: ResolvedTheme;
  onClose: () => void;
  onSelectBot: (botId: string) => void;
  onOpenCreateBot: () => void;
  onOpenExplore: () => void;
  onOpenRoutines: () => void;
  onOpenMeeting: () => void;
  onOpenPointChat: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Bots' | 'Actions';
  label: string;
  sub: string;
  bot?: Bot;
  icon?: React.ComponentType<{ className?: string }>;
  onRun: () => void;
}

export function CommandPalette({
  open,
  bots,
  resolvedTheme,
  onClose,
  onSelectBot,
  onOpenCreateBot,
  onOpenExplore,
  onOpenRoutines,
  onOpenMeeting,
  onOpenPointChat,
  onOpenSettings,
  onToggleTheme,
}: CommandPaletteProps) {
  const { locale, toggleLocale, tx, localize } = useLocale();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allItems: PaletteItem[] = useMemo(() => {
    const botItems: PaletteItem[] = bots.map((b) => ({
      id: `bot-${b.id}`,
      group: 'Bots',
      label: b.name,
      sub: localize(b.lastPreview),
      bot: b,
      onRun: () => onSelectBot(b.id),
    }));

    const actionItems: PaletteItem[] = [
      { id: 'act-new', group: 'Actions', label: tx('新建 Bot', 'New Bot'), sub: '⌘N', icon: Plus, onRun: onOpenCreateBot },
      {
        id: 'act-explore',
        group: 'Actions',
        label: tx('探索 Bot', 'Explore Bots'),
        sub: tx('浏览现成模板市场', 'Marketplace templates'),
        icon: Compass,
        onRun: onOpenExplore,
      },
      {
        id: 'act-routines',
        group: 'Actions',
        label: tx('打开定时任务', 'Open Routines'),
        sub: tx('每周排程与触发器', 'Weekly schedule & triggers'),
        icon: CalendarClock,
        onRun: onOpenRoutines,
      },
      {
        id: 'act-meeting',
        group: 'Actions',
        label: tx('加入会议视图', 'Join Meeting Grid'),
        sub: tx('Google Meet 3×2 网格', 'Google Meet 3×2 view'),
        icon: Video,
        onRun: onOpenMeeting,
      },
      {
        id: 'act-point',
        group: 'Actions',
        label: tx('圈选对话', 'Point & Chat'),
        sub: tx('⌥Space · 屏幕选区注入', '⌥Space · Screen selection'),
        icon: ScanEye,
        onRun: onOpenPointChat,
      },
      {
        id: 'act-lang',
        group: 'Actions',
        label: tx('切换中英文（简体中文 / English）', 'Switch Language (EN / 中文)'),
        sub: tx('当前：简体中文', 'Current: English'),
        icon: Languages,
        onRun: toggleLocale,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label:
          resolvedTheme === 'dark'
            ? tx('切换为浅色主题', 'Switch to Light theme')
            : tx('切换为暗色主题', 'Switch to Dark theme'),
        sub: tx('外观', 'Appearance'),
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        onRun: onToggleTheme,
      },
      {
        id: 'act-settings',
        group: 'Actions',
        label: tx('打开设置', 'Open Settings'),
        sub: tx('连接器、审批规则与团队', 'Connectors, Rules & Teams'),
        icon: Settings,
        onRun: onOpenSettings,
      },
    ];

    return [...botItems, ...actionItems];
  }, [
    bots,
    resolvedTheme,
    locale,
    toggleLocale,
    onSelectBot,
    onOpenCreateBot,
    onOpenExplore,
    onOpenRoutines,
    onOpenMeeting,
    onOpenPointChat,
    onToggleTheme,
    onOpenSettings,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onRun();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(3px)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.18, ease: GROK_EASE_OUT }}
            className="relative z-10 w-full max-w-[540px] rounded-2xl overflow-hidden grok-popover-shadow"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
            onKeyDown={handleKeyDown}
          >
            {/* 搜索栏 */}
            <div
              className="flex items-center gap-2.5 px-4 h-12"
              style={{ borderBottom: '0.5px solid var(--grok-bot-border-default)' }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--grok-bot-text-tertiary)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={tx('搜索 Bot、命令或操作…', 'Search Bots, commands, or actions…')}
                className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-[color:var(--grok-bot-text-tertiary)]"
                style={{ color: 'var(--grok-bot-text-primary)' }}
              />
              <Kbd>Esc</Kbd>
            </div>

            {/* 结果列表 */}
            <div className="max-h-[340px] overflow-y-auto grok-scrollbar p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-[13px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                  {tx(`未找到“${query}”的相关结果`, `No results for “${query}”`)}
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.onRun();
                        onClose();
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--grok-bot-bg-hover)' : 'transparent',
                      }}
                    >
                      {item.bot ? (
                        <BotAvatar shape={item.bot.shape} color={item.bot.color} size={24} />
                      ) : Icon ? (
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--grok-bot-bg-card)',
                            color: 'var(--grok-bot-text-secondary)',
                          }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-medium truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                          {item.label}
                        </div>
                        <div className="text-[11.5px] truncate" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                          {item.sub}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
