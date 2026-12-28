import { useState } from 'react';
import {
  Check,
  Code2,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Globe,
  Hand,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Minimize2,
  MousePointer2,
  Play,
  Terminal as TerminalIcon,
  Video,
  X,
} from 'lucide-react';
import { BotAvatar, PillButton, StatusBadge } from '@grok-bot/design-system';
import {
  useLocale,
  type Bot,
  type CloudComputerScene,
  type CloudComputerState,
  type CloudComputerTab,
  type CloudFileEntry,
  type ResolvedTheme,
} from '@grok-bot/core';
import { formatElapsed } from '../utils/format';

export interface CloudComputerPanelProps {
  width: number;
  expanded: boolean;
  resolvedTheme: ResolvedTheme;
  activeBot: Bot;
  cloud: CloudComputerState;
  onToggleExpand: () => void;
  onClose: () => void;
  onSelectTab: (tab: CloudComputerTab) => void;
  onSelectScene: (scene: CloudComputerScene) => void;
  onToggleControl: () => void;
  onSimulateCursor: () => void;
  onStartTeach: () => void;
  onStopTeach: () => void;
  onRecordStep: (step: string) => void;
  onToast: (text: string) => void;
}

const SCENE_OPTIONS: { id: CloudComputerScene; labelZh: string; labelEn: string; host: string }[] = [
  { id: 'zendesk', labelZh: 'Zendesk', labelEn: 'Zendesk', host: 'acme.zendesk.com' },
  { id: 'analytics', labelZh: '数据分析', labelEn: 'Analytics', host: 'analytics.pendel.co' },
  { id: 'presskit', labelZh: '媒体资料包', labelEn: 'Press kit', host: 'drive.pendel.co' },
  { id: 'gmail', labelZh: 'Gmail', labelEn: 'Gmail', host: 'mail.google.com' },
  { id: 'invoices', labelZh: '发票', labelEn: 'Invoices', host: 'app.pendel.co' },
];

const SIGNUP_BARS = [42, 68, 54, 82, 60, 91, 76, 96];

export function CloudComputerPanel({
  width,
  expanded,
  resolvedTheme,
  activeBot,
  cloud,
  onToggleExpand,
  onClose,
  onSelectTab,
  onSelectScene,
  onToggleControl,
  onSimulateCursor,
  onStartTeach,
  onStopTeach,
  onRecordStep,
  onToast,
}: CloudComputerPanelProps) {
  const { tx, localize } = useLocale();
  const [selectedFileId, setSelectedFileId] = useState<string>(cloud.files[0]?.id ?? '');
  const [termInput, setTermInput] = useState('');
  const [extraTermLogs, setExtraTermLogs] = useState<{ id: string; cmd: string; output: string; tone: 'normal' | 'success' | 'danger' }[]>([]);
  const [dateRange, setDateRange] = useState<'Last 7 days' | 'Last 30 days'>('Last 7 days');
  const [zendeskPass, setZendeskPass] = useState('••••••••••');

  const selectedFile: CloudFileEntry | undefined =
    cloud.files.find((f) => f.id === selectedFileId) ?? cloud.files[0];

  const isRecording = cloud.teachTask.recording;
  const activeTab: CloudComputerTab = cloud.activeTab === 'steps' ? 'browser' : cloud.activeTab;

  const runQuickCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    let output = `Executed: ${trimmed}`;
    let tone: 'normal' | 'success' | 'danger' = 'normal';
    if (trimmed.includes('ls')) {
      output = 'retail-shelf-cards-v3.pdf  pendel-arc-press-kit.md  q4-weekly-metrics.csv';
    } else if (trimmed.includes('diff')) {
      output = '+ battery_hours: 40\n- battery_hours: 36\n0 breaking changes detected';
      tone = 'success';
    } else if (trimmed.includes('check')) {
      output = 'WARN: acme.zendesk.com requires 2FA tap from operator';
      tone = 'danger';
    } else if (trimmed.includes('test')) {
      output = 'PASS src/specs.test.ts (14/14 assertions passed in 0.42s)';
      tone = 'success';
    }
    setExtraTermLogs((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, cmd: trimmed, output, tone },
    ]);
    setTermInput('');
  };

  const handleBrowserAction = (stepLabel: string, toastText?: string) => {
    if (isRecording) {
      onRecordStep(stepLabel);
      onToast(tx(`已记录步骤：${stepLabel}`, `Captured step: ${stepLabel}`));
    } else if (toastText) {
      onToast(toastText);
    }
  };

  const getFileIcon = (kind: CloudFileEntry['kind']) => {
    if (kind === 'sheet') return FileSpreadsheet;
    if (kind === 'image') return ImageIcon;
    if (kind === 'code') return Code2;
    return FileText;
  };

  const currentHost = SCENE_OPTIONS.find((s) => s.id === cloud.scene)?.host ?? 'cloud.pendel.co';

  return (
    <aside
      className={`flex flex-col shrink-0 h-full overflow-hidden ${
        expanded ? 'fixed inset-4 z-50 rounded-2xl grok-window-float' : ''
      }`}
      style={{
        width: expanded ? 'auto' : width,
        backgroundColor: 'var(--grok-bot-bg-chrome)',
        border: expanded ? '0.5px solid var(--grok-bot-border-default)' : undefined,
      }}
    >
      {/* 顶栏：Computer + 状态胶囊 + 控制切换 + Teach */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 shrink-0"
        style={{
          height: 52,
          borderBottom: '0.5px solid var(--grok-bot-border-default)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="text-[13.5px] font-semibold tracking-[-0.01em] shrink-0"
            style={{ color: 'var(--grok-bot-text-primary)' }}
          >
            {tx('云端电脑', 'Computer')}
          </span>
          {isRecording ? (
            <StatusBadge variant="danger" pulse>
              {tx('录制中', 'Recording')}
            </StatusBadge>
          ) : cloud.inControl ? (
            <StatusBadge variant="control">
              {tx('你已接管控制', 'You’re in control')}
            </StatusBadge>
          ) : (
            <StatusBadge variant="working" pulse>
              {tx('运行中', 'Working')}
            </StatusBadge>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleExpand}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{ color: 'var(--grok-bot-text-secondary)' }}
            title={expanded ? tx('还原面板', 'Restore panel') : tx('全屏展开', 'Expand panel')}
            aria-label={expanded ? tx('还原面板', 'Restore panel') : tx('全屏展开', 'Expand panel')}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{ color: 'var(--grok-bot-text-secondary)' }}
            title={tx('收起云电脑面板', 'Close Cloud Computer panel')}
            aria-label={tx('收起云电脑面板', 'Close Cloud Computer panel')}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--grok-bot-bg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3 标签切换栏：Browser / Terminal / Files */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 shrink-0">
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-xl"
          style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
        >
          {(
            [
              { id: 'browser', label: tx('浏览器', 'Browser'), icon: Globe },
              { id: 'terminal', label: tx('终端', 'Terminal'), icon: TerminalIcon },
              { id: 'files', label: tx('文件', 'Files'), icon: FolderOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className="flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--grok-bot-bg-elevated)' : 'transparent',
                  color: active ? 'var(--grok-bot-text-primary)' : 'var(--grok-bot-text-secondary)',
                  boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                <Icon className="w-3 h-3" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={isRecording ? onStopTeach : onStartTeach}
          className="flex items-center gap-1.5 rounded-full px-2.5 h-7 text-[11.5px] font-medium transition-colors cursor-pointer shrink-0"
          style={{
            backgroundColor: isRecording
              ? 'color-mix(in srgb, var(--grok-bot-text-danger) 14%, transparent)'
              : 'var(--grok-bot-bg-card)',
            color: isRecording ? 'var(--grok-bot-text-danger)' : 'var(--grok-bot-text-primary)',
            border: isRecording
              ? '0.5px solid color-mix(in srgb, var(--grok-bot-text-danger) 35%, transparent)'
              : '0.5px solid var(--grok-bot-border-default)',
          }}
        >
          <Video className="w-3 h-3" />
          <span>{isRecording ? tx('停止', 'Stop') : tx('教它做任务', 'Teach a task')}</span>
        </button>
      </div>

      {/* 主视图区域 */}
      <div className="flex-1 min-h-0 overflow-hidden px-3.5 pb-3 flex flex-col">
        {/* BROWSER */}
        {activeTab === 'browser' && (
          <div
            className={`relative flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden grok-approval-shadow transition-shadow ${
              isRecording ? 'gb-teach-frame' : ''
            }`}
            style={{ backgroundColor: 'var(--grok-bot-rich-surface)' }}
          >
            {/* Teach a task 录制顶条 */}
            {isRecording && (
              <div
                className="flex items-center justify-between gap-2 px-3 py-2 shrink-0"
                style={{
                  backgroundColor: 'var(--grok-bot-rich-surface)',
                  borderBottom: '0.5px solid var(--grok-bot-rich-hairline)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <BotAvatar shape={activeBot.shape} color={activeBot.color} size={18} />
                  <span className="truncate text-[12px] font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    {tx(
                      `${cloud.teachTask.botName} 正在观察并学习`,
                      `${cloud.teachTask.botName} is watching and learning`
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-mono tabular-nums font-medium"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--grok-bot-text-danger) 12%, transparent)',
                      color: 'var(--grok-bot-text-danger)',
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-breathe" />
                    {formatElapsed(cloud.teachTask.elapsedSec)}
                  </span>
                  <button
                    type="button"
                    onClick={onStopTeach}
                    className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
                    style={{ color: 'var(--grok-bot-rich-ink-3)' }}
                    aria-label={tx('停止录制', 'Stop recording')}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* URL 地址栏 + 场景切换 */}
            <div
              className="flex flex-col gap-1.5 px-3 py-2 shrink-0"
              style={{ borderBottom: '0.5px solid var(--grok-bot-rich-hairline)' }}
            >
              <div
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px]"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-card)',
                  color: 'var(--grok-bot-rich-ink-2)',
                }}
              >
                <Lock className="w-3 h-3 shrink-0 opacity-60" />
                <span className="truncate font-mono">{currentHost}</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto grok-scrollbar">
                {SCENE_OPTIONS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectScene(sc.id)}
                    className="rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                    style={{
                      backgroundColor: cloud.scene === sc.id ? 'var(--grok-bot-bg-active)' : 'transparent',
                      color:
                        cloud.scene === sc.id
                          ? 'var(--grok-bot-rich-ink)'
                          : 'var(--grok-bot-rich-ink-3)',
                    }}
                  >
                    {tx(sc.labelZh, sc.labelEn)}
                  </button>
                ))}
              </div>
            </div>

            {/* 模拟远端网页画布 */}
            <div className="relative flex-1 overflow-y-auto grok-scrollbar p-4">
              {/* Zendesk 登录接管场景 */}
              {cloud.scene === 'zendesk' && (
                <div className="mx-auto max-w-[280px] pt-3 flex flex-col items-center">
                  <div className="text-[13px] font-medium mb-1 text-center" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    {tx('登录 Zendesk', 'Sign in to Zendesk')}
                  </div>
                  <p className="text-[11.5px] text-center mb-4" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                    {tx('登录后我即可接手处理客服工单队列。', 'So I can work the support queue.')}
                  </p>
                  <div className="w-full flex flex-col gap-2.5">
                    <input
                      type="email"
                      defaultValue="armand@acme.co"
                      onFocus={() => handleBrowserAction(tx('聚焦邮箱输入框', 'Focused email input'))}
                      className="w-full rounded-lg px-3 py-2 text-[12.5px] outline-none"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-card)',
                        border: '1px solid var(--grok-bot-rich-ring)',
                        color: 'var(--grok-bot-rich-ink)',
                      }}
                    />
                    <input
                      type="password"
                      value={zendeskPass}
                      onChange={(e) => setZendeskPass(e.target.value)}
                      onFocus={() => handleBrowserAction(tx('已在本地输入密码', 'Entered password locally'))}
                      className="w-full rounded-lg px-3 py-2 text-[12.5px] outline-none"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-card)',
                        border: '1px solid var(--grok-bot-rich-ring)',
                        color: 'var(--grok-bot-rich-ink)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleBrowserAction(
                          tx('点击 Zendesk SSO 继续', 'Clicked Continue on Zendesk SSO'),
                          tx('已模拟完成 Zendesk 登录', 'Zendesk sign-in completed (demo)')
                        )
                      }
                      className="w-full rounded-full h-9 text-[13px] font-medium transition-transform active:scale-[0.98] cursor-pointer mt-1"
                      style={{
                        backgroundColor: 'var(--grok-bot-rich-primary)',
                        color: 'var(--grok-bot-rich-on-primary)',
                      }}
                    >
                      {tx('继续', 'Continue')}
                    </button>
                  </div>
                </div>
              )}

              {/* Analytics Signups 柱状图导出场景（对应 Teach a task 截图） */}
              {cloud.scene === 'analytics' && (
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[14px] font-semibold" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                      {tx('新增注册', 'Signups')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const next = dateRange === 'Last 7 days' ? 'Last 30 days' : 'Last 7 days';
                          setDateRange(next);
                          handleBrowserAction(
                            tx(
                              `筛选日期范围为${next === 'Last 7 days' ? '近 7 天' : '近 30 天'}`,
                              `Filtered date range to ${next}`
                            )
                          );
                        }}
                        className="rounded-lg px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-rich-ring)',
                          color: 'var(--grok-bot-rich-ink-2)',
                        }}
                      >
                        {dateRange === 'Last 7 days'
                          ? tx('近 7 天', 'Last 7 days')
                          : tx('近 30 天', 'Last 30 days')}{' '}
                        ▾
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleBrowserAction(
                            tx('点击注册图表的导出 CSV', 'Clicked Export CSV on Signups chart'),
                            tx('已导出 signups-weekly.csv', 'Exported signups-weekly.csv')
                          )
                        }
                        className="rounded-lg px-2.5 py-1 text-[11.5px] font-medium cursor-pointer transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--grok-bot-rich-fill)',
                          color: 'var(--grok-bot-rich-ink)',
                        }}
                      >
                        {tx('导出', 'Export')}
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 flex items-end gap-2 pt-2 pb-1 min-h-[160px]">
                    {SIGNUP_BARS.map((val, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          handleBrowserAction(
                            tx(
                              `查看注册群组柱状条 #${idx + 1}（${val}%）`,
                              `Inspected signup cohort bar #${idx + 1} (${val}%)`
                            )
                          )
                        }
                        className="flex-1 rounded-t-md transition-all hover:opacity-80 cursor-pointer"
                        style={{
                          height: `${val}%`,
                          backgroundColor: idx === SIGNUP_BARS.length - 1 ? '#6A97F5' : '#85AEF7',
                        }}
                        title={tx(`群组 #${idx + 1}: ${val}%`, `Cohort #${idx + 1}: ${val}%`)}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2 text-[10.5px] font-mono" style={{ color: 'var(--grok-bot-rich-ink-4)' }}>
                    <span>{tx('周一', 'Mon')}</span>
                    <span>{tx('周三', 'Wed')}</span>
                    <span>{tx('周五', 'Fri')}</span>
                    <span>{tx('周日', 'Sun')}</span>
                  </div>
                </div>
              )}

              {/* Press kit */}
              {cloud.scene === 'presskit' && (
                <div className="flex flex-col gap-2">
                  <div className="text-[13px] font-semibold mb-1" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    press-kit-v3 / assets
                  </div>
                  {['pendel-arc-hero-4k.png', 'retail-shelf-cards-v3.pdf', 'spec-sheet-40h.md'].map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        handleBrowserAction(
                          tx(`打开 ${name}`, `Opened ${name}`),
                          tx(`已预览 ${name}`, `Previewed ${name}`)
                        )
                      }
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-[12px] text-left cursor-pointer transition-colors"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-card)',
                        color: 'var(--grok-bot-rich-ink)',
                      }}
                    >
                      <span className="font-mono truncate">{name}</span>
                      <span className="text-[11px]" style={{ color: 'var(--grok-bot-text-success)' }}>40h</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Gmail */}
              {cloud.scene === 'gmail' && (
                <div className="flex flex-col gap-2">
                  <div className="text-[13px] font-semibold mb-1" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    {tx('草稿 · Sales Outbound', 'Drafts · Sales Outbound')}
                  </div>
                  {[
                    { to: 'Maya Patel', sub: tx('关于贵司运营流程的一个小建议', 'Quick idea for your ops queue') },
                    { to: 'Devon Lee', sub: tx('Pendel Arc 规格跟进', 'Follow-up on Pendel Arc specs') },
                  ].map((mail) => (
                    <button
                      key={mail.to}
                      type="button"
                      onClick={() =>
                        handleBrowserAction(
                          tx(`选中发给 ${mail.to} 的草稿`, `Selected draft to ${mail.to}`),
                          tx(`已选中发给 ${mail.to} 的草稿`, `Selected draft to ${mail.to}`)
                        )
                      }
                      className="rounded-xl p-2.5 text-left cursor-pointer"
                      style={{
                        backgroundColor: 'var(--grok-bot-bg-card)',
                        border: '0.5px solid var(--grok-bot-rich-hairline)',
                      }}
                    >
                      <div className="text-[12px] font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                        {mail.to}
                      </div>
                      <div className="text-[11.5px] truncate" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                        {mail.sub}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Invoices */}
              {cloud.scene === 'invoices' && (
                <div className="flex flex-col gap-1.5">
                  <div className="text-[13px] font-semibold mb-1" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                    {tx('Q4 发票', 'Q4 Invoices')}
                  </div>
                  {[
                    { id: 'INV-412', vendor: 'Northwind Studio', status: tx('已匹配', 'Matched'), ok: true },
                    { id: 'INV-419', vendor: 'Helios Freight', status: tx('已匹配', 'Matched'), ok: true },
                    { id: 'INV-425', vendor: 'Marlow & Co', status: tx('缺失 PDF', 'Missing PDF'), ok: false },
                  ].map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => handleBrowserAction(tx(`查阅发票 ${row.id}`, `Reviewed invoice ${row.id}`))}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-[12px] cursor-pointer"
                      style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                    >
                      <span className="truncate" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                        <strong className="font-mono">{row.id}</strong> · {row.vendor}
                      </span>
                      <span
                        className="text-[11px] font-medium shrink-0"
                        style={{
                          color: row.ok ? 'var(--grok-bot-text-success)' : 'var(--grok-bot-text-warning)',
                        }}
                      >
                        {row.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* 动态光标标签 */}
              <div
                className={`pointer-events-none absolute z-10 flex items-start gap-0.5 transition-all duration-700 ease-out ${
                  !cloud.inControl && !isRecording ? 'animate-agent-cursor' : ''
                }`}
                style={{
                  left: `${cloud.inControl ? 62 : cloud.agentCursor.x}%`,
                  top: `${cloud.inControl ? 56 : cloud.agentCursor.y}%`,
                }}
              >
                <MousePointer2
                  className="w-4 h-4 drop-shadow-md"
                  strokeWidth={1.75}
                  style={{
                    color: cloud.inControl
                      ? resolvedTheme === 'dark'
                        ? '#141414'
                        : '#FFFFFF'
                      : '#FFFFFF',
                    fill: cloud.inControl
                      ? resolvedTheme === 'dark'
                        ? '#ECECE8'
                        : '#111110'
                      : activeBot.color,
                  }}
                />
                <span
                  className="mt-3 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold leading-none shadow-sm whitespace-nowrap"
                  style={{
                    backgroundColor: cloud.inControl
                      ? resolvedTheme === 'dark'
                        ? '#ECECE8'
                        : '#111110'
                      : activeBot.color,
                    color: cloud.inControl
                      ? resolvedTheme === 'dark'
                        ? '#141414'
                        : '#FFFFFF'
                      : '#FFFFFF',
                    border:
                      cloud.inControl && resolvedTheme === 'dark'
                        ? '0.5px solid rgba(0,0,0,0.2)'
                        : '0.5px solid rgba(255,255,255,0.18)',
                  }}
                >
                  {cloud.inControl ? tx('你', 'You') : activeBot.name}
                </span>
              </div>
            </div>

            {/* Teach 录制已捕获步骤微条 */}
            {isRecording && cloud.teachTask.capturedSteps.length > 0 && (
              <div
                className="px-3 py-1.5 text-[11px] flex items-center gap-1.5 truncate shrink-0"
                style={{
                  backgroundColor: 'var(--grok-bot-bg-card)',
                  borderTop: '0.5px solid var(--grok-bot-rich-hairline)',
                  color: 'var(--grok-bot-rich-ink-2)',
                }}
              >
                <Check className="w-3 h-3 shrink-0" style={{ color: 'var(--grok-bot-text-success)' }} />
                <span className="truncate">
                  {tx(
                    `${cloud.teachTask.capturedSteps.length} 步 · 最新：${cloud.teachTask.capturedSteps[cloud.teachTask.capturedSteps.length - 1]}`,
                    `${cloud.teachTask.capturedSteps.length} steps · Last: ${cloud.teachTask.capturedSteps[cloud.teachTask.capturedSteps.length - 1]}`
                  )}
                </span>
              </div>
            )}
          </div>
        )}

        {/* TERMINAL */}
        {activeTab === 'terminal' && (
          <div
            className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden grok-approval-shadow font-mono"
            style={{
              backgroundColor: 'var(--grok-bot-bg-editor)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto grok-scrollbar" style={{ borderBottom: '0.5px solid var(--grok-bot-border-default)' }}>
              {['ls -la', 'spec-diff', 'check-session', 'run-tests'].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runQuickCommand(cmd)}
                  className="rounded-md px-2 py-0.5 text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-card)',
                    color: 'var(--grok-bot-text-secondary)',
                  }}
                >
                  $ {cmd}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto grok-scrollbar p-3 flex flex-col gap-2.5 text-[11.5px] leading-relaxed">
              {cloud.terminalLines.map((line) => (
                <div key={line.id}>
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                    <span className="opacity-60">{line.time}</span>
                    <span style={{ color: 'var(--grok-bot-text-primary)' }}>$ {line.cmd}</span>
                  </div>
                  <pre
                    className="whitespace-pre-wrap mt-0.5 pl-2 border-l"
                    style={{
                      borderColor: 'var(--grok-bot-border-default)',
                      color:
                        line.tone === 'success'
                          ? 'var(--grok-bot-text-success)'
                          : line.tone === 'danger'
                          ? 'var(--grok-bot-text-danger)'
                          : 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    {localize(line.output)}
                  </pre>
                </div>
              ))}
              {extraTermLogs.map((line) => (
                <div key={line.id} className="animate-entry-enter">
                  <div style={{ color: 'var(--grok-bot-text-primary)' }}>$ {line.cmd}</div>
                  <pre
                    className="whitespace-pre-wrap mt-0.5 pl-2 border-l"
                    style={{
                      borderColor: 'var(--grok-bot-border-default)',
                      color:
                        line.tone === 'success'
                          ? 'var(--grok-bot-text-success)'
                          : line.tone === 'danger'
                          ? 'var(--grok-bot-text-danger)'
                          : 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    {localize(line.output)}
                  </pre>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runQuickCommand(termInput);
              }}
              className="flex items-center gap-2 px-3 py-2"
              style={{ borderTop: '0.5px solid var(--grok-bot-border-default)' }}
            >
              <span className="text-[12px]" style={{ color: 'var(--grok-bot-text-success)' }}>
                $
              </span>
              <input
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder={tx('输入命令…', 'Run command…')}
                className="flex-1 bg-transparent outline-none text-[12px]"
                style={{ color: 'var(--grok-bot-text-primary)' }}
              />
            </form>
          </div>
        )}

        {/* FILES */}
        {activeTab === 'files' && (
          <div
            className="flex-1 min-h-0 flex flex-col rounded-2xl overflow-hidden grok-approval-shadow"
            style={{
              backgroundColor: 'var(--grok-bot-rich-surface)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            <div className="flex flex-col p-2 gap-0.5 max-h-[48%] overflow-y-auto grok-scrollbar" style={{ borderBottom: '0.5px solid var(--grok-bot-rich-hairline)' }}>
              {cloud.files.map((file) => {
                const Icon = getFileIcon(file.kind);
                const selected = selectedFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? 'var(--grok-bot-bg-active)' : 'transparent',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" style={{ color: 'var(--grok-bot-rich-ink-2)' }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium" style={{ color: 'var(--grok-bot-rich-ink)' }}>
                        {file.name}
                      </div>
                      <div className="text-[11px] font-mono" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                        {file.size} · {localize(file.updatedAt)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedFile && (
              <div className="flex-1 min-h-0 flex flex-col p-3 overflow-y-auto grok-scrollbar">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="truncate text-[11.5px] font-mono" style={{ color: 'var(--grok-bot-rich-ink-3)' }}>
                    {selectedFile.path}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onToast(
                        tx(`已模拟下载 ${selectedFile.name}`, `Downloaded ${selectedFile.name} (demo)`)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--grok-bot-bg-card)',
                      color: 'var(--grok-bot-rich-ink)',
                    }}
                  >
                    <Download className="w-3 h-3" />
                    <span>{tx('下载', 'Download')}</span>
                  </button>
                </div>
                <pre
                  className="text-[12px] font-mono leading-relaxed whitespace-pre-wrap rounded-xl p-3 flex-1"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-card)',
                    color: 'var(--grok-bot-rich-ink-2)',
                  }}
                >
                  {localize(selectedFile.preview)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 底栏控制条 */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 shrink-0"
        style={{ borderTop: '0.5px solid var(--grok-bot-border-default)' }}
      >
        <div className="flex items-center gap-1.5">
          <PillButton
            size="xs"
            variant={cloud.inControl ? 'primary' : 'secondary'}
            icon={<Hand className="w-3 h-3" />}
            onClick={onToggleControl}
          >
            {cloud.inControl ? tx('交还控制', 'Hand back') : tx('接管控制', 'Take control')}
          </PillButton>
          {!cloud.inControl && !isRecording && (
            <PillButton
              size="xs"
              variant="ghost"
              icon={<Play className="w-3 h-3" />}
              onClick={onSimulateCursor}
            >
              {tx('单步', 'Step')}
            </PillButton>
          )}
        </div>
        <span
          className="text-[11px] truncate"
          style={{ color: 'var(--grok-bot-text-tertiary)' }}
        >
          {localize(cloud.statusText)}
        </span>
      </div>
    </aside>
  );
}
