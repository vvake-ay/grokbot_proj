export type MuseLocale = 'zh-CN' | 'en';

export type MuseThemePreference = 'light' | 'dark' | 'system';
export type MuseResolvedTheme = 'light' | 'dark';

export type MuseAccentId =
  | 'blue'
  | 'teal'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'green'
  | 'rose'
  | 'graphite';

export type MuseNavTab =
  | 'chat'
  | 'search'
  | 'feed'
  | 'ideas'
  | 'goals'
  | 'connect'
  | 'library'
  | 'split';

export type MuseLibrarySection =
  | 'spaces'
  | 'documents'
  | 'images'
  | 'videos'
  | 'podcasts'
  | 'files';

export type MuseSettingsSection =
  | 'general'
  | 'browser'
  | 'connectors'
  | 'computer'
  | 'filesystem'
  | 'voice'
  | 'wallet'
  | 'vault'
  | 'permissions'
  | 'channels'
  | 'devices'
  | 'data'
  | 'help'
  | 'legal'
  | 'signout';

export type MuseDemoScenario =
  | 'vm_browser_approval'
  | 'podcast_generate'
  | 'split_space_build'
  | 'muse_connect_sync';

export interface MuseBiText {
  zh: string;
  en: string;
}

export interface MuseSuggestion {
  id: string;
  label: MuseBiText;
  action: 'schedule_podcast' | 'generate_shalott' | 'demo_browser' | 'custom';
  prompt?: MuseBiText;
}

export interface MusePodcastPayload {
  id: string;
  title: MuseBiText;
  subtitle: MuseBiText;
  durationSec: number;
  coverKey: 'shalott' | 'myth';
  scriptSummary: MuseBiText;
}

export interface MuseVmStep {
  id: string;
  label: MuseBiText;
  done: boolean;
}

export interface MuseVmBrowserPayload {
  id: string;
  url: string;
  pageTitle: MuseBiText;
  status: 'running' | 'awaiting_approval' | 'completed';
  progress: number;
  cursorX: number;
  cursorY: number;
  steps: MuseVmStep[];
  extractedNote: MuseBiText;
}

export interface MuseSentinelApprovalPayload {
  id: string;
  eyebrow: MuseBiText;
  title: MuseBiText;
  description: MuseBiText;
  site: string;
  scope: MuseBiText;
  primaryLabel: MuseBiText;
  secondaryLabel: MuseBiText;
  status: 'pending' | 'approved' | 'denied';
  resolvedAt?: string;
}

export interface MuseImagePayload {
  id: string;
  title: MuseBiText;
  prompt: string;
  assetKey: 'shalott' | 'myth' | 'connect';
  ratio: '1:1' | '16:9';
}

export interface MuseSpaceCardPayload {
  spaceId: string;
  title: MuseBiText;
  subtitle: MuseBiText;
  emoji: string;
}

export type MuseMessageKind =
  | 'assistant'
  | 'user'
  | 'podcast'
  | 'tip'
  | 'vm_browser'
  | 'approval'
  | 'image'
  | 'space_card'
  | 'schedule_confirm';

export interface MuseMessage {
  id: string;
  threadId: string;
  kind: MuseMessageKind;
  timestamp: string;
  groupTime?: string;
  title?: MuseBiText;
  emoji?: string;
  text?: MuseBiText;
  suggestions?: MuseSuggestion[];
  podcast?: MusePodcastPayload;
  vmBrowser?: MuseVmBrowserPayload;
  approval?: MuseSentinelApprovalPayload;
  image?: MuseImagePayload;
  spaceCard?: MuseSpaceCardPayload;
}

export interface MuseThread {
  id: string;
  title: MuseBiText;
  isMain: boolean;
  updatedAt: string;
  preview: MuseBiText;
  spaceId?: string;
}

export interface MuseFeedRepoCard {
  name: string;
  description: string;
  contributors: number;
  issues: number;
  stars: string;
  forks: string;
}

export interface MuseFeedItem {
  id: string;
  emoji: string;
  title: MuseBiText;
  timeAgo: MuseBiText;
  bodyPrefix?: MuseBiText;
  linkLabel?: MuseBiText;
  linkUrl?: string;
  bodySuffix?: MuseBiText;
  mediaKind: 'image' | 'repo' | 'none';
  imageKey?: 'myth' | 'shalott';
  repo?: MuseFeedRepoCard;
  actionType: 'start' | 'discuss';
  liked: boolean;
  category: 'art' | 'tools' | 'workflow';
}

export interface MuseIdeaItem {
  id: string;
  emoji: string;
  section: 'featured' | 'productivity' | 'health';
  title: MuseBiText;
  description: MuseBiText;
  starterPrompt: MuseBiText;
  opensSplit?: boolean;
}

export type MuseGoalCategoryId =
  | 'health'
  | 'relationships'
  | 'finance'
  | 'career'
  | 'hobbies'
  | 'productivity'
  | 'other';

export interface MuseGoalItem {
  id: string;
  category: MuseGoalCategoryId;
  title: MuseBiText;
  cadence: MuseBiText;
  progress: number;
  nextStep: MuseBiText;
  active: boolean;
}

export interface MuseFriendConnection {
  id: string;
  name: string;
  handle: string;
  city: MuseBiText;
  status: 'connected' | 'pending';
  shareCalendar: boolean;
  requireApproval: boolean;
  lastSynced: MuseBiText;
}

export interface MuseSpaceItem {
  id: string;
  emoji: string;
  title: MuseBiText;
  subtitle: MuseBiText;
  category: 'prompt_studio' | 'planner' | 'tracker' | 'custom';
  coverKey: 'shalott' | 'myth' | 'connect';
  updatedAt: MuseBiText;
  description: MuseBiText;
}

export interface MuseMediaDocument {
  id: string;
  title: MuseBiText;
  excerpt: MuseBiText;
  updatedAt: MuseBiText;
  kind: 'guide' | 'notes' | 'plan';
}

export interface MuseMediaImage {
  id: string;
  title: MuseBiText;
  assetKey: 'shalott' | 'myth' | 'connect';
  prompt: string;
  createdAt: MuseBiText;
}

export interface MuseMediaVideo {
  id: string;
  title: MuseBiText;
  duration: string;
  coverKey: 'myth' | 'shalott' | 'connect';
  createdAt: MuseBiText;
}

export interface MuseSystemFileNode {
  id: string;
  name: string;
  path: string;
  kind: 'folder' | 'file';
  size?: string;
  modified: string;
}

export interface MuseConnectorItem {
  id: string;
  name: string;
  description: MuseBiText;
  category: 'productivity' | 'communication' | 'creative' | 'finance';
  connected: boolean;
}

export interface MusePermissionRule {
  id: string;
  label: MuseBiText;
  description: MuseBiText;
  mode: 'ask' | 'allow' | 'deny';
}

export interface MuseNotificationBanner {
  id: string;
  title: MuseBiText;
  body: MuseBiText;
  targetTab: MuseNavTab;
  threadId?: string;
  timestamp: number;
}

export interface MusePodcastPlayerState {
  podcastId: string | null;
  playing: boolean;
  currentSec: number;
  speed: 1 | 1.25 | 1.5 | 2;
}

export interface MusePromptBuilderState {
  style: string;
  appearance: string;
  outfit: string;
  pose: string;
  scene: string;
  lighting: string;
}

export const MUSE_ACCENT_OPTIONS: Array<{
  id: MuseAccentId;
  label: MuseBiText;
  swatch: string;
}> = [
  { id: 'blue', label: { zh: '经典蓝', en: 'Meta Blue' }, swatch: '#0064E0' },
  { id: 'teal', label: { zh: '青黛', en: 'Teal' }, swatch: '#0D8A8A' },
  { id: 'purple', label: { zh: '暮紫', en: 'Iris' }, swatch: '#7348D9' },
  { id: 'pink', label: { zh: '蔷薇', en: 'Berry' }, swatch: '#D63384' },
  { id: 'orange', label: { zh: '暖橙', en: 'Amber' }, swatch: '#D95D1A' },
  { id: 'green', label: { zh: '松绿', en: 'Forest' }, swatch: '#1A8A5C' },
  { id: 'rose', label: { zh: '绯红', en: 'Rose' }, swatch: '#C82B47' },
  { id: 'graphite', label: { zh: '石墨黑', en: 'Graphite' }, swatch: '#1C1E21' },
];
