import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  CreditCard,
  Database,
  FolderLock,
  Gift,
  Globe,
  Hand,
  HelpCircle,
  KeyRound,
  LogOut,
  MessageSquare,
  Mic,
  Monitor,
  Moon,
  Plug,
  Settings,
  Shield,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MUSE_ACCENT_OPTIONS,
  useMuseLocale,
  useMuseStore,
  type MuseSettingsSection,
} from '@muse/core';
import { MUSE_SPRING_POP, MUSE_SPRING_SOFT, MusePillButton, MuseToggle } from '@muse/design-system';

export function SettingsModal() {
  const { tb, tx, locale, setLocale } = useMuseLocale();
  const open = useMuseStore((s) => s.settingsOpen);
  const section = useMuseStore((s) => s.settingsSection);
  const setOpen = useMuseStore((s) => s.setSettingsOpen);
  const setSection = useMuseStore((s) => s.setSettingsSection);

  const themePreference = useMuseStore((s) => s.themePreference);
  const setThemePreference = useMuseStore((s) => s.setThemePreference);
  const accentId = useMuseStore((s) => s.accentId);
  const setAccentId = useMuseStore((s) => s.setAccentId);
  const usagePercent = useMuseStore((s) => s.usagePercent);
  const inviteCodeRedeemed = useMuseStore((s) => s.inviteCodeRedeemed);
  const redeemInviteCode = useMuseStore((s) => s.redeemInviteCode);
  const connectors = useMuseStore((s) => s.connectors);
  const toggleConnector = useMuseStore((s) => s.toggleConnector);
  const permissions = useMuseStore((s) => s.permissions);
  const setPermissionMode = useMuseStore((s) => s.setPermissionMode);
  const showToast = useMuseStore((s) => s.showToast);

  const [codeInput, setCodeInput] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);

  const navItems: Array<{
    id: MuseSettingsSection;
    label: string;
    icon: typeof Settings;
  }> = [
    { id: 'general', label: tx('通用', 'General'), icon: Settings },
    { id: 'browser', label: tx('浏览器', 'Browser'), icon: Globe },
    { id: 'connectors', label: tx('连接器', 'Connectors'), icon: Plug },
    { id: 'computer', label: tx('电脑使用', 'Computer use'), icon: Monitor },
    { id: 'filesystem', label: tx('文件系统访问权限', 'Filesystem access'), icon: FolderLock },
    { id: 'voice', label: tx('语音输入', 'Voice input'), icon: Mic },
    { id: 'wallet', label: tx('钱包', 'Wallet'), icon: CreditCard },
    { id: 'vault', label: tx('安全存储', 'Secure vault'), icon: KeyRound },
    { id: 'permissions', label: tx('权限', 'Permissions'), icon: Hand },
    { id: 'channels', label: tx('消息渠道', 'Messaging channels'), icon: MessageSquare },
    { id: 'devices', label: tx('设备', 'Devices'), icon: Smartphone },
    { id: 'data', label: tx('数据控制', 'Data controls'), icon: Database },
    { id: 'help', label: tx('帮助与支持', 'Help & support'), icon: HelpCircle },
    { id: 'legal', label: tx('法律信息', 'Legal'), icon: Shield },
    { id: 'signout', label: tx('退出', 'Sign out'), icon: LogOut },
  ];

  const currentLabel = navItems.find((i) => i.id === section)?.label ?? tx('通用', 'General');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="absolute inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--muse-bg-overlay)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={MUSE_SPRING_POP}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[min(640px,86vh)] w-full max-w-[780px] overflow-hidden rounded-[24px] border"
            style={{
              backgroundColor: 'var(--muse-bg-modal)',
              borderColor: 'var(--muse-border-default)',
              boxShadow: 'var(--muse-shadow-modal)',
            }}
          >
            {/* 左侧 15 项设置导航 */}
            <aside
              className="muse-scroll w-[212px] shrink-0 overflow-y-auto border-r p-3"
              style={{ borderColor: 'var(--muse-border-subtle)' }}
            >
              <h2
                className="px-2.5 pb-3 pt-1 text-[18px] font-bold"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {tx('设置', 'Settings')}
              </h2>
              <nav className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSection(item.id)}
                      className="relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors"
                      style={{
                        color: active ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
                        fontWeight: active ? 500 : 400,
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="muse-settings-nav-pill"
                          transition={MUSE_SPRING_SOFT}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl"
                          style={{ backgroundColor: 'var(--muse-bg-active)' }}
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0 opacity-75" strokeWidth={1.7} />
                      <span className="relative z-10 truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* 右侧设置详情 */}
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex items-center justify-between px-6 py-4">
                <h3
                  className="text-[18px] font-bold"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {currentLabel}
                </h3>
                <button
                  type="button"
                  aria-label={tx('关闭设置', 'Close settings')}
                  onClick={() => setOpen(false)}
                  className="muse-hover-surface flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div className="muse-scroll flex-1 overflow-y-auto px-6 pb-6">
                {section === 'general' && (
                  <div className="space-y-5">
                    {/* Meta 账户卡 */}
                    <div
                      className="flex items-center justify-between rounded-2xl px-4 py-3.5"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="text-[18px] font-bold tracking-tight"
                          style={{ color: 'var(--muse-text-primary)' }}
                        >
                          ∞
                        </span>
                        <div>
                          <p className="text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                            {tx('Meta 账户', 'Meta Account')}
                          </p>
                          <p className="text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                            {tx('密码、安全、个人详情', 'Password, security, personal details')}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 opacity-50" />
                    </div>

                    {/* 使用情况 */}
                    <section>
                      <p className="mb-2 text-[12.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tx('使用情况', 'Usage')}
                      </p>
                      <div
                        className="rounded-2xl p-4"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                              {tx('免费版', 'Free plan')}
                            </p>
                            <p className="mt-0.5 text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                              {tx('周限额重置时间：12月31日', 'Weekly limit resets Dec 31')}
                            </p>
                          </div>
                          <span className="text-[12.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                            {tx(`已使用 ${usagePercent}%`, `${usagePercent}% used`)}
                          </span>
                        </div>
                        <div
                          className="mt-3 h-1.5 overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--muse-border-default)' }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${usagePercent}%`,
                              backgroundColor: 'var(--muse-accent)',
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast(tx('已打开方案对比', 'Plan options ready'))}
                          className="mt-3 cursor-pointer text-[12.5px] font-medium hover:underline"
                          style={{ color: 'var(--muse-accent-text)' }}
                        >
                          {tx('升级', 'Upgrade')}
                        </button>
                      </div>
                    </section>

                    {/* 兑现邀请码 */}
                    <div
                      className="rounded-2xl px-4 py-3.5"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <button
                        type="button"
                        onClick={() => setShowCodeBox((v) => !v)}
                        className="flex w-full cursor-pointer items-center justify-between text-left"
                      >
                        <span className="flex items-center gap-2.5 text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                          <Gift className="h-4 w-4 opacity-70" />
                          <span>
                            {inviteCodeRedeemed
                              ? tx('已兑现邀请码', 'Invite code redeemed')
                              : tx('兑现邀请码', 'Redeem invite code')}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 opacity-50" />
                      </button>
                      {showCodeBox && (
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            value={codeInput}
                            onChange={(e) => setCodeInput(e.target.value)}
                            placeholder="MUSE-2026"
                            className="flex-1 rounded-full border px-3 py-1.5 text-[12.5px] outline-none"
                            style={{
                              backgroundColor: 'var(--muse-bg-input)',
                              borderColor: 'var(--muse-border-default)',
                              color: 'var(--muse-text-primary)',
                            }}
                          />
                          <MusePillButton
                            variant="accent"
                            size="xs"
                            onClick={() => {
                              if (redeemInviteCode(codeInput)) {
                                setCodeInput('');
                                setShowCodeBox(false);
                              }
                            }}
                          >
                            {tx('兑现', 'Apply')}
                          </MusePillButton>
                        </div>
                      )}
                    </div>

                    {/* 语言切换 */}
                    <div
                      className="flex items-center justify-between rounded-2xl px-4 py-3"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <span className="text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                        {tx('语言', 'Language')}
                      </span>
                      <div
                        className="inline-flex rounded-full p-0.5"
                        style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                      >
                        {(
                          [
                            { id: 'zh-CN', label: '简体中文' },
                            { id: 'en', label: 'English' },
                          ] as const
                        ).map((langOpt) => {
                          const selected = locale === langOpt.id;
                          return (
                            <button
                              key={langOpt.id}
                              type="button"
                              onClick={() => setLocale(langOpt.id)}
                              className="relative cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium"
                              style={{ color: 'var(--muse-text-primary)' }}
                            >
                              {selected && (
                                <motion.span
                                  layoutId="muse-settings-lang-pill"
                                  transition={MUSE_SPRING_POP}
                                  aria-hidden="true"
                                  className="absolute inset-0 rounded-full"
                                  style={{ backgroundColor: 'var(--muse-bg-card)' }}
                                />
                              )}
                              <span className="relative z-10">{langOpt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 外观：三态模式 + 8 色主题色圆点 */}
                    <section>
                      <p className="mb-2 text-[12.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tx('外观', 'Appearance')}
                      </p>
                      <div
                        className="rounded-2xl"
                        style={{
                          backgroundColor: 'var(--muse-bg-panel)',
                        }}
                      >
                        <div className="flex items-center justify-between px-4 py-3">
                          <span className="text-[13.5px]" style={{ color: 'var(--muse-text-primary)' }}>
                            {tx('模式', 'Mode')}
                          </span>
                          <div
                            className="inline-flex items-center gap-0.5 rounded-full p-1"
                            style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                          >
                            {(
                              [
                                { id: 'light', icon: Sun, label: tx('浅色', 'Light') },
                                { id: 'dark', icon: Moon, label: tx('暗色', 'Dark') },
                                { id: 'system', icon: Monitor, label: tx('跟随系统', 'System') },
                              ] as const
                            ).map((opt) => {
                              const Icon = opt.icon;
                              const selected = themePreference === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  title={opt.label}
                                  aria-label={opt.label}
                                  onClick={() => setThemePreference(opt.id)}
                                  className="relative flex h-7 w-8 cursor-pointer items-center justify-center rounded-full"
                                  style={{ color: 'var(--muse-text-primary)' }}
                                >
                                  {selected && (
                                    <motion.span
                                      layoutId="muse-settings-theme-pill"
                                      transition={MUSE_SPRING_POP}
                                      aria-hidden="true"
                                      className="absolute inset-0 rounded-full"
                                      style={{ backgroundColor: 'var(--muse-bg-card)' }}
                                    />
                                  )}
                                  <Icon className="relative z-10 h-3.5 w-3.5" strokeWidth={1.9} />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between border-t px-4 py-3.5"
                          style={{ borderColor: 'var(--muse-border-subtle)' }}
                        >
                          <span className="text-[13.5px]" style={{ color: 'var(--muse-text-primary)' }}>
                            {tx('主题颜色', 'Accent color')}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {MUSE_ACCENT_OPTIONS.map((opt) => {
                              const active = accentId === opt.id;
                              return (
                                <motion.button
                                  key={opt.id}
                                  type="button"
                                  title={tb(opt.label)}
                                  aria-label={tb(opt.label)}
                                  whileHover={{ scale: 1.12 }}
                                  whileTap={{ scale: 0.9 }}
                                  transition={MUSE_SPRING_POP}
                                  onClick={() => setAccentId(opt.id)}
                                  className="relative h-5 w-5 cursor-pointer rounded-full"
                                  style={{ backgroundColor: opt.swatch }}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId="muse-accent-ring"
                                      transition={MUSE_SPRING_POP}
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -inset-[3px] rounded-full border-2"
                                      style={{ borderColor: 'var(--muse-text-primary)' }}
                                    />
                                  )}
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                )}

                {section === 'connectors' && (
                  <div className="space-y-2.5">
                    {connectors.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-2xl px-4 py-3.5"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        <div>
                          <p className="text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                            {c.name}
                          </p>
                          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                            {tb(c.description)}
                          </p>
                        </div>
                        <MuseToggle
                          checked={c.connected}
                          onChange={() => toggleConnector(c.id)}
                          label={c.name}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {section === 'permissions' && (
                  <div className="space-y-2.5">
                    {permissions.map((rule) => (
                      <div
                        key={rule.id}
                        className="rounded-2xl px-4 py-3.5"
                        style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[13.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                              {tb(rule.label)}
                            </p>
                            <p className="mt-0.5 text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                              {tb(rule.description)}
                            </p>
                          </div>
                          <div
                            className="inline-flex rounded-full p-0.5"
                            style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
                          >
                            {(['ask', 'allow', 'deny'] as const).map((m) => {
                              const selected = rule.mode === m;
                              return (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => setPermissionMode(rule.id, m)}
                                  className="relative cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                                  style={{ color: 'var(--muse-text-primary)' }}
                                >
                                  {selected && (
                                    <motion.span
                                      layoutId={`muse-perm-${rule.id}`}
                                      transition={MUSE_SPRING_POP}
                                      aria-hidden="true"
                                      className="absolute inset-0 rounded-full"
                                      style={{ backgroundColor: 'var(--muse-bg-card)' }}
                                    />
                                  )}
                                  <span className="relative z-10">
                                    {m === 'ask'
                                      ? tx('询问', 'Ask')
                                      : m === 'allow'
                                      ? tx('允许', 'Allow')
                                      : tx('拒绝', 'Deny')}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {section !== 'general' &&
                  section !== 'connectors' &&
                  section !== 'permissions' && (
                    <div
                      className="rounded-2xl p-5"
                      style={{ backgroundColor: 'var(--muse-bg-panel)' }}
                    >
                      <p className="text-[14px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                        {currentLabel}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--muse-text-secondary)' }}>
                        {tx(
                          '当前配置已在本地桌面端与移动端工作区实时同步，所有敏感操作受 Sentinel 权限层保护。',
                          'These preferences stay synced across desktop and mobile, guarded by Sentinel approvals.'
                        )}
                      </p>
                      <MusePillButton
                        variant="subtle"
                        size="sm"
                        className="mt-4"
                        onClick={() =>
                          showToast(tx(`已检查「${currentLabel}」状态`, `${currentLabel} verified`))
                        }
                      >
                        {tx('检查状态', 'Verify status')}
                      </MusePillButton>
                    </div>
                  )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
