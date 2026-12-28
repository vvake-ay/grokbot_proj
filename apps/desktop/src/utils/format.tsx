import type { ReactNode } from 'react';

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

export const DESKTOP_SHORTCUTS = [
  { keys: ['⌘', 'K'], desc: '搜索与命令面板' },
  { keys: ['⌘', 'N'], desc: '新建自定义 Bot' },
  { keys: ['⌘', 'D'], desc: '切换语音听写' },
  { keys: ['⌥', 'Space'], desc: '屏幕选区 Point & Chat' },
  { keys: ['⌘', '/'], desc: '快捷键速查' },
  { keys: ['Esc'], desc: '关闭浮层或停止录制' },
] as const;
