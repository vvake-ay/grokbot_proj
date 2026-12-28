import type { ReactNode } from 'react';
import type {
  ApprovalCategory,
  ApprovalRuleChoice,
  ApprovalRulePolicy,
  AuditLogEntry,
  BotSkill,
  Locale,
} from '@grok-bot/core';

export function formatCountdown(expiresAt: number, now: number): string {
  const diffMs = Math.max(0, expiresAt - now);
  const totalSec = Math.floor(diffMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatElapsed(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function formatApprovalCategory(category: ApprovalCategory, locale: Locale): string {
  if (locale === 'zh-CN') {
    const map: Record<ApprovalCategory, string> = {
      send: '发送',
      spend: '支出',
      publish: '发布',
      delete: '删除',
      schedule: '排期',
    };
    return map[category];
  }
  return category.toUpperCase();
}

export function formatRuleChoice(choice: ApprovalRuleChoice, locale: Locale): string {
  if (locale === 'zh-CN') {
    const map: Record<ApprovalRuleChoice, string> = {
      once: '仅允许一次',
      always: '始终允许',
      deny_once: '拒绝一次',
      never: '永不允许',
    };
    return map[choice];
  }
  const map: Record<ApprovalRuleChoice, string> = {
    once: 'Allow once',
    always: 'Always allow',
    deny_once: 'Deny once',
    never: 'Never',
  };
  return map[choice];
}

export function formatRulePolicy(policy: ApprovalRulePolicy, locale: Locale): string {
  if (locale === 'zh-CN') {
    const map: Record<ApprovalRulePolicy, string> = {
      always_allow: '始终允许',
      always_ask: '始终询问',
      never: '永不允许',
    };
    return map[policy];
  }
  const map: Record<ApprovalRulePolicy, string> = {
    always_allow: 'always allow',
    always_ask: 'always ask',
    never: 'never',
  };
  return map[policy];
}

export function formatSkillSource(source: BotSkill['source'], locale: Locale): string {
  if (locale === 'zh-CN') {
    const map: Record<BotSkill['source'], string> = {
      built_in: '内置',
      taught: '示教录制',
      marketplace: '市场',
    };
    return map[source];
  }
  return source.replace('_', ' ');
}

export function formatAuditStatus(status: AuditLogEntry['status'], locale: Locale): string {
  if (locale === 'zh-CN') {
    const map: Record<AuditLogEntry['status'], string> = {
      ok: '正常',
      warning: '警告',
      blocked: '已拦截',
    };
    return map[status];
  }
  return status;
}

export function renderTextWithMentions(text: string): ReactNode[] {
  const parts = text.split(/(@[A-Za-z][A-Za-z0-9_]*(?:\sBot)?)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span
          key={idx}
          className="font-medium rounded px-0.5 transition-colors cursor-pointer hover:underline"
          style={{ color: 'var(--grok-bot-text-accent)' }}
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export const QUICK_EMOJIS = ['👍', '🔥', '✅', '👀'] as const;

export function getDesktopShortcuts(locale: Locale) {
  const isZh = locale === 'zh-CN';
  return [
    { keys: ['⌘', 'K'], desc: isZh ? '搜索与命令面板' : 'Search & command palette' },
    { keys: ['⌘', 'N'], desc: isZh ? '新建自定义 Bot' : 'Create custom Bot' },
    { keys: ['⌘', 'D'], desc: isZh ? '切换语音听写' : 'Toggle voice dictation' },
    { keys: ['⌥', 'Space'], desc: isZh ? '屏幕选区圈选对话' : 'Point & Chat screen selection' },
    { keys: ['⌘', '/'], desc: isZh ? '快捷键速查' : 'Keyboard shortcuts' },
    { keys: ['Esc'], desc: isZh ? '关闭浮层或停止录制' : 'Close overlay or stop recording' },
  ] as const;
}

export const DESKTOP_SHORTCUTS = getDesktopShortcuts('zh-CN');
