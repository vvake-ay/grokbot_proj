import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Gift,
  Globe,
  Languages,
  Monitor,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import {
  MUSE_ACCENT_OPTIONS,
  useMuseLocale,
  useMuseStore,
  type MuseThemePreference,
} from '@muse/core';
import { MUSE_SPRING_DRAWER, MUSE_SPRING_POP, MusePillButton, MuseToggle } from '@muse/design-system';

export interface MobileSettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSettingsSheet({ open, onClose }: MobileSettingsSheetProps) {
  const { tx, tb, locale, setLocale } = useMuseLocale();
  const themePreference = useMuseStore((s) => s.themePreference);
  const accentId = useMuseStore((s) => s.accentId);
  const usagePercent = useMuseStore((s) => s.usagePercent);
  const inviteCodeRedeemed = useMuseStore((s) => s.inviteCodeRedeemed);
  const connectors = useMuseStore((s) => s.connectors);
  const permissions = useMuseStore((s) => s.permissions);

  const setThemePreference = useMuseStore((s) => s.setThemePreference);
  const setAccentId = useMuseStore((s) => s.setAccentId);
  const toggleConnector = useMuseStore((s) => s.toggleConnector);
  const setPermissionMode = useMuseStore((s) => s.setPermissionMode);
  const redeemInviteCode = useMuseStore((s) => s.redeemInviteCode);
  const triggerDemoScenario = useMuseStore((s) => s.triggerDemoScenario);
  const resetWorkspace = useMuseStore((s) => s.resetWorkspace);

  const [inviteCode, setInviteCode] = useState('');

  const themeOptions: Array<{ id: MuseThemePreference; label: string; icon: typeof Sun }> = [
    { id: 'light', label: tx('浅色', 'Light'), icon: Sun },
    { id: 'dark', label: tx('暗色', 'Dark'), icon: Moon },
    { id: 'system', label: tx('系统', 'System'), icon: Monitor },
  ];

  const handleRedeem = () => {
    if (redeemInviteCode(inviteCode)) setInviteCode('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
          />
          <motion.section
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={MUSE_SPRING_DRAWER}
            className="muse-glass-sheet relative z-10 flex max-h-[88%] flex-col overflow-hidden rounded-t-[30px]"
          >
            <header
              className="flex shrink-0 items-center justify-between px-4 pb-3 pt-4"
              style={{ borderBottom: '1px solid var(--muse-border-subtle)' }}
            >
              <h2
                className="text-[16px] font-semibold"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {tx('设置', 'Settings')}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={tx('关闭设置', 'Close settings')}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--muse-bg-hover)',
                  color: 'var(--muse-text-secondary)',
                }}
              >
                <X size={16} />
              </button>
            </header>

            <div className="muse-no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-3.5">
              {/* 外观三态 + 8 色主题强调色 + 语言 */}
              <section className="space-y-2">
                <h3
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  {tx('外观', 'Appearance')}
                </h3>
                <div className="muse-mobile-card space-y-3 rounded-[20px] p-3.5">
                  <div
                    className="flex rounded-full p-1"
                    style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                  >
                    {themeOptions.map((opt) => {
                      const Icon = opt.icon;
                      const active = themePreference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setThemePreference(opt.id)}
                          className="relative flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full py-1.5 text-[12px] font-medium"
                          style={{
                            color: active
                              ? 'var(--muse-text-primary)'
                              : 'var(--muse-text-secondary)',
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="muse-mobile-theme-pill"
                              transition={MUSE_SPRING_POP}
                              className="absolute inset-0 rounded-full"
                              style={{
                                backgroundColor: 'var(--muse-bg-card)',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                              }}
                            />
                          )}
                          <Icon size={13} className="relative z-10" />
                          <span className="relative z-10">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <p
                      className="mb-2 text-[11.5px] font-medium"
                      style={{ color: 'var(--muse-text-secondary)' }}
                    >
                      {tx('强调色', 'Accent color')}
                    </p>
                    <div className="grid grid-cols-8 gap-1.5">
                      {MUSE_ACCENT_OPTIONS.map((opt) => {
                        const active = accentId === opt.id;
                        return (
                          <motion.button
                            key={opt.id}
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => setAccentId(opt.id)}
                            aria-label={tb(opt.label)}
                            title={tb(opt.label)}
                            className="flex aspect-square cursor-pointer items-center justify-center rounded-full"
                            style={{
                              backgroundColor: opt.swatch,
                              boxShadow: active
                                ? '0 0 0 2px var(--muse-bg-card), 0 0 0 4px var(--muse-accent)'
                                : 'none',
                            }}
                          >
                            {active && <Check size={13} color="#ffffff" strokeWidth={2.8} />}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between pt-2.5"
                    style={{ borderTop: '1px solid var(--muse-border-subtle)' }}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      <Languages size={15} style={{ color: 'var(--muse-text-secondary)' }} />
                      {tx('语言', 'Language')}
                    </span>
                    <div
                      className="flex rounded-full p-0.5"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <button
                        type="button"
                        onClick={() => setLocale('zh-CN')}
                        className="cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                        style={{
                          backgroundColor:
                            locale === 'zh-CN' ? 'var(--muse-bg-card)' : 'transparent',
                          color:
                            locale === 'zh-CN'
                              ? 'var(--muse-text-primary)'
                              : 'var(--muse-text-secondary)',
                        }}
                      >
                        中文
                      </button>
                      <button
                        type="button"
                        onClick={() => setLocale('en')}
                        className="cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                        style={{
                          backgroundColor:
                            locale === 'en' ? 'var(--muse-bg-card)' : 'transparent',
                          color:
                            locale === 'en'
                              ? 'var(--muse-text-primary)'
                              : 'var(--muse-text-secondary)',
                        }}
                      >
                        EN
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* 连接器 */}
              <section className="space-y-2">
                <h3
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  {tx('连接器', 'Connectors')}
                </h3>
                <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
                  {connectors.map((con, idx) => (
                    <div
                      key={con.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[13.5px] font-semibold"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          {con.name}
                        </p>
                        <p
                          className="truncate text-[11px]"
                          style={{ color: 'var(--muse-text-secondary)' }}
                        >
                          {tb(con.description)}
                        </p>
                      </div>
                      <MuseToggle
                        checked={con.connected}
                        onChange={() => toggleConnector(con.id)}
                        label={con.name}
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Sentinel 权限 */}
              <section className="space-y-2">
                <h3
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  <ShieldCheck size={13} />
                  {tx('Sentinel 权限', 'Sentinel permissions')}
                </h3>
                <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
                  {permissions.map((perm, idx) => (
                    <div
                      key={perm.id}
                      className="px-3.5 py-3"
                      style={{
                        borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none',
                      }}
                    >
                      <p
                        className="text-[13px] font-semibold"
                        style={{ color: 'var(--muse-text-primary)' }}
                      >
                        {tb(perm.label)}
                      </p>
                      <p
                        className="mt-0.5 text-[11px]"
                        style={{ color: 'var(--muse-text-secondary)' }}
                      >
                        {tb(perm.description)}
                      </p>
                      <div
                        className="mt-2 inline-flex rounded-full p-0.5"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        {(
                          [
                            { id: 'ask', zh: '询问', en: 'Ask' },
                            { id: 'allow', zh: '允许', en: 'Allow' },
                            { id: 'deny', zh: '拒绝', en: 'Deny' },
                          ] as const
                        ).map((opt) => {
                          const active = perm.mode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setPermissionMode(perm.id, opt.id)}
                              className="cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
                              style={{
                                backgroundColor: active ? 'var(--muse-bg-card)' : 'transparent',
                                color: active
                                  ? 'var(--muse-text-primary)'
                                  : 'var(--muse-text-secondary)',
                                boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                              }}
                            >
                              {tx(opt.zh, opt.en)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 邀请码与额度 */}
              <section className="space-y-2">
                <h3
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  <Gift size={13} />
                  {tx('邀请码与额度', 'Invite code & usage')}
                </h3>
                <div className="muse-mobile-card space-y-2.5 rounded-[20px] p-3.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span style={{ color: 'var(--muse-text-secondary)' }}>
                      {tx('本周额度已用', 'Weekly usage')}
                    </span>
                    <span
                      className="font-semibold tabular-nums"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      {usagePercent}%
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${usagePercent}%`,
                        backgroundColor: 'var(--muse-accent)',
                      }}
                    />
                  </div>
                  {inviteCodeRedeemed ? (
                    <p
                      className="inline-flex items-center gap-1 text-[12px] font-medium"
                      style={{ color: 'var(--muse-success)' }}
                    >
                      <Check size={13} />
                      {tx('邀请码已兑现', 'Invite code redeemed')}
                    </p>
                  ) : (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRedeem();
                        }}
                        placeholder={tx('输入邀请码…', 'Enter invite code…')}
                        className="min-w-0 flex-1 rounded-full px-3 py-1.5 text-[12.5px] outline-none"
                        style={{
                          backgroundColor: 'var(--muse-bg-panel)',
                          color: 'var(--muse-text-primary)',
                        }}
                      />
                      <MusePillButton
                        variant="accent"
                        size="xs"
                        disabled={!inviteCode.trim()}
                        onClick={handleRedeem}
                      >
                        {tx('兑现', 'Redeem')}
                      </MusePillButton>
                    </div>
                  )}
                </div>
              </section>

              {/* 演示与重置 */}
              <section className="space-y-2">
                <div className="flex gap-2">
                  <MusePillButton
                    variant="subtle"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      onClose();
                      triggerDemoScenario('vm_browser_approval');
                    }}
                  >
                    <Globe size={13} />
                    {tx('浏览器审批', 'VM Demo')}
                  </MusePillButton>
                  <MusePillButton
                    variant="subtle"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      onClose();
                      triggerDemoScenario('podcast_generate');
                    }}
                  >
                    <Play size={13} />
                    {tx('播放播客', 'Podcast')}
                  </MusePillButton>
                </div>
                <MusePillButton
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    resetWorkspace();
                    onClose();
                  }}
                >
                  <RotateCcw size={13} />
                  {tx('重置演示数据', 'Reset workspace')}
                </MusePillButton>
              </section>
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
