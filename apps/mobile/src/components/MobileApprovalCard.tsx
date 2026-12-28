import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Clock, MoreHorizontal, X } from 'lucide-react';
import {
  formatRemainingMinutes,
  useLocale,
  type ApprovalCardData,
  type ApprovalRuleChoice,
} from '@grok-bot/core';
import { StatusSpinner } from '@grok-bot/design-system';

export interface MobileApprovalCardProps {
  approval: ApprovalCardData;
  highlighted?: boolean;
  onResolve: (decision: 'approve' | 'deny', ruleChoice?: ApprovalRuleChoice) => void;
  onToast?: (text: string) => void;
}

const CATEGORY_LABEL: Record<ApprovalCardData['category'], { zh: string; en: string }> = {
  send: { zh: '发送', en: 'Send' },
  spend: { zh: '支出', en: 'Spend' },
  publish: { zh: '发布', en: 'Publish' },
  delete: { zh: '删除', en: 'Delete' },
  schedule: { zh: '排期', en: 'Schedule' },
};

export function MobileApprovalCard({
  approval,
  highlighted = false,
  onResolve,
  onToast,
}: MobileApprovalCardProps) {
  const { locale, tx, localize } = useLocale();
  const [expandedMeta, setExpandedMeta] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const isPending = approval.status === 'pending';
  const isSubmitting = approval.status === 'submitting';
  const isSettled =
    approval.status === 'approved' ||
    approval.status === 'denied' ||
    approval.status === 'expired';

  useEffect(() => {
    if (!isPending) return;
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, [isPending]);

  const handleAction = (decision: 'approve' | 'deny', ruleChoice?: ApprovalRuleChoice) => {
    if (!isPending) return;
    setMenuOpen(false);
    onResolve(decision, ruleChoice);
  };

  const handleSecondary = () => {
    if (!isPending) return;
    const isReviewStyle = /review|edit/i.test(approval.secondaryLabel);
    if (isReviewStyle && approval.detailPreview) {
      setExpandedMeta((v) => !v);
      onToast?.(
        expandedMeta
          ? tx('已收起预览', 'Collapsed preview')
          : tx('已展开完整详情', 'Expanded full details'),
      );
      return;
    }
    handleAction('deny', 'deny_once');
  };

  return (
    <div
      id={`approval-${approval.id}`}
      data-settled={isSettled ? 'true' : undefined}
      className={`mobile-card-surface relative w-full max-w-[92%] rounded-[18px] px-3.5 pb-3.5 pt-3 transition-colors ${
        highlighted ? 'animate-approval-highlight' : ''
      }`}
    >
      {/* 眉标 + 类别徽标 + 倒计时 + 更多菜单 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className="truncate text-[12px] leading-[16px]"
            style={{
              color: isSettled
                ? 'var(--grok-bot-rich-ink-4)'
                : 'var(--grok-bot-rich-ink-2)',
            }}
          >
            {localize(approval.eyebrow)}
          </span>
          <span
            className="inline-flex h-[18px] shrink-0 items-center rounded-full px-1.5 text-[10.5px] font-medium"
            style={{
              backgroundColor: 'var(--mobile-phone-control-bg)',
              color: isSettled
                ? 'var(--grok-bot-rich-ink-4)'
                : 'var(--grok-bot-rich-ink-2)',
            }}
          >
            {tx(CATEGORY_LABEL[approval.category].zh, CATEGORY_LABEL[approval.category].en)}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isPending && (
            <span
              className="tabular-nums inline-flex items-center gap-1 text-[11px]"
              style={{ color: 'var(--grok-bot-text-warning)' }}
            >
              <Clock size={10.5} strokeWidth={2} />
              <span>{formatRemainingMinutes(approval.expiresAt, now, locale)}</span>
            </span>
          )}
          {isPending && (
            <div className="relative">
              <button
                type="button"
                aria-label={tx('审批权限选项', 'Approval permission options')}
                onClick={() => setMenuOpen((v) => !v)}
                className="press-scale-btn flex h-[24px] w-[24px] items-center justify-center rounded-full"
                style={{ color: 'var(--grok-bot-rich-ink-3)' }}
              >
                <MoreHorizontal size={15} strokeWidth={2} />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="grok-popover-shadow absolute right-0 top-[28px] z-30 w-[148px] overflow-hidden rounded-[12px] p-1"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-elevated)',
                        border: '0.5px solid var(--grok-bot-border-default)',
                      }}
                    >
                      {(
                        [
                          { label: tx('仅允许一次', 'Allow once'), decision: 'approve', rule: 'once' },
                          { label: tx('始终允许', 'Always allow'), decision: 'approve', rule: 'always' },
                          { label: tx('仅拒绝一次', 'Deny once'), decision: 'deny', rule: 'deny_once' },
                          { label: tx('永不允许', 'Never'), decision: 'deny', rule: 'never', danger: true },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.rule}
                          type="button"
                          onClick={() => handleAction(opt.decision, opt.rule)}
                          className="flex w-full items-center rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors hover:bg-[var(--grok-bot-bg-hover)]"
                          style={{
                            color:
                              'danger' in opt && opt.danger
                                ? 'var(--grok-bot-text-danger)'
                                : 'var(--grok-bot-text-primary)',
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* 标题与副标题 */}
      <h3
        className="mt-1 text-[14.5px] font-medium leading-[20px] tracking-[-0.01em]"
        style={{
          color: isSettled
            ? 'var(--grok-bot-rich-ink-3)'
            : 'var(--grok-bot-rich-ink)',
        }}
      >
        {localize(approval.title)}
      </h3>
      <p
        className="mt-0.5 text-[12.5px] leading-[17px]"
        style={{
          color: isSettled
            ? 'var(--grok-bot-rich-ink-4)'
            : 'var(--grok-bot-rich-ink-2)',
        }}
      >
        {localize(approval.subtitle)}
      </p>

      {/* 内嵌邮件 / 详情预览面板（1:1 复刻官图比例） */}
      {approval.detailPreview && (
        <div
          className="mt-2.5 rounded-[12px] px-3 py-2.5"
          style={{
            backgroundColor: 'var(--grok-bot-bg-editor)',
            border: '0.5px solid var(--grok-bot-rich-hairline)',
          }}
        >
          {/* 可展开元信息头 */}
          <button
            type="button"
            onClick={() => setExpandedMeta((v) => !v)}
            className="mb-1.5 flex w-full items-center justify-between gap-2 text-left"
          >
            <span
              className="truncate text-[11.5px] font-medium"
              style={{ color: 'var(--grok-bot-rich-ink-2)' }}
            >
              {approval.detailPreview.subject
                ? localize(approval.detailPreview.subject)
                : tx('预览详情', 'Preview details')}
            </span>
            <ChevronDown
              size={13}
              strokeWidth={2}
              className="shrink-0 transition-transform duration-200"
              style={{
                color: 'var(--grok-bot-rich-ink-3)',
                transform: expandedMeta ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </button>

          <div
            className="mobile-collapse-grid"
            data-collapsed={expandedMeta ? 'false' : 'true'}
          >
            <div className="mobile-collapse-grid__inner">
              <dl className="mb-2 space-y-1 border-b pb-2 text-[11.5px]" style={{ borderColor: 'var(--grok-bot-rich-hairline)' }}>
                {approval.detailPreview.from && (
                  <div className="flex gap-2">
                    <dt className="w-[46px] shrink-0" style={{ color: 'var(--grok-bot-rich-ink-4)' }}>{tx('发件人', 'From')}</dt>
                    <dd className="min-w-0 truncate" style={{ color: 'var(--grok-bot-rich-ink-2)' }}>{localize(approval.detailPreview.from)}</dd>
                  </div>
                )}
                {approval.detailPreview.to && (
                  <div className="flex gap-2">
                    <dt className="w-[46px] shrink-0" style={{ color: 'var(--grok-bot-rich-ink-4)' }}>{tx('收件人', 'To')}</dt>
                    <dd className="min-w-0 truncate" style={{ color: 'var(--grok-bot-rich-ink-2)' }}>{localize(approval.detailPreview.to)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          <p
            className="text-[13.5px] leading-[19.5px]"
            style={{
              color: isSettled
                ? 'var(--grok-bot-rich-ink-3)'
                : 'var(--grok-bot-rich-ink)',
            }}
          >
            {localize(approval.detailPreview.body)}
          </p>

          {approval.detailPreview.meta && approval.detailPreview.meta.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {approval.detailPreview.meta.map((item) => (
                <span
                  key={item}
                  className="inline-flex h-[19px] items-center rounded-full px-2 text-[10.5px]"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--grok-bot-rich-ink-3)',
                  }}
                >
                  {localize(item)}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 操作按钮行：settled 时平滑折叠（grid-template-rows 0.38s + 行内双保险） */}
      <div
        className="mobile-collapse-grid"
        data-collapsed={isSettled ? 'true' : 'false'}
        style={{
          display: 'grid',
          gridTemplateRows: isSettled ? '0fr' : '1fr',
          opacity: isSettled ? 0 : 1,
          transition: 'grid-template-rows 0.38s cubic-bezier(0.2, 0, 0, 1), opacity 0.28s ease',
        }}
      >
        <div
          className="mobile-collapse-grid__inner"
          style={{ overflow: 'hidden', minHeight: 0 }}
        >
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleAction('approve', 'once')}
              className="press-scale-btn inline-flex h-[36px] min-w-[104px] items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-medium disabled:opacity-75"
              style={{
                backgroundColor: 'var(--grok-bot-fill-emphasis)',
                color: 'var(--grok-bot-bubble-user-ink)',
              }}
            >
              {isSubmitting ? (
                <>
                  <StatusSpinner size={13} strokeWidth={1.8} color="currentColor" />
                  <span>{tx('处理中', 'Working')}</span>
                </>
              ) : (
                <span>{localize(approval.primaryLabel)}</span>
              )}
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSecondary}
              className="press-scale-btn inline-flex h-[36px] items-center justify-center rounded-full px-4 text-[13px] font-medium disabled:opacity-50"
              style={{
                backgroundColor: 'var(--grok-bot-bg-elevated)',
                color: 'var(--grok-bot-text-primary)',
                border: '1px solid var(--grok-bot-border-default)',
              }}
            >
              {localize(approval.secondaryLabel)}
            </button>
          </div>
        </div>
      </div>

      {/* 已处理结果态 */}
      {isSettled && (
        <div className="animate-rich-pop mt-2.5 flex items-center gap-1.5 text-[12.5px] font-medium">
          {approval.status === 'approved' ? (
            <>
              <span
                className="flex h-[18px] w-[18px] items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--grok-bot-rich-success-soft)',
                  color: 'var(--grok-bot-rich-success-ink)',
                }}
              >
                <Check size={11} strokeWidth={2.8} />
              </span>
              <span style={{ color: 'var(--grok-bot-rich-success-ink)' }}>
                {tx('已批准', 'Approved')}
                {approval.resolvedAt ? ` · ${localize(approval.resolvedAt)}` : ''}
              </span>
            </>
          ) : (
            <>
              <span
                className="flex h-[18px] w-[18px] items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--mobile-phone-control-bg)',
                  color: 'var(--grok-bot-rich-ink-3)',
                }}
              >
                <X size={11} strokeWidth={2.6} />
              </span>
              <span style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                {approval.status === 'expired'
                  ? tx('已过期（30 分钟）', 'Expired (30m)')
                  : tx('已拒绝', 'Discarded')}
                {approval.resolvedAt ? ` · ${localize(approval.resolvedAt)}` : ''}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
