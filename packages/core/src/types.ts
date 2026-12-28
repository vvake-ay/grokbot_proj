export type ThemePreference = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export type Locale = 'zh-CN' | 'en';

export type BotShapeId =
  | 'launch'
  | 'data'
  | 'media'
  | 'design'
  | 'copy'
  | 'expense'
  | 'sales'
  | 'support'
  | 'eggbot'
  | 'tradbot'
  | 'seo'
  | 'projects';

export type BotStatus = 'idle' | 'working' | 'needs_approval' | 'completed';

export interface BotSkill {
  id: string;
  title: string;
  description: string;
  trigger?: string;
  steps: string[];
  source: 'built_in' | 'taught' | 'marketplace';
  createdAt: string;
}

export interface Bot {
  id: string;
  name: string;
  role: string;
  description: string;
  shape: BotShapeId;
  color: string;
  pinned: boolean;
  muted: boolean;
  sectionId: string;
  status: BotStatus;
  workingLabel?: string;
  unreadCount: number;
  lastActivityAt: string;
  lastPreview: string;
  originTag?: string;
  isGroup?: boolean;
  collaboratorIds?: string[];
  memoryNotes: string[];
  skills: BotSkill[];
}

export interface BotSection {
  id: string;
  title: string;
  collapsed: boolean;
}

export type MessageKind =
  | 'agent'
  | 'user'
  | 'receipt'
  | 'approval'
  | 'proactive'
  | 'choice'
  | 'system'
  | 'screen_context';

export type ApprovalCategory = 'send' | 'spend' | 'publish' | 'delete' | 'schedule';

export type ApprovalStatus = 'pending' | 'submitting' | 'approved' | 'denied' | 'expired';

export type ApprovalRuleChoice = 'once' | 'always' | 'deny_once' | 'never';

export interface ApprovalDetailPreview {
  from?: string;
  to?: string;
  subject?: string;
  body: string;
  meta?: string[];
}

export interface ApprovalCardData {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  category: ApprovalCategory;
  status: ApprovalStatus;
  primaryLabel: string;
  secondaryLabel: string;
  expiresAt: number;
  resolvedAt?: string;
  ruleChoice?: ApprovalRuleChoice;
  detailPreview?: ApprovalDetailPreview;
}

export interface ActionReceiptItem {
  id: string;
  label: string;
  detail: string;
  done: boolean;
}

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
  selected?: boolean;
}

export interface Reaction {
  emoji: string;
  count: number;
  byMe: boolean;
}

export interface ProactiveItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ScreenContextPayload {
  sourceApp: string;
  excerpt: string;
  regionLabel: string;
}

export interface Message {
  id: string;
  botId: string;
  kind: MessageKind;
  text?: string;
  timestamp: string;
  groupDivider?: string;
  mentions?: string[];
  receiptItems?: ActionReceiptItem[];
  approval?: ApprovalCardData;
  proactiveItems?: ProactiveItem[];
  choicePrompt?: string;
  choiceOptions?: ChoiceOption[];
  screenContext?: ScreenContextPayload;
  reactions?: Reaction[];
}

export type CloudComputerTab = 'browser' | 'terminal' | 'files' | 'steps';

export type CloudComputerDetent = 'collapsed' | 'half' | 'full';

export type CloudComputerScene = 'zendesk' | 'analytics' | 'presskit' | 'gmail' | 'invoices';

export interface AgentCursorState {
  x: number;
  y: number;
  clicking: boolean;
  actor: 'bot' | 'you';
  label: string;
}

export interface DraftSkillPayload {
  title: string;
  steps: string[];
}

export interface TeachTaskState {
  recording: boolean;
  elapsedSec: number;
  botId: string | null;
  botName: string;
  capturedSteps: string[];
  lastDraftSkill?: DraftSkillPayload;
}

export interface TerminalLine {
  id: string;
  time: string;
  cmd: string;
  output: string;
  tone: 'normal' | 'success' | 'danger';
}

export interface CloudFileEntry {
  id: string;
  name: string;
  path: string;
  size: string;
  updatedAt: string;
  kind: 'doc' | 'sheet' | 'image' | 'code';
  preview: string;
}

export interface CloudStepEntry {
  id: string;
  time: string;
  title: string;
  detail: string;
  status: 'done' | 'active' | 'pending';
}

export interface CloudComputerState {
  openDesktop: boolean;
  mobileDetent: CloudComputerDetent;
  activeTab: CloudComputerTab;
  inControl: boolean;
  url: string;
  scene: CloudComputerScene;
  statusText: string;
  agentCursor: AgentCursorState;
  teachTask: TeachTaskState;
  terminalLines: TerminalLine[];
  files: CloudFileEntry[];
  steps: CloudStepEntry[];
}

export interface RoutineItem {
  id: string;
  botId: string;
  title: string;
  scheduleLabel: string;
  dayIndices: number[];
  hour: number;
  triggerType: 'cron' | 'webhook' | 'slack' | 'github';
  skillName: string;
  enabled: boolean;
  lastStatus: 'success' | 'warning' | 'running';
  lastRunAt: string;
  nextRunAt: string;
}

export interface AuditLogEntry {
  id: string;
  channel: 'audit' | 'action';
  timestamp: string;
  actor: string;
  botId?: string;
  action: string;
  detail: string;
  status: 'ok' | 'warning' | 'blocked';
}

export interface PhoneConnector {
  id: string;
  name: string;
  platform: 'iOS & Android' | 'iPhone';
  permission: 'Read-only' | 'Read & Write' | 'Coordinates';
  description: string;
  enabled: boolean;
  desktopOnlyOAuth?: boolean;
  iconKey: string;
}

export interface AppConnector {
  id: string;
  name: string;
  category: 'Workspace' | 'Dev' | 'CRM' | 'Mail';
  connected: boolean;
  accountLabel?: string;
  desktopOnlyOAuth?: boolean;
}

export type ApprovalRulePolicy = 'always_allow' | 'always_ask' | 'never';

export interface ApprovalRule {
  id: string;
  pattern: string;
  scope: string;
  policy: ApprovalRulePolicy;
}

export interface ExploreBotTemplate {
  id: string;
  name: string;
  creator: string;
  creatorInitials: string;
  featured: boolean;
  category: 'Featured' | 'From Grok Bot Team';
  shape: BotShapeId;
  color: string;
  tagline: string;
  samplePrompt: string;
  defaultSkill: string;
}

export type NotificationKind = 'approval' | 'routine' | 'sync' | 'connector';

export interface NotificationItem {
  id: string;
  botId: string;
  messageId?: string;
  approvalId?: string;
  title: string;
  body: string;
  timestamp: string;
  kind: NotificationKind;
  read: boolean;
  expiresAt?: number;
  finishOnDesktop?: boolean;
}

export interface PushBannerEvent {
  id: string;
  botId: string;
  botName: string;
  botShape: BotShapeId;
  botColor: string;
  messageId?: string;
  approvalId?: string;
  title: string;
  body: string;
  timestamp: number;
}

export interface MeetingParticipant {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarColor: string;
  isBot?: boolean;
  botShape?: BotShapeId;
  speaking: boolean;
  muted: boolean;
}

export interface MeetingState {
  active: boolean;
  title: string;
  platform: 'Google Meet' | 'Zoom' | 'Microsoft Teams';
  durationLabel: string;
  participants: MeetingParticipant[];
  transcriptSnippet: string;
}

export interface TransportEvent {
  type: 'message' | 'approval_resolved' | 'status';
  botId: string;
  payload: unknown;
}

export interface BotTransportAdapter {
  sendPrompt: (input: { botId: string; text: string; mentions?: string[] }) => Promise<void>;
  resolveApproval: (input: {
    botId: string;
    messageId: string;
    approvalId: string;
    decision: 'approve' | 'deny';
    ruleChoice?: ApprovalRuleChoice;
  }) => Promise<void>;
  subscribeEvents: (listener: (event: TransportEvent) => void) => () => void;
}

export type DemoScenario = 'approval_push' | 'cloud_takeover' | 'teach_task' | 'proactive_ping';

export interface SendMessageOptions {
  mentions?: string[];
  forceApproval?: boolean;
  approvalCategory?: ApprovalCategory;
}

export interface CreateBotInput {
  name: string;
  role: string;
  description: string;
  shape: BotShapeId;
  color: string;
  sectionId?: string;
  pinned?: boolean;
  originTag?: string;
  samplePrompt?: string;
  defaultSkill?: string;
}

export interface WorkspaceSnapshot {
  version: number;
  locale: Locale;
  themePreference: ThemePreference;
  activeDesktopBotId: string;
  activeMobileBotId: string;
  sections: BotSection[];
  bots: Bot[];
  messagesByBot: Record<string, Message[]>;
  cloudComputer: CloudComputerState;
  routines: RoutineItem[];
  auditLogs: AuditLogEntry[];
  phoneConnectors: PhoneConnector[];
  appConnectors: AppConnector[];
  approvalRules: ApprovalRule[];
  autoReviewEnabled: boolean;
  exploreTemplates: ExploreBotTemplate[];
  notifications: NotificationItem[];
  activePushBanner: PushBannerEvent | null;
  meeting: MeetingState;
  lastSyncedAt: string;
}

export interface GrokBotState extends WorkspaceSnapshot {
  resolvedTheme: ResolvedTheme;
  highlightedApprovalId: string | null;
  syncPulseAt: number;
  isOffline: boolean;
}

export interface GrokBotActions {
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  setThemePreference: (pref: ThemePreference) => void;
  setResolvedTheme: (theme: ResolvedTheme) => void;
  setActiveDesktopBot: (botId: string) => void;
  setActiveMobileBot: (botId: string) => void;
  setHighlightedApprovalId: (approvalId: string | null) => void;
  dismissPushBanner: () => void;
  openPushBanner: (banner?: PushBannerEvent) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  sendMessage: (botId: string, text: string, options?: SendMessageOptions) => void;
  resolveApproval: (
    botId: string,
    messageId: string,
    decision: 'approve' | 'deny',
    ruleChoice?: ApprovalRuleChoice
  ) => void;
  toggleReaction: (botId: string, messageId: string, emoji: string) => void;
  selectChoiceOption: (botId: string, messageId: string, optionId: string) => void;

  togglePinBot: (botId: string) => void;
  toggleMuteBot: (botId: string) => void;
  toggleSectionCollapsed: (sectionId: string) => void;
  createBot: (input: CreateBotInput) => Bot;
  installExploreBot: (templateId: string, options?: { selectOnDesktop?: boolean; selectOnMobile?: boolean }) => Bot | null;
  clearBotMemory: (botId: string, index: number) => void;

  setDesktopCloudOpen: (open: boolean) => void;
  setMobileCloudDetent: (detent: CloudComputerDetent) => void;
  setCloudTab: (tab: CloudComputerTab) => void;
  setCloudScene: (scene: CloudComputerScene) => void;
  toggleCloudControl: (forceValue?: boolean) => void;
  simulateAgentCursorStep: () => void;

  startTeachTask: (botId: string) => void;
  recordTeachStep: (step: string) => void;
  tickTeachTask: () => void;
  stopTeachTask: () => void;

  injectScreenSelection: (botId: string, payload: ScreenContextPayload) => void;

  toggleRoutine: (routineId: string) => void;
  runRoutineNow: (routineId: string) => void;

  togglePhoneConnector: (connectorId: string) => void;
  toggleAppConnector: (connectorId: string) => void;
  toggleAutoReview: () => void;
  addApprovalRule: (rule: Omit<ApprovalRule, 'id'>) => void;
  removeApprovalRule: (ruleId: string) => void;

  setMeetingActive: (active: boolean) => void;
  setOffline: (offline: boolean) => void;
  triggerDemoScenario: (scenario: DemoScenario) => void;
  resetWorkspace: () => void;
}

export type GrokBotStore = GrokBotState & GrokBotActions;

export interface SyncEnvelope {
  clientId: string;
  timestamp: number;
  snapshot: WorkspaceSnapshot;
}
