import { useEffect, useRef, useState } from 'react';
import { Check, MoreHorizontal, X } from 'lucide-react';
import { PillButton, StatusSpinner } from '@grok-bot/design-system';
import type { ApprovalCardData, ApprovalRuleChoice } from '@grok-bot/core';
import { formatCountdown } from '../utils/format';

export interface ApprovalCardProps {
  approval: ApprovalCardData;
  highlighted?: boolean;
  onResolve: (decision: 'approve' | 'deny', ruleChoice?: ApprovalRuleChoice) => void;
}

const RULE_OPTIONS: { value: ApprovalRuleChoice; label: string; decision: 'approve' | 'deny' }[] = [
  { value: 'once', label: 'Allow once', decision: 'approve' },
  { value: 'always', label: 'Always allow', decision: 'approve' },
  { value: 'deny_once', label: 'Deny once', decision: 'deny' },
  { value: 'never', label: 'Never allow', decision: 'deny' },
];

export function ApprovalCard({ approval, highlighted = false, onResolve }: ApprovalCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (approval.status !== 'pending') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [approval.status]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const isPending = approval.status === 'pending';
  const isSubmitting = approval.status === 'submitting';
  const isApproved = approval.status === 'approved';
  const isDenied = approval.status === 'denied' || approval.status === 'expired';
  const isResolved = isApproved || isDenied;

  const isReviewButton = approval.secondaryLabel.toLowerCase().includes('review');

  const handleSecondary = () => {
    if (isReviewButton) {
      setExpanded((prev) => !prev);
    } else {
      onResolve('deny', 'deny_once');
    }
  };

  return (
    <div
      className={`relative rounded-2xl p-4 w-full max-w-[440px] grok-approval-shadow transition-all animate-entry-enter ${
        highlighted ? 'gb-approval-highlight' : ''
      }`}
      style={{
        backgroundColor: 'var(--grok-bot-rich-surface)',
      }}
    >
      {/* 眉标 + 倒计时 + 类别 */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className="text-[11.5px] font-medium tracking-[0.005em]"
          style={{ color: 'var(--grok-bot-rich-ink-3)' }}
        >
          {approval.eyebrow}
        </span>

        <div className="flex items-center gap-2">
          <span
            className="text-[11px] uppercase tracking-wider font-medium"
            style={{ color: 'var(--grok-bot-rich-ink-4)' }}
          >
            {approval.category}
          </span>
          {isPending && (
            <span
              className="text-[11px] tabular-nums font-mono"
              style={{ color: 'var(--grok-bot-rich-ink-3)' }}
              title="30 分钟超时自动暂停"
            >
              {formatCountdown(approval.expiresAt, now)}
            </span>
          )}
        </div>
      </div>

      {/* 标题与副标题 */}
      <div
        className="text-[14.5px] font-semibold leading-snug tracking-[-0.015em]"
        style={{ color: 'var(--grok-bot-rich-ink)' }}
      >
        {approval.title}
      </div>
      <div
        className="text-[13px] leading-snug mt-0.5"
        style={{ color: 'var(--grok-bot-rich-ink-2)' }}
      >
        {approval.subtitle}
      </div>

      {/* 平滑展开预览面板 */}
      {approval.detailPreview && (
        <div className="gb-approval-expand" data-open={expanded ? 'true' : 'false'}>
          <div>
            <div
              className="mt-3 pt-3 rounded-xl px-3 py-2.5 text-[12.5px] leading-relaxed"
              style={{
                backgroundColor: 'var(--grok-bot-bg-card)',
                border: '0.5px solid var(--grok-bot-rich-hairline)',
              }}
            >
              {approval.detailPreview.from && (
                <div className="flex gap-2 text-[11.5px] mb-1">
                  <span style={{ color: 'var(--grok-bot-rich-ink-3)', minWidth: 48 }}>From</span>
                  <span className="truncate" style={{ color: 'var(--grok-bot-rich-ink-2)' }}>
                    {approval.detailPreview.from}
                  </span>
                </div>
              )}
              {approval.detailPreview.to && (
                <div className="flex gap-2 text-[11.5px] mb-1">
                  <span style={{ color: 'var(--grok-bot-rich-ink-3)', minWidth: 48 }}>To</span>
                  <span className="truncate" style={{ color: 'var(--grok-bot-rich-ink-2)' }}>
                    {approval.detailPreview.to}
                  </span>
                </div>
              )}
              {approval.detailPreview.subject && (
                <div className="flex gap-2 text-[11.5px] mb-2">
                  <span style={{ color: 'var(--grok-bot-rich-ink-3)', minWidth: 48 }}>Subject</span>
                  <span className="font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    {approval.detailPreview.subject}
                  </span>
                </div>
              )}
              <p
                className="whitespace-pre-wrap pt-1.5"
                style={{
                  color: 'var(--grok-bot-rich-ink-2)',
                  borderTop: approval.detailPreview.subject
                    ? '0.5px solid var(--grok-bot-rich-hairline)'
                    : 'none',
                }}
              >
                {approval.detailPreview.body}
              </p>
              {approval.detailPreview.meta && approval.detailPreview.meta.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 pt-1.5 text-[11px]" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                  {approval.detailPreview.meta.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮行：未决策时显示，完成后折叠 */}
      <div className="gb-approval-expand" data-open={!isResolved ? 'true' : 'false'}>
        <div>
          <div className="flex items-center gap-2 mt-3.5 relative">
            {isSubmitting ? (
              <div className="flex items-center gap-2 py-1 text-[12.5px]" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                <StatusSpinner size={16} />
                <span>Submitting…</span>
              </div>
            ) : (
              <>
                <PillButton
                  size="sm"
                  variant="primary"
                  onClick={() => onResolve('approve', 'once')}
                >
                  {approval.primaryLabel}
                </PillButton>
                <PillButton
                  size="sm"
                  variant="secondary"
                  onClick={handleSecondary}
                >
                  {isReviewButton && expanded ? 'Hide details' : approval.secondaryLabel}
                </PillButton>

                {/* … 规则菜单 */}
                <div className="relative ml-auto" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                    style={{
                      color: 'var(--grok-bot-rich-ink-3)',
                      backgroundColor: menuOpen ? 'var(--grok-bot-rich-fill)' : 'transparent',
                    }}
                    title="更多审批规则"
                    aria-label="更多审批规则"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {menuOpen && (
                    <div
                      className="absolute right-0 bottom-full mb-1.5 w-40 rounded-xl py-1 z-30 grok-popover-shadow animate-rich-pop"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-elevated)',
                        border: '0.5px solid var(--grok-bot-border-default)',
                      }}
                    >
                      {RULE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onResolve(opt.decision, opt.value);
                          }}
                          className="w-full text-left px-3 py-1.5 text-[12.5px] transition-colors cursor-pointer"
                          style={{
                            color:
                              opt.decision === 'deny'
                                ? 'var(--grok-bot-text-danger)'
                                : 'var(--grok-bot-text-primary)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 完成回执行 */}
      {isResolved && (
        <div
          className="mt-3 pt-2.5 flex items-center gap-1.5 text-[12.5px] font-medium animate-entry-enter"
          style={{
            borderTop: '0.5px solid var(--grok-bot-rich-hairline)',
            color: isApproved ? 'var(--grok-bot-text-success)' : 'var(--grok-bot-text-danger)',
          }}
        >
          <span
            className="w-4 h-4 rounded-full flex items-center justify-center animate-receipt-check"
            style={{
              backgroundColor: isApproved
                ? 'var(--grok-bot-rich-success-soft)'
                : 'color-mix(in srgb, var(--grok-bot-text-danger) 14%, transparent)',
            }}
          >
            {isApproved ? <Check className="w-2.5 h-2.5" strokeWidth={2.5} /> : <X className="w-2.5 h-2.5" strokeWidth={2.5} />}
          </span>
          <span>
            {isApproved ? 'Approved' : approval.status === 'expired' ? 'Expired' : 'Discarded'}
            {approval.resolvedAt ? ` · ${approval.resolvedAt}` : ''}
            {approval.ruleChoice && approval.ruleChoice !== 'once' ? ` (${approval.ruleChoice.replace('_', ' ')})` : ''}
          </span>
        </div>
      )}
    </div>
  );
}
