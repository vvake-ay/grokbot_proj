import { ArrowLeft, Copy, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  PROMPT_BUILDER_DIMENSIONS,
  assembleClassicalPrompt,
  useMuseLocale,
  useMuseStore,
} from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';

export function ClassicalPromptSpace({
  onBack,
  embedded = false,
}: {
  onBack?: () => void;
  embedded?: boolean;
}) {
  const { isZh, tx } = useMuseLocale();
  const promptBuilder = useMuseStore((s) => s.promptBuilder);
  const updatePromptBuilder = useMuseStore((s) => s.updatePromptBuilder);
  const sendMessage = useMuseStore((s) => s.sendMessage);
  const setActiveTab = useMuseStore((s) => s.setActiveTab);
  const showToast = useMuseStore((s) => s.showToast);

  const assembled = assembleClassicalPrompt(promptBuilder);
  const activeText = isZh ? assembled.zh : assembled.en;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(activeText);
    } catch {
      // 忽略剪贴板权限受限
    }
    showToast(tx('已复制提示词', 'Prompt copied'));
  };

  const handleSendToChat = () => {
    setActiveTab('chat');
    sendMessage(
      isZh
        ? `用这个古典油画提示词帮我生成一张图：${assembled.zh}`
        : `Generate an image with this classical oil prompt: ${assembled.en}`
    );
  };

  return (
    <div
      className={`muse-scroll h-full overflow-y-auto ${embedded ? 'p-4' : 'px-8 py-6'}`}
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      <div className="mx-auto max-w-[760px]">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="muse-hover-surface mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium"
            style={{ color: 'var(--muse-text-secondary)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{tx('返回所有空间', 'All Spaces')}</span>
          </button>
        )}

        {/* 空间头图（呼应实测截图中的古典油画提示词工坊） */}
        <div className="relative overflow-hidden rounded-[22px] bg-[#14110e] text-white">
          <img
            src={MUSE_ASSETS.shalottCover}
            alt="Classical oil prompt studio"
            className="h-[190px] w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-[10.5px] font-medium tracking-[0.18em] text-amber-200/85 uppercase">
              ATELIER OF CLASSICAL PROMPTS
            </p>
            <h2 className="mt-1 text-[22px] font-bold tracking-[-0.01em]">
              {tx('古典油画提示词工坊', 'Classical Oil Prompt Studio')}
            </h2>
            <p className="mt-1 text-[12.5px] text-white/80">
              {tx(
                '点选六个古典画面维度，实时拼装中英文提示词并直发 Muse 生成。',
                'Mix six classical painting dimensions into ready-to-run bilingual prompts.'
              )}
            </p>
          </div>
        </div>

        {/* 实时拼接预览卡 */}
        <div
          className="mt-4 rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--muse-bg-card)',
            borderColor: 'var(--muse-border-default)',
          }}
        >
          <p
            className="text-[11.5px] font-semibold tracking-wide uppercase"
            style={{ color: 'var(--muse-text-tertiary)' }}
          >
            {tx('实时提示词预览', 'Live Prompt Output')}
          </p>
          <motion.div
            key={activeText}
            initial={{ opacity: 0.55, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <p
              className="mt-2 text-[13.5px] leading-relaxed"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              {activeText}
            </p>
            <p
              className="mt-2 font-mono text-[11.5px] leading-relaxed"
              style={{ color: 'var(--muse-text-secondary)' }}
            >
              {isZh ? assembled.en : assembled.zh}
            </p>
          </motion.div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <MusePillButton variant="accent" size="sm" onClick={handleSendToChat}>
              <Send className="h-3.5 w-3.5" />
              <span>{tx('发给 Muse 生图', 'Send to Muse')}</span>
            </MusePillButton>
            <MusePillButton variant="subtle" size="sm" onClick={handleCopy}>
              <Copy className="h-3.5 w-3.5" />
              <span>{tx('复制提示词', 'Copy prompt')}</span>
            </MusePillButton>
          </div>
        </div>

        {/* 六维选择矩阵 */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {PROMPT_BUILDER_DIMENSIONS.map((dim) => (
            <div
              key={dim.key}
              className="rounded-2xl border p-3.5"
              style={{
                backgroundColor: 'var(--muse-bg-panel)',
                borderColor: 'var(--muse-border-subtle)',
              }}
            >
              <p
                className="mb-2.5 text-[12.5px] font-semibold"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {isZh ? dim.label.zh : dim.label.en}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {dim.options.map((opt) => {
                  const selected = promptBuilder[dim.key] === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      animate={{ scale: selected ? 1.03 : 1 }}
                      transition={MUSE_SPRING_POP}
                      onClick={() => updatePromptBuilder(dim.key, opt.id)}
                      className="cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--muse-accent)'
                          : 'var(--muse-bg-card)',
                        color: selected
                          ? 'var(--muse-accent-on)'
                          : 'var(--muse-text-secondary)',
                        boxShadow: selected
                          ? 'none'
                          : '0 0 0 0.5px var(--muse-border-default)',
                      }}
                    >
                      {isZh ? opt.zh : opt.en}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
