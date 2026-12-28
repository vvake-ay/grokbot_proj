import {
  Bell,
  BellOff,
  CalendarClock,
  Compass,
  Moon,
  Pin,
  PinOff,
  Plus,
  ScanEye,
  Search,
  Settings,
  Sun,
  Video,
} from 'lucide-react';
import { BotAvatar, CircleIconButton } from '@grok-bot/design-system';
import { useLocale, type Bot, type ResolvedTheme } from '@grok-bot/core';

export interface SidebarProps {
  width: number;
  bots: Bot[];
  activeBotId: string;
  showTrafficLights: boolean;
  resolvedTheme: ResolvedTheme;
  onSelectBot: (botId: string) => void;
  onTogglePin: (botId: string) => void;
  onToggleMute: (botId: string) => void;
  onOpenSearch: () => void;
  onOpenCreateBot: () => void;
  onOpenExplore: () => void;
  onOpenRoutines: () => void;
  onOpenMeeting: () => void;
  onOpenPointChat: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function Sidebar({
  width,
  bots,
  activeBotId,
  showTrafficLights,
  resolvedTheme,
  onSelectBot,
  onTogglePin,
  onToggleMute,
  onOpenSearch,
  onOpenCreateBot,
  onOpenExplore,
  onOpenRoutines,
  onOpenMeeting,
  onOpenPointChat,
  onToggleTheme,
  onOpenSettings,
}: SidebarProps) {
  const { isZh, toggleLocale, tx, localize } = useLocale();
  const pinnedBots = bots.filter((b) => b.pinned);
  const regularBots = bots.filter((b) => !b.pinned);

  const navItems = [
    { id: 'explore', label: tx('探索 Bot', 'Explore Bots'), icon: Compass, onClick: onOpenExplore },
    { id: 'routines', label: tx('定时任务', 'Routines'), icon: CalendarClock, onClick: onOpenRoutines },
    { id: 'meetings', label: tx('会议', 'Meetings'), icon: Video, onClick: onOpenMeeting },
    { id: 'point', label: tx('圈选对话', 'Point & Chat'), icon: ScanEye, onClick: onOpenPointChat },
  ];

  return (
    <aside
      className="flex flex-col shrink-0 h-full select-none overflow-hidden"
      style={{
        width,
        backgroundColor: 'var(--grok-bot-bg-chrome)',
      }}
    >
      {/* 顶栏：macOS 交通灯 + 搜索 / 新建圆钮 */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2.5 shrink-0" style={{ minHeight: 56 }}>
        <div className="flex items-center gap-2">
          {showTrafficLights ? (
            <div className="flex items-center gap-2" aria-label={tx('窗口控制', 'Window controls')}>
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: '#FF5F57', boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.12)' }}
              />
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: '#FEBC2E', boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.12)' }}
              />
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: '#28C840', boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.12)' }}
              />
            </div>
          ) : (
            <span
              className="text-[13px] font-semibold tracking-tight"
              style={{ color: 'var(--grok-bot-sidebar-text-primary)' }}
            >
              Grok Bot
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <CircleIconButton
            size={36}
            variant="elevated"
            onClick={onOpenSearch}
            title={tx('搜索与命令 (⌘K)', 'Search & commands (⌘K)')}
            aria-label={tx('搜索与命令', 'Search & commands')}
          >
            <Search className="w-4 h-4" strokeWidth={1.75} />
          </CircleIconButton>
          <CircleIconButton
            size={36}
            variant="elevated"
            onClick={onOpenCreateBot}
            title={tx('新建 Bot (⌘N)', 'New Bot (⌘N)')}
            aria-label={tx('新建 Bot', 'New Bot')}
          >
            <Plus className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </CircleIconButton>
        </div>
      </div>

      {/* 可滚动 Bot 列表区域 */}
      <div className="flex-1 overflow-y-auto grok-scrollbar px-3 pb-3">
        {/* 3 列置顶 Bot 瓷砖网格 */}
        {pinnedBots.length > 0 && (
          <div className="grid grid-cols-3 gap-1.5 mb-3 pt-1">
            {pinnedBots.map((bot) => {
              const isSelected = bot.id === activeBotId;
              const isWorking = bot.status === 'working';
              const needsApproval = bot.status === 'needs_approval';
              const hasUnread = bot.unreadCount > 0 && !isSelected;

              return (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => onSelectBot(bot.id)}
                  className="group relative flex flex-col items-center justify-center rounded-xl transition-colors duration-150 press-scale-card cursor-pointer"
                  style={{
                    minHeight: 92,
                    padding: '10px 6px 8px',
                    gap: 8,
                    backgroundColor: isSelected ? 'var(--grok-bot-sidebar-selected)' : 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <BotAvatar
                    shape={bot.shape}
                    color={bot.color}
                    size={48}
                    working={isWorking}
                    needsApproval={needsApproval && !isSelected}
                    unread={hasUnread && !needsApproval}
                  />
                  <span
                    className="w-full truncate text-center text-[12.5px] leading-tight font-medium tracking-[-0.01em]"
                    style={{
                      color: isSelected
                        ? 'var(--grok-bot-sidebar-text-primary)'
                        : 'var(--grok-bot-sidebar-text-secondary)',
                    }}
                  >
                    {bot.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 常规 Bot 列表行 */}
        <div className="flex flex-col gap-0.5">
          {regularBots.map((bot, idx) => {
            const isSelected = bot.id === activeBotId;
            const isWorking = bot.status === 'working';
            const needsApproval = bot.status === 'needs_approval';
            const hasUnread = bot.unreadCount > 0 && !isSelected;

            return (
              <div
                key={bot.id}
                onClick={() => onSelectBot(bot.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBot(bot.id);
                  }
                }}
                className="group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 cursor-pointer transition-colors duration-150 animate-row-enter press-scale-row"
                style={{
                  animationDelay: `${Math.min(idx * 30, 180)}ms`,
                  backgroundColor: isSelected ? 'var(--grok-bot-sidebar-selected)' : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <BotAvatar
                  shape={bot.shape}
                  color={bot.color}
                  size={32}
                  working={isWorking}
                  needsApproval={needsApproval && !isSelected}
                  unread={hasUnread && !needsApproval}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="truncate text-[13.5px] font-medium leading-[18px] tracking-[-0.01em]"
                      style={{ color: 'var(--grok-bot-sidebar-text-primary)' }}
                    >
                      {bot.name}
                    </span>
                    {bot.muted && (
                      <BellOff
                        className="w-3 h-3 shrink-0 opacity-50"
                        style={{ color: 'var(--grok-bot-sidebar-text-tertiary)' }}
                      />
                    )}
                  </div>
                  <p
                    className="truncate text-[12px] leading-[16px]"
                    style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
                  >
                    {isWorking && bot.workingLabel ? `${localize(bot.workingLabel)}…` : localize(bot.lastPreview)}
                  </p>
                </div>

                {/* 悬停快捷操作：Pin / Mute */}
                <div
                  className="hidden group-hover:flex items-center gap-0.5 shrink-0 pl-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onTogglePin(bot.id)}
                    className="p-1 rounded-md transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
                    title={bot.pinned ? tx('取消置顶', 'Unpin') : tx('置顶', 'Pin')}
                    aria-label={bot.pinned ? tx('取消置顶', 'Unpin') : tx('置顶', 'Pin')}
                  >
                    {bot.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMute(bot.id)}
                    className="p-1 rounded-md transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
                    title={bot.muted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}
                    aria-label={bot.muted ? tx('取消静音', 'Unmute') : tx('静音', 'Mute')}
                  >
                    {bot.muted ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 克制快捷导航 */}
        <div
          className="mt-4 pt-3 flex flex-col gap-0.5"
          style={{ borderTop: '0.5px solid var(--grok-bot-border-default)' }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors text-left cursor-pointer"
                style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
                  e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-secondary)';
                }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 底部用户资料栏 (52px) */}
      <div
        className="flex items-center justify-between gap-2 px-3 shrink-0"
        style={{
          height: 52,
          borderTop: '0.5px solid var(--grok-bot-border-default)',
        }}
      >
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-2.5 min-w-0 flex-1 rounded-lg px-1.5 py-1 transition-colors cursor-pointer"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
            style={{
              backgroundColor: 'var(--grok-bot-bg-tertiary)',
              color: 'var(--grok-bot-sidebar-text-secondary)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            AS
          </span>
          <span
            className="truncate text-[13px] font-medium tracking-[-0.01em]"
            style={{ color: 'var(--grok-bot-sidebar-text-primary)' }}
          >
            Armand Segall
          </span>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            className="h-7 min-w-[28px] px-1.5 rounded-lg flex items-center justify-center text-[11px] font-semibold tracking-tight transition-colors cursor-pointer"
            style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
            title={tx('切换为 English', 'Switch to 中文')}
            aria-label={tx('切换语言', 'Switch language')}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-secondary)';
            }}
          >
            {isZh ? '中' : 'EN'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
            title={
              resolvedTheme === 'dark'
                ? tx('切换浅色模式', 'Switch to Light mode')
                : tx('切换暗色模式', 'Switch to Dark mode')
            }
            aria-label={tx('切换明暗主题', 'Toggle theme')}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-secondary)';
            }}
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
            ) : (
              <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{ color: 'var(--grok-bot-sidebar-text-secondary)' }}
            title={tx('设置', 'Settings')}
            aria-label={tx('设置', 'Settings')}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--grok-bot-sidebar-hover)';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--grok-bot-sidebar-text-secondary)';
            }}
          >
            <Settings className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
}
