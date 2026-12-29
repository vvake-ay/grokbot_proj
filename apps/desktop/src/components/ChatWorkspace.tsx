import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Monitor, ScanEye, Users } from 'lucide-react';
import { BotAvatar, PillButton, StatusSpinner } from '@grok-bot/design-system';
import { useLocale, type ApprovalRuleChoice, type Bot, type Message } from '@grok-bot/core';
import { MessageBubble } from './MessageBubble';
import { Composer, type ComposerHandle } from './Composer';

export interface ChatWorkspaceProps {
  activeBot: Bot;
  allBots: Bot[];
  messages: Message[];
  cloudOpen: boolean;
  highlightedApprovalId: string | null;
  composerRef: React.RefObject<ComposerHandle | null>;
  onOpenDetails: () => void;
  onToggleCloud: () => void;
  onOpenPointChat: () => void;
  onSend: (text: string, options?: { mentions?: string[]; forceApproval?: boolean }) => void;
  onResolveApproval: (messageId: string, decision: 'approve' | 'deny', ruleChoice?: ApprovalRuleChoice) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onSelectChoice: (messageId: string, optionId: string) => void;
  onTriggerApprovalDemo: () => void;
  onToast: (text: string) => void;
}

export function ChatWorkspace({
  activeBot,
  allBots,
  messages,
  cloudOpen,
  highlightedApprovalId,
  composerRef,
  onOpenDetails,
  onToggleCloud,
  onOpenPointChat,
  onSend,
  onResolveApproval,
  onToggleReaction,
  onSelectChoice,
  onTriggerApprovalDemo,
  onToast,
}: ChatWorkspaceProps) {
  const { tx, localize } = useLocale();
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareRole, setShareRole] = useState<'collaborator' | 'viewer'>('collaborator');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isInitialMountRef = useRef(true);
  const shareRef = useRef<HTMLDivElement>(null);

  // 新消息或切换 Bot 时仅滚动内部消息容器，避免连带滚动外层嵌入页面
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      el.scrollTop = el.scrollHeight;
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [activeBot.id, messages.length, activeBot.status]);

  useEffect(() => {
    if (!shareOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [shareOpen]);

  const isWorking = activeBot.status === 'working';

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(`https://grok.com/bot/${activeBot.id}`).catch(() => {});
    setCopied(true);
    onToast(tx('已复制对话分享链接', 'Share link copied'));
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      className="relative flex flex-col flex-1 min-w-0 h-full overflow-hidden"
      style={{ backgroundColor: 'var(--grok-bot-bg-editor)' }}
    >
      {/* 悬浮顶栏 (44px+) */}
      <header
        className="flex items-center justify-between gap-2 px-3 sm:px-4 shrink-0 z-20"
        style={{ height: 52 }}
      >
        {/* 左侧弹性留白，窄容器中自动收缩以优先保留右侧操作按钮 */}
        <div className="flex-1 min-w-0 hidden sm:block" aria-hidden="true" />

        {/* 居中毛玻璃 Bot 标题药丸 */}
        <button
          type="button"
          onClick={onOpenDetails}
          className="grok-title-glass flex items-center gap-2 rounded-full pl-2 pr-3.5 h-[34px] shrink min-w-0 max-w-full transition-transform active:scale-[0.97] cursor-pointer"
          title={tx('查看 Bot 详情、记忆、定时任务与审计', 'View Bot details, memory, routines & audit log')}
        >
          <BotAvatar
            shape={activeBot.shape}
            color={activeBot.color}
            size={20}
            working={isWorking}
          />
          <span
            className="text-[13px] font-medium tracking-[-0.01em] truncate"
            style={{ color: 'var(--grok-bot-text-primary)' }}
          >
            {activeBot.name}
          </span>
        </button>

        {/* 右侧工具按钮：Share + Point & Chat + Computer（永不裁切） */}
        <div className="flex-1 min-w-fit flex items-center justify-end gap-1.5 shrink-0">
          <div className="relative" ref={shareRef}>
            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => setShareOpen((prev) => !prev)}
            >
              {tx('分享', 'Share')}
            </PillButton>

            {shareOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-72 rounded-2xl p-3.5 z-50 grok-popover-shadow animate-rich-pop"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-elevated)',
                  border: '0.5px solid var(--grok-bot-border-default)',
                }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <Users className="w-3.5 h-3.5" style={{ color: 'var(--grok-bot-text-secondary)' }} />
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                    {tx(`分享 ${activeBot.name}`, `Share ${activeBot.name}`)}
                  </span>
                </div>

                <div
                  className="flex items-center gap-1 p-1 rounded-xl mb-3"
                  style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                >
                  {(['collaborator', 'viewer'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setShareRole(role)}
                      className="flex-1 rounded-lg py-1.5 text-[12px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: shareRole === role ? 'var(--grok-bot-bg-elevated)' : 'transparent',
                        color:
                          shareRole === role
                            ? 'var(--grok-bot-text-primary)'
                            : 'var(--grok-bot-text-secondary)',
                        boxShadow: shareRole === role ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                      }}
                    >
                      {role === 'collaborator'
                        ? tx('协作者', 'Collaborator')
                        : tx('仅查看', 'Viewer')}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[12px] mb-3" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                  <span>{tx('工作区团队', 'Workspace team')}</span>
                  <span className="font-medium" style={{ color: 'var(--grok-bot-text-primary)' }}>
                    {shareRole === 'collaborator'
                      ? tx('可运行与审批', 'Can run & approve')
                      : tx('只读', 'Read-only')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="w-full flex items-center justify-center gap-1.5 rounded-full h-8 text-[12.5px] font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--grok-bot-fill-emphasis)',
                    color: 'var(--grok-bot-bubble-user-ink)',
                  }}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  <span>{copied ? tx('链接已复制', 'Link copied') : tx('复制邀请链接', 'Copy invite link')}</span>
                </button>
                <div className="mt-2 flex items-center justify-center gap-1 text-[11px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                  <Copy className="w-3 h-3" />
                  <span>grok.com/bot/{activeBot.id}</span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPointChat}
            className="w-[30px] h-[30px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--grok-bot-text-secondary)',
            }}
            title={tx('圈选对话屏幕选区 (⌥Space)', 'Point & Chat screen selection (⌥Space)')}
            aria-label={tx('圈选对话屏幕选区', 'Point & Chat screen selection')}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)';
              e.currentTarget.style.color = 'var(--grok-bot-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--grok-bot-text-secondary)';
            }}
          >
            <ScanEye className="w-4 h-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onToggleCloud}
            className="relative w-[30px] h-[30px] rounded-full flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: cloudOpen ? 'var(--grok-bot-bg-active)' : 'transparent',
              color: cloudOpen ? 'var(--grok-bot-text-primary)' : 'var(--grok-bot-text-secondary)',
            }}
            title={
              cloudOpen
                ? tx('隐藏云端电脑', 'Hide Cloud Computer')
                : tx('打开云端电脑', 'Open Cloud Computer')
            }
            aria-label={tx('切换云端电脑检视器', 'Toggle Cloud Computer panel')}
          >
            <Monitor className="w-4 h-4" strokeWidth={1.75} />
            {isWorking && (
              <span
                className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full animate-breathe"
                style={{
                  backgroundColor: 'var(--mobile-phone-dot-active, #278dcc)',
                  boxShadow: '0 0 0 1.5px var(--grok-bot-bg-editor)',
                }}
              />
            )}
          </button>
        </div>
      </header>

      {/* 对话流主滚动区 */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto grok-scrollbar px-6 pb-8"
      >
        <div className="mx-auto max-w-[740px] flex flex-col gap-3">
          {messages.length === 0 ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-center">
              <BotAvatar shape={activeBot.shape} color={activeBot.color} size={44} />
              <p className="text-[13.5px]" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                {tx(`开始与 ${activeBot.name} 的新对话`, `Start a thread with ${activeBot.name}`)}
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                bot={activeBot}
                highlightedApprovalId={highlightedApprovalId}
                onResolveApproval={(decision, ruleChoice) =>
                  onResolveApproval(msg.id, decision, ruleChoice)
                }
                onToggleReaction={(emoji) => onToggleReaction(msg.id, emoji)}
                onSelectChoice={(optionId) => onSelectChoice(msg.id, optionId)}
              />
            ))
          )}

          {/* 进行态 Pending 行：StatusSpinner + 淡化迷你 Bot 头像 + Drafting 渐显 */}
          {isWorking && (
            <div className="flex items-center gap-2.5 pl-1 pt-1 animate-pending-label-in">
              <StatusSpinner
                size={24}
                strokeWidth={1.75}
                color={activeBot.color}
                avatarShape={activeBot.shape}
                avatarColor={activeBot.color}
              />
              <span
                className="text-[13px] font-medium animate-breathe"
                style={{ color: 'var(--grok-bot-text-tertiary)' }}
              >
                {activeBot.workingLabel ? localize(activeBot.workingLabel) : tx('起草中', 'Drafting')}
              </span>
            </div>
          )}

          <div className="h-2" />
        </div>
      </div>

      {/* 底部 Composer 输入胶囊 */}
      <Composer
        ref={composerRef}
        activeBot={activeBot}
        allBots={allBots}
        onSend={onSend}
        onOpenPointChat={onOpenPointChat}
        onTriggerApprovalDemo={onTriggerApprovalDemo}
        onToast={onToast}
      />
    </section>
  );
}
