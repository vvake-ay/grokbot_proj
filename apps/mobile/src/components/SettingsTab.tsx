import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Calendar,
  CheckSquare,
  Heart,
  Laptop,
  MapPin,
  Mic,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  useGrokBotStore,
  useLocale,
  type Locale,
  type ThemePreference,
} from '@grok-bot/core';
import { GROK_SPRING_TAB, ToggleSwitch } from '@grok-bot/design-system';

export interface SettingsTabProps {
  onToast: (text: string) => void;
}

const THEME_OPTIONS: Array<{ id: ThemePreference; zh: string; en: string }> = [
  { id: 'system', zh: '跟随系统', en: 'System' },
  { id: 'light', zh: '浅色', en: 'Light' },
  { id: 'dark', zh: '深色', en: 'Dark' },
];

const LANGUAGE_OPTIONS: Array<{ id: Locale; label: string }> = [
  { id: 'zh-CN', label: '简体中文' },
  { id: 'en', label: 'English' },
];

const CONNECTOR_ICONS: Record<string, typeof Heart> = {
  heart: Heart,
  calendar: Calendar,
  'check-square': CheckSquare,
  users: Users,
  'map-pin': MapPin,
};

export function SettingsTab({ onToast }: SettingsTabProps) {
  const { locale, setLocale, tx, localize } = useLocale();
  const themePreference = useGrokBotStore((s) => s.themePreference);
  const setThemePreference = useGrokBotStore((s) => s.setThemePreference);
  const autoReviewEnabled = useGrokBotStore((s) => s.autoReviewEnabled);
  const toggleAutoReview = useGrokBotStore((s) => s.toggleAutoReview);
  const approvalRules = useGrokBotStore((s) => s.approvalRules);
  const removeApprovalRule = useGrokBotStore((s) => s.removeApprovalRule);
  const phoneConnectors = useGrokBotStore((s) => s.phoneConnectors);
  const togglePhoneConnector = useGrokBotStore((s) => s.togglePhoneConnector);
  const appConnectors = useGrokBotStore((s) => s.appConnectors);

  const [siriEnabled, setSiriEnabled] = useState(true);
  const [actionBtnEnabled, setActionBtnEnabled] = useState(true);
  const [liveActivitiesEnabled, setLiveActivitiesEnabled] = useState(true);

  const desktopOnlyApps = appConnectors.filter((c) => !c.connected).slice(0, 3);

  return (
    <div className="flex h-full w-full min-w-0 flex-col overflow-hidden">
      <header className="shrink-0 px-4 pb-2 pt-2">
        <h1
          className="text-[28px] font-[525] leading-[32px] tracking-[-0.015em]"
          style={{ color: 'var(--mobile-phone-text-primary)' }}
        >
          {tx('设置', 'Settings')}
        </h1>
      </header>

      <div className="mobile-no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-4 pb-8 pt-1">
        {/* 账号与跨端同步设备 */}
        <section>
          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div
                className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[15px] font-semibold"
                style={{
                  backgroundColor: 'var(--grok-bot-fill-emphasis)',
                  color: 'var(--grok-bot-bubble-user-ink)',
                }}
              >
                AS
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="truncate text-[15px] font-semibold"
                  style={{ color: 'var(--mobile-phone-text-primary)' }}
                >
                  Armand Segall
                </div>
                <div
                  className="truncate text-[12.5px]"
                  style={{ color: 'var(--mobile-phone-muted)' }}
                >
                  armand@pendel.co · Pro
                </div>
              </div>
            </div>

            <div
              className="mx-4 h-[0.5px]"
              style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
            />

            <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
              <span className="flex items-center gap-2.5" style={{ color: 'var(--mobile-phone-text-primary)' }}>
                <Laptop size={16} strokeWidth={1.85} style={{ color: 'var(--mobile-phone-muted)' }} />
                <span>{tx('macOS 桌面端', 'macOS Desktop')}</span>
              </span>
              <span className="text-[12px] font-medium" style={{ color: 'var(--mobile-phone-green)' }}>
                {tx('已同步', 'Synced')}
              </span>
            </div>

            <div
              className="mx-4 h-[0.5px]"
              style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
            />

            <div className="flex items-center justify-between px-4 py-3 text-[13.5px]">
              <span className="flex items-center gap-2.5" style={{ color: 'var(--mobile-phone-text-primary)' }}>
                <Smartphone size={16} strokeWidth={1.85} style={{ color: 'var(--mobile-phone-muted)' }} />
                <span>iPhone</span>
              </span>
              <span className="text-[12px] font-medium" style={{ color: 'var(--mobile-phone-blue)' }}>
                {tx('活跃', 'Active')}
              </span>
            </div>
          </div>
        </section>

        {/* Appearance 三段选择器 */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            {tx('外观', 'Appearance')}
          </h2>
          <div className="mobile-inset-group rounded-[16px] p-1.5">
            <div className="grid grid-cols-3 gap-1">
              {THEME_OPTIONS.map((opt) => {
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setThemePreference(opt.id)}
                    className="relative flex h-[34px] items-center justify-center rounded-[11px] text-[13px] font-medium"
                    style={{
                      color: active
                        ? 'var(--grok-bot-text-primary)'
                        : 'var(--mobile-phone-muted)',
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-theme-segment"
                        transition={GROK_SPRING_TAB}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[11px] shadow-sm"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-elevated)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      />
                    )}
                    <span className="relative z-10">{tx(opt.zh, opt.en)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Language 二段选择器 */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            {tx('语言', 'Language')}
          </h2>
          <div className="mobile-inset-group rounded-[16px] p-1.5">
            <div className="grid grid-cols-2 gap-1">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = locale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (locale !== opt.id) {
                        setLocale(opt.id);
                        onToast(
                          opt.id === 'zh-CN'
                            ? '已切换至简体中文'
                            : 'Switched to English',
                        );
                      }
                    }}
                    className="relative flex h-[34px] items-center justify-center rounded-[11px] text-[13px] font-medium"
                    style={{
                      color: active
                        ? 'var(--grok-bot-text-primary)'
                        : 'var(--mobile-phone-muted)',
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-language-segment"
                        transition={GROK_SPRING_TAB}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[11px] shadow-sm"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-elevated)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bot Safety */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            {tx('助手安全', 'Bot Safety')}
          </h2>
          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px]"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--mobile-phone-green)',
                  }}
                >
                  <ShieldCheck size={16} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <div
                    className="text-[14px] font-medium"
                    style={{ color: 'var(--mobile-phone-text-primary)' }}
                  >
                    {tx('自动复核', 'Auto-review')}
                  </div>
                  <div
                    className="truncate text-[11.5px]"
                    style={{ color: 'var(--mobile-phone-muted)' }}
                  >
                    {tx('自动检查外发、支出与终端操作', 'Checks outbound, spend & shell actions')}
                  </div>
                </div>
              </div>
              <ToggleSwitch
                size="md"
                checked={autoReviewEnabled}
                onChange={() => toggleAutoReview()}
                aria-label={tx('切换自动复核', 'Toggle Auto-review')}
              />
            </div>

            {approvalRules.length > 0 && (
              <>
                <div
                  className="mx-4 h-[0.5px]"
                  style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                />
                <div className="px-4 pb-1 pt-2.5">
                  <span
                    className="text-[11.5px] font-medium"
                    style={{ color: 'var(--mobile-phone-section-label)' }}
                  >
                    {tx('自定义规则', 'Custom rules')}
                  </span>
                </div>
                {approvalRules.map((rule, idx) => {
                  const policyLabel =
                    rule.policy === 'always_allow'
                      ? tx('允许', 'Allow')
                      : rule.policy === 'never'
                        ? tx('禁止', 'Never')
                        : tx('询问', 'Ask');
                  const policyColor =
                    rule.policy === 'always_allow'
                      ? 'var(--mobile-phone-green)'
                      : rule.policy === 'never'
                        ? 'var(--mobile-phone-red)'
                        : 'var(--grok-bot-text-warning)';

                  return (
                    <div key={rule.id}>
                      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                        <div className="min-w-0 flex-1">
                          <div
                            className="truncate text-[13px] font-medium"
                            style={{ color: 'var(--mobile-phone-text-primary)' }}
                          >
                            {localize(rule.pattern)}
                          </div>
                          <div
                            className="truncate text-[11px]"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            {localize(rule.scope)}
                          </div>
                        </div>
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            color: policyColor,
                            backgroundColor: 'var(--mobile-phone-control-bg)',
                          }}
                        >
                          {policyLabel}
                        </span>
                        <button
                          type="button"
                          aria-label={tx(`移除规则 ${localize(rule.pattern)}`, `Remove rule ${rule.pattern}`)}
                          onClick={() => {
                            removeApprovalRule(rule.id);
                            onToast(tx('规则已移除', 'Rule removed'));
                          }}
                          className="press-scale-btn flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full"
                          style={{ color: 'var(--mobile-phone-muted)' }}
                        >
                          <Trash2 size={14} strokeWidth={1.85} />
                        </button>
                      </div>
                      {idx < approvalRules.length - 1 && (
                        <div
                          className="mx-4 h-[0.5px]"
                          style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                        />
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </section>

        {/* Phone Connectors */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            {tx('手机连接器', 'Phone Connectors')}
          </h2>
          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            {phoneConnectors.map((conn, idx) => {
              const Icon = CONNECTOR_ICONS[conn.iconKey] ?? Activity;
              return (
                <div key={conn.id}>
                  <div className="flex items-center justify-between gap-2.5 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[9px]"
                        style={{
                          backgroundColor: 'var(--mobile-phone-control-bg)',
                          color: 'var(--mobile-phone-text-primary)',
                        }}
                      >
                        <Icon size={16} strokeWidth={1.85} />
                      </span>
                      <div className="min-w-0">
                        <div
                          className="truncate text-[14px] font-medium leading-[18px]"
                          style={{ color: 'var(--mobile-phone-text-primary)' }}
                        >
                          {localize(conn.name)}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span
                            className="inline-flex h-[18px] items-center rounded-full px-1.5 text-[10.5px] font-medium"
                            style={{
                              backgroundColor: 'var(--mobile-phone-control-bg)',
                              color: 'var(--grok-bot-text-secondary)',
                            }}
                          >
                            {localize(conn.permission)}
                          </span>
                          <span
                            className="truncate text-[11px]"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            {localize(conn.platform)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <ToggleSwitch
                      size="md"
                      checked={conn.enabled}
                      onChange={() => {
                        togglePhoneConnector(conn.id);
                        onToast(
                          tx(
                            `${localize(conn.name)} ${conn.enabled ? '已关闭' : '已开启'}`,
                            `${conn.name} ${conn.enabled ? 'disabled' : 'enabled'}`,
                          ),
                        );
                      }}
                      aria-label={tx(`切换 ${localize(conn.name)}`, `Toggle ${conn.name}`)}
                    />
                  </div>
                  {idx < phoneConnectors.length - 1 && (
                    <div
                      className="ml-[58px] mr-4 h-[0.5px]"
                      style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                    />
                  )}
                </div>
              );
            })}

            {/* 需要桌面端完成的 OAuth 服务 */}
            {desktopOnlyApps.map((app) => (
              <div key={app.id}>
                <div
                  className="ml-[58px] mr-4 h-[0.5px]"
                  style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                />
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <div
                      className="truncate text-[14px] font-medium"
                      style={{ color: 'var(--mobile-phone-text-primary)' }}
                    >
                      {app.name}
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: 'var(--mobile-phone-muted)' }}
                    >
                      {localize(app.category)}
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--mobile-phone-control-bg)',
                      color: 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    {tx('在桌面端连接', 'Connect on desktop')}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p
            className="mt-2 px-1 text-[11.5px] leading-[16px]"
            style={{ color: 'var(--mobile-phone-muted)' }}
          >
            {tx(
              '仅在私人 Bot 对话及 App 前台活跃时可用，群聊与团队 Bot 不可访问。',
              'Available only in private Bot chats while the app is active. Group chats and Team Bots cannot access these.',
            )}
          </p>
        </section>

        {/* iOS 生态开关 */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            {tx('iOS 生态集成', 'iOS Integration')}
          </h2>
          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            {[
              {
                id: 'siri',
                label: tx('Siri 与快捷指令', 'Siri & Shortcuts'),
                sub: tx('列出助手 · 发送消息 · 语音听写', 'List Bots · Send Message · Dictation'),
                checked: siriEnabled,
                toggle: () => setSiriEnabled((v) => !v),
                Icon: Mic,
              },
              {
                id: 'action',
                label: tx('操作按钮', 'Action Button'),
                sub: tx('一键与 Launch Bot 语音对话', 'Quick voice chat with Launch Bot'),
                checked: actionBtnEnabled,
                toggle: () => setActionBtnEnabled((v) => !v),
                Icon: Sparkles,
              },
              {
                id: 'live',
                label: tx('实时活动', 'Live Activities'),
                sub: tx('灵动岛实时展示执行步骤', 'Dynamic Island step progress'),
                checked: liveActivitiesEnabled,
                toggle: () => setLiveActivitiesEnabled((v) => !v),
                Icon: Activity,
              },
            ].map((row, idx) => (
              <div key={row.id}>
                <div className="flex items-center justify-between gap-2.5 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px]"
                      style={{
                        backgroundColor: 'var(--mobile-phone-control-bg)',
                        color: 'var(--mobile-phone-text-primary)',
                      }}
                    >
                      <row.Icon size={15} strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <div
                        className="truncate text-[14px] font-medium"
                        style={{ color: 'var(--mobile-phone-text-primary)' }}
                      >
                        {row.label}
                      </div>
                      <div
                        className="truncate text-[11px]"
                        style={{ color: 'var(--mobile-phone-muted)' }}
                      >
                        {row.sub}
                      </div>
                    </div>
                  </div>
                  <ToggleSwitch
                    size="md"
                    checked={row.checked}
                    onChange={row.toggle}
                    aria-label={tx(`切换 ${row.label}`, `Toggle ${row.label}`)}
                  />
                </div>
                {idx < 2 && (
                  <div
                    className="ml-[56px] mr-4 h-[0.5px]"
                    style={{ backgroundColor: 'var(--mobile-phone-row-border)' }}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
