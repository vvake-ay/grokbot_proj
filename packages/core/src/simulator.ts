import type {
  ActionReceiptItem,
  ApprovalCardData,
  ApprovalCategory,
  Bot,
  BotTransportAdapter,
  CloudComputerScene,
  CloudStepEntry,
  Locale,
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

export function formatTimeLabel(date = new Date(), locale: Locale = 'en'): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (locale === 'zh-CN') {
    return `${hours}:${minutes}`;
  }
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function formatElapsedClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatRemainingMinutes(expiresAt: number, locale?: Locale): string;
export function formatRemainingMinutes(expiresAt: number, now?: number, locale?: Locale): string;
export function formatRemainingMinutes(
  expiresAt: number,
  nowOrLocale: number | Locale = Date.now(),
  maybeLocale: Locale = 'en'
): string {
  const now = typeof nowOrLocale === 'number' ? nowOrLocale : Date.now();
  const locale: Locale = typeof nowOrLocale === 'string' ? nowOrLocale : maybeLocale;
  const diffMs = Math.max(0, expiresAt - now);
  if (diffMs === 0) return locale === 'zh-CN' ? '已过期' : 'Expired';
  const mins = Math.ceil(diffMs / 60000);
  return locale === 'zh-CN' ? `${mins} 分钟剩余` : `${mins}m left`;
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

export function getSceneForBot(
  botId: string,
  locale: Locale = 'en'
): { scene: CloudComputerScene; url: string; label: string } {
  const isZh = locale === 'zh-CN';
  switch (botId) {
    case 'data-bot':
      return {
        scene: 'analytics',
        url: 'https://analytics.pendel.co/reports/weekly-funnel',
        label: isZh ? '正在刷新每周漏斗看板' : 'Refreshing weekly funnel dashboard',
      };
    case 'media-bot':
      return {
        scene: 'presskit',
        url: 'https://drive.pendel.co/press-kit/v3',
        label: isZh ? '正在校验媒体资料包资产' : 'Verifying press kit assets',
      };
    case 'sales-outbound':
      return {
        scene: 'gmail',
        url: 'https://mail.google.com/mail/u/0/#drafts',
        label: isZh ? '正在准备外呼草稿批次' : 'Staging outbound draft batch',
      };
    case 'expense-bot':
      return {
        scene: 'invoices',
        url: 'https://app.pendel.co/finance/q4-invoices',
        label: isZh ? '正在交叉核对 Q4 供应商收据' : 'Cross-checking Q4 vendor receipts',
      };
    default:
      return {
        scene: 'zendesk',
        url: 'https://acme.zendesk.com/agent/tickets/4821',
        label: isZh ? '正在检查发布工作区' : 'Inspecting launch workspace',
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

export const CURSOR_WAYPOINTS_ZH: CursorWaypoint[] = [
  { x: 28, y: 34, clicking: false, label: '正在检查顶部栏' },
  { x: 52, y: 42, clicking: true, label: '正在打开工单 #4821' },
  { x: 68, y: 58, clicking: false, label: '正在扫描会话内容' },
  { x: 44, y: 71, clicking: true, label: '正在更新状态字段' },
  { x: 61, y: 29, clicking: false, label: '正在核对筛选条件' },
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
  options: { forceApproval?: boolean; approvalCategory?: ApprovalCategory; locale?: Locale } = {}
): SimulatedReplyPlan {
  const locale: Locale = options.locale ?? 'en';
  const isZh = locale === 'zh-CN';
  const timeLabel = formatTimeLabel(new Date(), locale);
  const compactPrompt = prompt.trim().slice(0, 42);
  const triggerApproval = Boolean(options.forceApproval || shouldTriggerApproval(prompt));
  const category =
    options.approvalCategory ?? inferApprovalCategory(prompt, bot.id === 'sales-outbound' ? 'send' : 'publish');

  const categoryZh: Record<ApprovalCategory, string> = {
    send: '发送',
    spend: '支出',
    publish: '发布',
    delete: '删除',
    schedule: '调度',
  };

  const workingLabel = isZh
    ? bot.id === 'data-bot'
      ? '正在运行查询'
      : bot.id === 'sales-outbound'
        ? '正在起草批次'
        : triggerApproval
          ? '正在生成审批'
          : '处理中'
    : bot.id === 'data-bot'
      ? 'Running query'
      : bot.id === 'sales-outbound'
        ? 'Drafting batch'
        : triggerApproval
          ? 'Drafting approval'
          : 'Working';

  const replyText = isZh
    ? triggerApproval
      ? `已为「${compactPrompt}」起草待执行动作，所有内容已就绪并暂存在云端工作区，请在下方确认后再由我执行。`
      : `已完成「${compactPrompt}」。我已更新 ${bot.name} 工作区中的记录，并将摘要同步至你的全部设备。`
    : triggerApproval
      ? `Drafted the action for “${compactPrompt}”. Everything is staged in your cloud workspace — please confirm below before I execute it.`
      : `Done with “${compactPrompt}”. I updated the working notes in ${bot.name}’s workspace and synced the summary across your devices.`;

  const receiptItems: ActionReceiptItem[] = isZh
    ? [
        {
          id: createId('rc'),
          label: `${bot.name} 上下文`,
          detail: '已同步至云端工作区',
          done: true,
        },
        {
          id: createId('rc'),
          label: triggerApproval ? '待执行审批卡' : '摘要记录',
          detail: triggerApproval ? '等待人工确认' : '已发送至会话',
          done: true,
        },
      ]
    : [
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

  const primaryByCategory: Record<ApprovalCategory, string> = isZh
    ? {
        send: '发送邮件',
        spend: '批准支出',
        publish: '直接发送',
        delete: '确认删除',
        schedule: '确认排期',
      }
    : {
        send: 'Send email',
        spend: 'Approve spend',
        publish: 'Send it',
        delete: 'Confirm delete',
        schedule: 'Schedule it',
      };

  const secondaryByCategory: Record<ApprovalCategory, string> = isZh
    ? {
        send: '拒绝',
        spend: '暂缓',
        publish: '先审阅',
        delete: '取消',
        schedule: '先修改',
      }
    : {
        send: 'Discard',
        spend: 'Hold',
        publish: 'Review first',
        delete: 'Cancel',
        schedule: 'Edit first',
      };

  const approval: ApprovalCardData | undefined = triggerApproval
    ? {
        id: createId('appr'),
        eyebrow: isZh ? `${bot.name} 请求确认` : `${bot.name} asks`,
        title: compactPrompt.length > 0 ? compactPrompt : isZh ? `执行 ${bot.name} 动作` : `Execute ${bot.name} action`,
        subtitle: isZh
          ? `类型：${categoryZh[category]} · 由 ${bot.name} 准备 · 30 分钟有效`
          : `Category: ${category} · Prepared by ${bot.name} · 30m timeout`,
        category,
        status: 'pending',
        primaryLabel: primaryByCategory[category],
        secondaryLabel: secondaryByCategory[category],
        expiresAt: Date.now() + APPROVAL_TTL_MS,
        detailPreview: isZh
          ? {
              from: `${bot.name} <${bot.id}@pendel.co>`,
              to: category === 'send' ? '已选收件人' : '工作区目标',
              subject: compactPrompt || `${bot.name} 待执行动作`,
              body: `已根据你的请求自动生成：「${prompt.trim()}」。自动复核已通过，未发现策略拦截。`,
              meta: [`来源：${bot.originTag ?? '已同步'}`, '自动复核：通过'],
            }
          : {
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
    output: isZh
      ? triggerApproval
        ? '成功：已生成待审批卡片（等待操作员确认）'
        : '成功：操作已完成并广播至已连接设备'
      : triggerApproval
        ? 'OK: staged approval card (awaiting operator confirmation)'
        : 'OK: action completed & broadcast to connected devices',
    tone: 'success',
  };

  const stepEntry: CloudStepEntry = {
    id: createId('st'),
    time: timeLabel.replace(/\s?(AM|PM)/, ''),
    title: isZh
      ? triggerApproval
        ? `待审批 · ${bot.name}`
        : `已完成 · ${bot.name}`
      : triggerApproval
        ? `Queued approval · ${bot.name}`
        : `Completed · ${bot.name}`,
    detail: compactPrompt || (isZh ? '已在共享云端电脑中处理' : 'Task processed in shared Cloud Computer'),
    status: triggerApproval ? 'active' : 'done',
  };

  return {
    replyText,
    receiptText: isZh ? '执行检查：' : 'Execution checks:',
    receiptItems,
    approval,
    terminalLine,
    stepEntry,
    workingLabel,
  };
}
