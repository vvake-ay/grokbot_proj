import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Brain,
  Keyboard,
  Palette,
  Plug,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  GROK_EASE_OUT,
  Kbd,
  PillButton,
  ToggleSwitch,
} from '@grok-bot/design-system';
import {
  useLocale,
  type AppConnector,
  type ApprovalRule,
  type ApprovalRulePolicy,
  type Bot,
  type ThemePreference,
} from '@grok-bot/core';
import {
  formatRulePolicy,
  formatSkillSource,
  getDesktopShortcuts,
} from '../utils/format';

export type SettingsSection =
  | 'appearance'
  | 'connectors'
  | 'memory'
  | 'skills'
  | 'auto_review'
  | 'teams'
  | 'shortcuts';

export interface SettingsModalProps {
  open: boolean;
  initialSection?: SettingsSection;
  themePreference: ThemePreference;
  appConnectors: AppConnector[];
  bots: Bot[];
  autoReviewEnabled: boolean;
  approvalRules: ApprovalRule[];
  onClose: () => void;
  onSetThemePreference: (pref: ThemePreference) => void;
  onToggleConnector: (connectorId: string) => void;
  onClearMemory: (botId: string, index: number) => void;
  onToggleAutoReview: () => void;
  onAddRule: (rule: Omit<ApprovalRule, 'id'>) => void;
  onRemoveRule: (ruleId: string) => void;
  onToast: (text: string) => void;
}

const NAV_ITEMS: {
  id: SettingsSection;
  labelZh: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'appearance', labelZh: '外观', labelEn: 'Appearance', icon: Palette },
  { id: 'connectors', labelZh: '连接器', labelEn: 'Connectors', icon: Plug },
  { id: 'memory', labelZh: '记忆', labelEn: 'Memory', icon: Brain },
  { id: 'skills', labelZh: '技能', labelEn: 'Skills', icon: Sparkles },
  { id: 'auto_review', labelZh: '自动复核', labelEn: 'Auto Review', icon: ShieldCheck },
  { id: 'teams', labelZh: '团队', labelEn: 'Teams', icon: Users },
  { id: 'shortcuts', labelZh: '快捷键', labelEn: 'Shortcuts', icon: Keyboard },
];

export function SettingsModal({
  open,
  initialSection = 'appearance',
  themePreference,
  appConnectors,
  bots,
  autoReviewEnabled,
  approvalRules,
  onClose,
  onSetThemePreference,
  onToggleConnector,
  onClearMemory,
  onToggleAutoReview,
  onAddRule,
  onRemoveRule,
  onToast,
}: SettingsModalProps) {
  const { locale, setLocale, tx, localize } = useLocale();
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [newPattern, setNewPattern] = useState('');
  const [newPolicy, setNewPolicy] = useState<ApprovalRulePolicy>('always_ask');

  useEffect(() => {
    if (open) {
      setSection(initialSection);
    }
  }, [open, initialSection]);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPattern.trim();
    if (!cleaned) return;
    onAddRule({
      pattern: cleaned,
      scope: 'Workspace · All Bots',
      policy: newPolicy,
    });
    setNewPattern('');
    onToast(tx('已添加审批规则', 'Approval rule added'));
  };

  const allSkills = bots.flatMap((b) =>
    b.skills.map((s) => ({ ...s, botName: b.name }))
  );
  const shortcuts = getDesktopShortcuts(locale);
  const activeNavItem = NAV_ITEMS.find((i) => i.id === section);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.34)', backdropFilter: 'blur(4px)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: GROK_EASE_OUT }}
            className="relative z-10 w-full max-w-[780px] h-[540px] max-h-[84vh] rounded-3xl overflow-hidden flex grok-window-float"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            {/* 左侧导航 */}
            <nav
              className="w-[200px] shrink-0 p-3 flex flex-col gap-0.5"
              style={{
                backgroundColor: 'var(--grok-bot-bg-chrome)',
                borderRight: '0.5px solid var(--grok-bot-border-default)',
              }}
            >
              <div className="px-2.5 pt-2 pb-3 text-[13px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                {tx('设置', 'Settings')}
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors cursor-pointer text-left"
                    style={{
                      backgroundColor: active ? 'var(--grok-bot-sidebar-selected)' : 'transparent',
                      color: active ? 'var(--grok-bot-text-primary)' : 'var(--grok-bot-text-secondary)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span>{tx(item.labelZh, item.labelEn)}</span>
                  </button>
                );
              })}
            </nav>

            {/* 右侧内容区 */}
            <div className="flex-1 flex flex-col min-w-0">
              <div
                className="flex items-center justify-between px-6 py-4 shrink-0"
                style={{ borderBottom: '0.5px solid var(--grok-bot-border-default)' }}
              >
                <h3 className="text-[15px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                  {activeNavItem ? tx(activeNavItem.labelZh, activeNavItem.labelEn) : ''}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--grok-bot-text-secondary)' }}
                  aria-label={tx('关闭设置', 'Close settings')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto grok-scrollbar p-6">
                {/* Appearance */}
                {section === 'appearance' && (
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2.5">
                      <div className="text-[12.5px] font-medium" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                        {tx('主题偏好', 'Theme preference')}
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        {(['light', 'dark', 'system'] as const).map((pref) => (
                          <button
                            key={pref}
                            type="button"
                            onClick={() => onSetThemePreference(pref)}
                            className="rounded-2xl p-4 text-left transition-all cursor-pointer"
                            style={{
                              backgroundColor:
                                themePreference === pref ? 'var(--grok-bot-bg-active)' : 'var(--grok-bot-bg-card)',
                              border:
                                themePreference === pref
                                  ? '1px solid var(--grok-bot-text-primary)'
                                  : '0.5px solid var(--grok-bot-border-default)',
                            }}
                          >
                            <div className="text-[13.5px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                              {pref === 'light'
                                ? tx('浅色', 'Light')
                                : pref === 'dark'
                                ? tx('暗色', 'Dark')
                                : tx('跟随系统', 'System')}
                            </div>
                            <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                              {pref === 'light'
                                ? tx('暖雪花石膏白', 'Warm alabaster')
                                : pref === 'dark'
                                ? tx('Cursor 暗黑', 'Cursor dark')
                                : tx('匹配系统设置', 'Match OS')}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <div className="text-[12.5px] font-medium" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                        {tx('语言', 'Language')}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(
                          [
                            { id: 'zh-CN', label: '简体中文', sub: 'Chinese (Simplified)' },
                            { id: 'en', label: 'English', sub: '英文界面' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setLocale(opt.id)}
                            className="rounded-2xl p-4 text-left transition-all cursor-pointer"
                            style={{
                              backgroundColor:
                                locale === opt.id ? 'var(--grok-bot-bg-active)' : 'var(--grok-bot-bg-card)',
                              border:
                                locale === opt.id
                                  ? '1px solid var(--grok-bot-text-primary)'
                                  : '0.5px solid var(--grok-bot-border-default)',
                            }}
                          >
                            <div className="text-[13.5px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                              {opt.label}
                            </div>
                            <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                              {opt.sub}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Connectors */}
                {section === 'connectors' && (
                  <div className="flex flex-col gap-2.5">
                    {appConnectors.map((conn) => (
                      <div
                        key={conn.id}
                        className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                            {conn.name}
                          </div>
                          <div className="text-[12px] truncate" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {conn.connected
                              ? conn.accountLabel
                                ? localize(conn.accountLabel)
                                : localize(conn.category)
                              : tx(`未连接 · ${localize(conn.category)}`, `Not connected · ${conn.category}`)}
                          </div>
                        </div>
                        <ToggleSwitch
                          size="sm"
                          checked={conn.connected}
                          onChange={() => onToggleConnector(conn.id)}
                          aria-label={tx(`切换 ${conn.name}`, `Toggle ${conn.name}`)}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Memory */}
                {section === 'memory' && (
                  <div className="flex flex-col gap-4">
                    {bots.map((b) =>
                      b.memoryNotes.length > 0 ? (
                        <div key={b.id}>
                          <div className="text-[12px] font-semibold mb-1.5" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                            {b.name}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {b.memoryNotes.map((note, idx) => (
                              <div
                                key={idx}
                                className="flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-[12.5px]"
                                style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                              >
                                <span style={{ color: 'var(--grok-bot-text-primary)' }}>{localize(note)}</span>
                                <button
                                  type="button"
                                  onClick={() => onClearMemory(b.id, idx)}
                                  className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
                                  style={{ color: 'var(--grok-bot-text-danger)' }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null
                    )}
                  </div>
                )}

                {/* Skills */}
                {section === 'skills' && (
                  <div className="flex flex-col gap-2.5">
                    {allSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="rounded-2xl p-3.5"
                        style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                            {localize(sk.title)}
                          </span>
                          <span className="text-[11px] font-mono" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {sk.botName} · {formatSkillSource(sk.source, locale)}
                          </span>
                        </div>
                        <p className="text-[12px] mt-1" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                          {localize(sk.description)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Auto Review */}
                {section === 'auto_review' && (
                  <div className="flex flex-col gap-5">
                    <div
                      className="flex items-center justify-between rounded-2xl px-4 py-3"
                      style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                    >
                      <div>
                        <div className="text-[13.5px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                          {tx('自动复核', 'Auto Review')}
                        </div>
                        <div className="text-[12px]" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                          {tx(
                            '在高风险外发、支出与 Shell 删除操作前暂停等待人工审批。',
                            'Pause high-risk sends, spend, and shell deletes for approval.'
                          )}
                        </div>
                      </div>
                      <ToggleSwitch
                        size="sm"
                        checked={autoReviewEnabled}
                        onChange={onToggleAutoReview}
                        aria-label={tx('切换自动复核', 'Toggle Auto Review')}
                      />
                    </div>

                    <form onSubmit={handleAddRule} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newPattern}
                        onChange={(e) => setNewPattern(e.target.value)}
                        placeholder={tx('添加自定义规则（如 部署到预发环境）', 'Add custom rule (e.g. Deploy to staging)')}
                        className="flex-1 rounded-xl px-3 py-2 text-[12.5px] outline-none"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                          color: 'var(--grok-bot-text-primary)',
                        }}
                      />
                      <select
                        value={newPolicy}
                        onChange={(e) => setNewPolicy(e.target.value as ApprovalRulePolicy)}
                        className="rounded-xl px-2.5 py-2 text-[12px] outline-none cursor-pointer"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-card)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                          color: 'var(--grok-bot-text-primary)',
                        }}
                      >
                        <option value="always_allow">{tx('始终允许', 'Always allow')}</option>
                        <option value="always_ask">{tx('始终询问', 'Always ask')}</option>
                        <option value="never">{tx('永不允许', 'Never')}</option>
                      </select>
                      <PillButton type="submit" size="sm" variant="primary">
                        {tx('添加', 'Add')}
                      </PillButton>
                    </form>

                    <div className="flex flex-col gap-2">
                      {approvalRules.map((rule) => (
                        <div
                          key={rule.id}
                          className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5"
                          style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                        >
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium truncate" style={{ color: 'var(--grok-bot-text-primary)' }}>
                              {localize(rule.pattern)}
                            </div>
                            <div className="text-[11.5px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                              {localize(rule.scope)} · {formatRulePolicy(rule.policy, locale)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveRule(rule.id)}
                            className="p-1 rounded hover:bg-black/5 cursor-pointer"
                            style={{ color: 'var(--grok-bot-text-danger)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Teams */}
                {section === 'teams' && (
                  <div className="flex flex-col gap-2">
                    {[
                      { name: 'Armand Segall', email: 'armand@pendel.co', role: tx('所有者', 'Owner') },
                      { name: 'Benji Park', email: 'benji@pendel.co', role: tx('管理员', 'Manager') },
                      { name: 'Lena Ortiz', email: 'lena@pendel.co', role: tx('协作者', 'Collaborator') },
                      { name: 'Sam Rivera', email: 'sam@pendel.co', role: tx('协作者', 'Collaborator') },
                    ].map((member) => (
                      <div
                        key={member.email}
                        className="flex items-center justify-between rounded-2xl px-4 py-3"
                        style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                      >
                        <div>
                          <div className="text-[13px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                            {member.name}
                          </div>
                          <div className="text-[11.5px]" style={{ color: 'var(--grok-bot-text-tertiary)' }}>
                            {member.email}
                          </div>
                        </div>
                        <span
                          className="text-[11.5px] font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: 'var(--grok-bot-bg-tertiary)',
                            color: 'var(--grok-bot-text-secondary)',
                          }}
                        >
                          {member.role}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Shortcuts */}
                {section === 'shortcuts' && (
                  <div className="flex flex-col gap-2">
                    {shortcuts.map((sc) => (
                      <div
                        key={sc.desc}
                        className="flex items-center justify-between rounded-xl px-4 py-2.5"
                        style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
                      >
                        <span className="text-[13px]" style={{ color: 'var(--grok-bot-text-primary)' }}>
                          {sc.desc}
                        </span>
                        <div className="flex items-center gap-1">
                          {sc.keys.map((k) => (
                            <Kbd key={k}>{k}</Kbd>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
