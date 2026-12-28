import type {
  ActionReceiptItem,
  ApprovalCardData,
  ApprovalCategory,
  Bot,
  BotTransportAdapter,
  CloudComputerScene,
  CloudStepEntry,
  TerminalLine,
} from './types';
import { APPROVAL_TTL_MS } from './seedData';

let idCounter = 0;
let activeAdapter: BotTransportAdapter | null = null;
const pendingTimers = new Set<ReturnType<typeof setTimeout>>();

export function createId(prefix: string): string {
  idCounter += 1;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${idCounter}-${rand}`;
}

export function scheduleTimer(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
  const handle = setTimeout(() => {
    pendingTimers.delete(handle);
    fn();
  }, ms);
  pendingTimers.add(handle);
  return handle;
}

export function clearAllScheduledTimers(): void {
  for (const handle of pendingTimers) {
    clearTimeout(handle);
  }
  pendingTimers.clear();
}

export function setTransportAdapter(adapter: BotTransportAdapter | null): void {
  activeAdapter = adapter;
}

export function getTransportAdapter(): BotTransportAdapter | null {
  return activeAdapter;
}

export function formatTimeLabel(date = new Date()): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function formatElapsedClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatRemainingMinutes(expiresAt: number, now = Date.now()): string {
  const diffMs = Math.max(0, expiresAt - now);
  if (diffMs === 0) return 'Expired';
  const mins = Math.ceil(diffMs / 60000);
  return `${mins}m left`;
}

const APPROVAL_TRIGGER_REGEX =
  /审批|发送|邮件|发布|付款|支付|删除|调度|定时|批准|确认|send|email|publish|approve|spend|invoice|schedule|routine|delete|deploy|batch/i;

export function shouldTriggerApproval(text: string): boolean {
  return APPROVAL_TRIGGER_REGEX.test(text);
}

export function inferApprovalCategory(text: string, fallback: ApprovalCategory = 'send'): ApprovalCategory {
  if (/付款|支付|费用|发票|spend|pay|invoice|refund|quote/i.test(text)) return 'spend';
  if (/发布|上线|更新页面|印刷|publish|release|deploy|ship|press/i.test(text)) return 'publish';
  if (/删除|清空|移除|delete|remove|drop/i.test(text)) return 'delete';
  if (/定时|调度|日程|schedule|routine|cron|calendar/i.test(text)) return 'schedule';
  if (/邮件|发送|通知|send|email|mail|outbound|ping/i.test(text)) return 'send';
  return fallback;
}

export function getSceneForBot(botId: string): { scene: CloudComputerScene; url: string; label: string } {
  switch (botId) {
    case 'data-bot':
      return {
        scene: 'analytics',
        url: 'https://analytics.pendel.co/reports/weekly-funnel',
        label: 'Refreshing weekly funnel dashboard',
      };
    case 'media-bot':
      return {
        scene: 'presskit',
        url: 'https://drive.pendel.co/press-kit/v3',
        label: 'Verifying press kit assets',
      };
    case 'sales-outbound':
      return {
        scene: 'gmail',
        url: 'https://mail.google.com/mail/u/0/#drafts',
        label: 'Staging outbound draft batch',
      };
    case 'expense-bot':
      return {
        scene: 'invoices',
        url: 'https://app.pendel.co/finance/q4-invoices',
        label: 'Cross-checking Q4 vendor receipts',
      };
    default:
      return {
        scene: 'zendesk',
        url: 'https://acme.zendesk.com/agent/tickets/4821',
        label: 'Inspecting launch workspace',
      };
  }
}

export interface CursorWaypoint {
  x: number;
  y: number;
  clicking: boolean;
  label: string;
}

export const CURSOR_WAYPOINTS: CursorWaypoint[] = [
  { x: 28, y: 34, clicking: false, label: 'Inspecting header' },
  { x: 52, y: 42, clicking: true, label: 'Opening ticket #4821' },
  { x: 68, y: 58, clicking: false, label: 'Scanning thread' },
  { x: 44, y: 71, clicking: true, label: 'Updating status field' },
  { x: 61, y: 29, clicking: false, label: 'Checking filters' },
];

export interface SimulatedReplyPlan {
  replyText: string;
  receiptText: string;
  receiptItems: ActionReceiptItem[];
  approval?: ApprovalCardData;
  terminalLine: TerminalLine;
  stepEntry: CloudStepEntry;
  workingLabel: string;
}

export function buildSimulatedReply(
  bot: Bot,
  prompt: string,
  options: { forceApproval?: boolean; approvalCategory?: ApprovalCategory } = {}
): SimulatedReplyPlan {
  const timeLabel = formatTimeLabel();
  const compactPrompt = prompt.trim().slice(0, 42);
  const triggerApproval = Boolean(options.forceApproval || shouldTriggerApproval(prompt));
  const category = options.approvalCategory ?? inferApprovalCategory(prompt, bot.id === 'sales-outbound' ? 'send' : 'publish');

  const workingLabel =
    bot.id === 'data-bot'
      ? 'Running query'
      : bot.id === 'sales-outbound'
        ? 'Drafting batch'
        : triggerApproval
          ? 'Drafting approval'
          : 'Working';

  const replyText = triggerApproval
    ? `Drafted the action for “${compactPrompt}”. Everything is staged in your cloud workspace — please confirm below before I execute it.`
    : `Done with “${compactPrompt}”. I updated the working notes in ${bot.name}’s workspace and synced the summary across your devices.`;

  const receiptItems: ActionReceiptItem[] = [
    {
      id: createId('rc'),
      label: `${bot.name} context`,
      detail: 'synced with cloud workspace',
      done: true,
    },
    {
      id: createId('rc'),
      label: triggerApproval ? 'Draft action card' : 'Summary note',
      detail: triggerApproval ? 'ready for human OK' : 'posted to thread',
      done: true,
    },
  ];

  const primaryByCategory: Record<ApprovalCategory, string> = {
    send: 'Send email',
    spend: 'Approve spend',
    publish: 'Send it',
    delete: 'Confirm delete',
    schedule: 'Schedule it',
  };

  const secondaryByCategory: Record<ApprovalCategory, string> = {
    send: 'Discard',
    spend: 'Hold',
    publish: 'Review first',
    delete: 'Cancel',
    schedule: 'Edit first',
  };

  const approval: ApprovalCardData | undefined = triggerApproval
    ? {
        id: createId('appr'),
        eyebrow: `${bot.name} asks`,
        title: compactPrompt.length > 0 ? compactPrompt : `Execute ${bot.name} action`,
        subtitle: `Category: ${category} · Prepared by ${bot.name} · 30m timeout`,
        category,
        status: 'pending',
        primaryLabel: primaryByCategory[category],
        secondaryLabel: secondaryByCategory[category],
        expiresAt: Date.now() + APPROVAL_TTL_MS,
        detailPreview: {
          from: `${bot.name} <${bot.id}@pendel.co>`,
          to: category === 'send' ? 'Selected recipients' : 'Workspace destination',
          subject: compactPrompt || `${bot.name} staged action`,
          body: `Staged automatically from your request: “${prompt.trim()}”. Auto-review passed with no policy blocks.`,
          meta: [`Source: ${bot.originTag ?? 'Synced'}`, 'Auto-review: OK'],
        },
      }
    : undefined;

  const terminalLine: TerminalLine = {
    id: createId('tl'),
    time: new Date().toTimeString().slice(0, 8),
    cmd: `grok-bot run --bot ${bot.id} --intent "${category}"`,
    output: triggerApproval
      ? 'OK: staged approval card (awaiting operator confirmation)'
      : 'OK: action completed & broadcast to connected devices',
    tone: 'success',
  };

  const stepEntry: CloudStepEntry = {
    id: createId('st'),
    time: timeLabel.replace(/\s?(AM|PM)/, ''),
    title: triggerApproval ? `Queued approval · ${bot.name}` : `Completed · ${bot.name}`,
    detail: compactPrompt || 'Task processed in shared Cloud Computer',
    status: triggerApproval ? 'active' : 'done',
  };

  return {
    replyText,
    receiptText: 'Execution checks:',
    receiptItems,
    approval,
    terminalLine,
    stepEntry,
    workingLabel,
  };
}
