import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  BOT_COLOR_PALETTE,
  BOT_SHAPE_IDS,
  BotAvatar,
  GROK_EASE_OUT,
  PillButton,
  ToggleSwitch,
} from '@grok-bot/design-system';
import { useLocale, type BotShapeId, type CreateBotInput } from '@grok-bot/core';

export interface CreateBotModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateBotInput) => void;
}

export function CreateBotModal({ open, onClose, onCreate }: CreateBotModalProps) {
  const { tx } = useLocale();
  const paletteValues = Object.values(BOT_COLOR_PALETTE);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [shape, setShape] = useState<BotShapeId>('launch');
  const [color, setColor] = useState<string>(paletteValues[0] ?? '#54B9A6');
  const [pinned, setPinned] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onCreate({
      name: trimmedName,
      role: role.trim() || tx('工作区助手', 'Workspace assistant'),
      description:
        description.trim() ||
        tx(`协助处理 ${trimmedName} 相关工作流。`, `Helps with ${trimmedName.toLowerCase()} workflows.`),
      shape,
      color,
      pinned,
    });
    setName('');
    setRole('');
    setDescription('');
    setPinned(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(4px)' }}
          />
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: GROK_EASE_OUT }}
            className="relative z-10 w-full max-w-[460px] rounded-3xl overflow-hidden grok-window-float p-6 flex flex-col gap-4"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              border: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold" style={{ color: 'var(--grok-bot-text-primary)' }}>
                {tx('新建 Bot', 'New Bot')}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--grok-bot-text-secondary)' }}
                aria-label={tx('关闭', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 预览头像 */}
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--grok-bot-bg-card)' }}
              >
                <BotAvatar shape={shape} color={color} size={46} />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tx('Bot 名称（如 Ops Bot）', 'Bot name (e.g. Ops Bot)')}
                  className="w-full rounded-xl px-3 py-2 text-[13.5px] outline-none"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-card)',
                    border: '0.5px solid var(--grok-bot-border-default)',
                    color: 'var(--grok-bot-text-primary)',
                  }}
                />
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={tx('职责角色（如 故障分诊）', 'Role (e.g. Incident triage)')}
                  className="w-full rounded-xl px-3 py-1.5 text-[12.5px] outline-none"
                  style={{
                    backgroundColor: 'var(--grok-bot-bg-card)',
                    border: '0.5px solid var(--grok-bot-border-default)',
                    color: 'var(--grok-bot-text-primary)',
                  }}
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={tx('这个 Bot 应该专注于哪些工作？', 'What should this Bot focus on?')}
              className="w-full resize-none rounded-xl px-3 py-2 text-[12.5px] outline-none"
              style={{
                backgroundColor: 'var(--grok-bot-bg-card)',
                border: '0.5px solid var(--grok-bot-border-default)',
                color: 'var(--grok-bot-text-primary)',
              }}
            />

            {/* 形状选择 */}
            <div>
              <div className="text-[11.5px] font-medium mb-2" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                {tx('形状', 'Shape')}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {BOT_SHAPE_IDS.map((sId) => (
                  <button
                    key={sId}
                    type="button"
                    onClick={() => setShape(sId)}
                    className="h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                    style={{
                      backgroundColor: shape === sId ? 'var(--grok-bot-bg-active)' : 'var(--grok-bot-bg-card)',
                      border:
                        shape === sId
                          ? '1px solid var(--grok-bot-text-primary)'
                          : '0.5px solid transparent',
                    }}
                  >
                    <BotAvatar shape={sId} color={color} size={24} />
                  </button>
                ))}
              </div>
            </div>

            {/* 色板选择 */}
            <div>
              <div className="text-[11.5px] font-medium mb-2" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                {tx('颜色', 'Color')}
              </div>
              <div className="flex flex-wrap gap-2">
                {paletteValues.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110"
                    style={{
                      backgroundColor: c,
                      boxShadow:
                        color === c
                          ? '0 0 0 2px var(--grok-bot-bg-elevated), 0 0 0 3.5px var(--grok-bot-text-primary)'
                          : 'none',
                    }}
                    aria-label={tx(`选择颜色 ${c}`, `Select color ${c}`)}
                  />
                ))}
              </div>
            </div>

            {/* 置顶开关 */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[13px]" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                {tx('置顶到顶部网格', 'Pin to top grid')}
              </span>
              <ToggleSwitch size="sm" checked={pinned} onChange={setPinned} aria-label={tx('置顶', 'Pin')} />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <PillButton variant="ghost" size="sm" onClick={onClose}>
                {tx('取消', 'Cancel')}
              </PillButton>
              <PillButton type="submit" variant="primary" size="sm" disabled={!name.trim()}>
                {tx('创建 Bot', 'Create Bot')}
              </PillButton>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
