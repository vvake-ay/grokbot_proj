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
import { useGrokBotStore, type ThemePreference } from '@grok-bot/core';
import { GROK_SPRING_TAB, ToggleSwitch } from '@grok-bot/design-system';

export interface SettingsTabProps {
  onToast: (text: string) => void;
}

const THEME_OPTIONS: Array<{ id: ThemePreference; label: string }> = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

const CONNECTOR_ICONS: Record<string, typeof Heart> = {
  heart: Heart,
  calendar: Calendar,
  'check-square': CheckSquare,
  users: Users,
  'map-pin': MapPin,
};

export function SettingsTab({ onToast }: SettingsTabProps) {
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
          Settings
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
                <span>macOS Desktop</span>
              </span>
              <span className="text-[12px] font-medium" style={{ color: 'var(--mobile-phone-green)' }}>
                Synced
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
                Active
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
            Appearance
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
            Bot Safety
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
                    Auto-review
                  </div>
                  <div
                    className="truncate text-[11.5px]"
                    style={{ color: 'var(--mobile-phone-muted)' }}
                  >
                    Checks outbound, spend &amp; shell actions
                  </div>
                </div>
              </div>
              <ToggleSwitch
                size="md"
                checked={autoReviewEnabled}
                onChange={() => toggleAutoReview()}
                aria-label="Toggle Auto-review"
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
                    Custom rules
                  </span>
                </div>
                {approvalRules.map((rule, idx) => {
                  const policyLabel =
                    rule.policy === 'always_allow'
                      ? 'Allow'
                      : rule.policy === 'never'
                        ? 'Never'
                        : 'Ask';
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
                            {rule.pattern}
                          </div>
                          <div
                            className="truncate text-[11px]"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            {rule.scope}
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
                          aria-label={`Remove rule ${rule.pattern}`}
                          onClick={() => {
                            removeApprovalRule(rule.id);
                            onToast('Rule removed');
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
            Phone Connectors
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
                          {conn.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span
                            className="inline-flex h-[18px] items-center rounded-full px-1.5 text-[10.5px] font-medium"
                            style={{
                              backgroundColor: 'var(--mobile-phone-control-bg)',
                              color: 'var(--grok-bot-text-secondary)',
                            }}
                          >
                            {conn.permission}
                          </span>
                          <span
                            className="truncate text-[11px]"
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          >
                            {conn.platform}
                          </span>
                        </div>
                      </div>
                    </div>

                    <ToggleSwitch
                      size="md"
                      checked={conn.enabled}
                      onChange={() => {
                        togglePhoneConnector(conn.id);
                        onToast(`${conn.name} ${conn.enabled ? 'disabled' : 'enabled'}`);
                      }}
                      aria-label={`Toggle ${conn.name}`}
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
                      {app.category}
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--mobile-phone-control-bg)',
                      color: 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    Connect on desktop
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p
            className="mt-2 px-1 text-[11.5px] leading-[16px]"
            style={{ color: 'var(--mobile-phone-muted)' }}
          >
            仅在私人 Bot 对话及 App 前台活跃时可用，群聊与团队 Bot 不可访问。
          </p>
        </section>

        {/* iOS 生态开关 */}
        <section>
          <h2
            className="mb-1.5 px-1 text-[12px] font-medium"
            style={{ color: 'var(--mobile-phone-section-label)' }}
          >
            iOS Integration
          </h2>
          <div className="mobile-inset-group overflow-hidden rounded-[16px]">
            {[
              {
                id: 'siri',
                label: 'Siri & Shortcuts',
                sub: 'List Bots · Send Message · Dictation',
                checked: siriEnabled,
                toggle: () => setSiriEnabled((v) => !v),
                Icon: Mic,
              },
              {
                id: 'action',
                label: 'Action Button',
                sub: 'Quick voice chat with Launch Bot',
                checked: actionBtnEnabled,
                toggle: () => setActionBtnEnabled((v) => !v),
                Icon: Sparkles,
              },
              {
                id: 'live',
                label: 'Live Activities',
                sub: 'Dynamic Island step progress',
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
                    aria-label={`Toggle ${row.label}`}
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
