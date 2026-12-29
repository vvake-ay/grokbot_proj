import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Folder,
  Headphones,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  Send,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  PROMPT_BUILDER_DIMENSIONS,
  SEED_PODCAST_SHALOTT,
  assembleClassicalPrompt,
  formatDuration,
  useMuseLocale,
  useMuseStore,
  type MuseLibrarySection,
} from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP, MusePillButton } from '@muse/design-system';
import { MobileTopHeader } from './MobileTopHeader';

export interface MobileLibraryViewProps {
  onOpenDrawer: () => void;
  onOpenStatus: () => void;
  onJumpToChat: () => void;
}

const COVER_MAP = {
  shalott: MUSE_ASSETS.shalottCover,
  myth: MUSE_ASSETS.mythFeed,
  connect: MUSE_ASSETS.connectHero,
} as const;

export function MobileLibraryView({
  onOpenDrawer,
  onOpenStatus,
  onJumpToChat,
}: MobileLibraryViewProps) {
  const { tx, tb, isZh } = useMuseLocale();
  const activeSection = useMuseStore((s) => s.activeLibrarySection);
  const setActiveSection = useMuseStore((s) => s.setActiveLibrarySection);
  const activeSpaceId = useMuseStore((s) => s.activeSpaceId);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const isThinking = useMuseStore((s) => s.isThinking);

  const spaces = useMuseStore((s) => s.spaces);
  const documents = useMuseStore((s) => s.documents);
  const images = useMuseStore((s) => s.images);
  const videos = useMuseStore((s) => s.videos);
  const systemFiles = useMuseStore((s) => s.systemFiles);
  const podcastPlayer = useMuseStore((s) => s.podcastPlayer);
  const promptBuilder = useMuseStore((s) => s.promptBuilder);

  const createSpace = useMuseStore((s) => s.createSpace);
  const updatePromptBuilder = useMuseStore((s) => s.updatePromptBuilder);
  const togglePodcastPlay = useMuseStore((s) => s.togglePodcastPlay);
  const sendMessage = useMuseStore((s) => s.sendMessage);
  const showToast = useMuseStore((s) => s.showToast);

  const [creating, setCreating] = useState(false);
  const [newSpaceTitle, setNewSpaceTitle] = useState('');
  const [promptLang, setPromptLang] = useState<'zh' | 'en'>(isZh ? 'zh' : 'en');
  const [copied, setCopied] = useState(false);

  const sections: Array<{ id: MuseLibrarySection; label: string }> = [
    { id: 'spaces', label: tx('空间', 'Spaces') },
    { id: 'documents', label: tx('文档', 'Docs') },
    { id: 'images', label: tx('图片', 'Images') },
    { id: 'videos', label: tx('视频', 'Videos') },
    { id: 'podcasts', label: tx('播客', 'Podcasts') },
    { id: 'files', label: tx('系统文件', 'Files') },
  ];

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === activeSpaceId) ?? null,
    [spaces, activeSpaceId]
  );

  const assembled = useMemo(
    () => assembleClassicalPrompt(promptBuilder),
    [promptBuilder]
  );

  const activePromptText = promptLang === 'zh' ? assembled.zh : assembled.en;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 忽略受限剪贴板环境
    }
    setCopied(true);
    showToast(tx('已复制提示词', 'Prompt copied'));
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSendToChat = () => {
    const prefix = tx(
      '用这组古典油画提示词帮我生成一张作品：\n',
      'Generate an artwork using this classical oil prompt:\n'
    );
    sendMessage(`${prefix}${activePromptText}`, { threadId: 'thread-main' });
    onJumpToChat();
  };

  const handleCreateSpace = () => {
    const clean = newSpaceTitle.trim();
    if (!clean) return;
    createSpace(clean);
    setNewSpaceTitle('');
    setCreating(false);
  };

  // 内置可交互「古典油画提示词工坊」移动端界面
  if (activeSpace && activeSpace.category === 'prompt_studio') {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden">
        <header
          className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2.5 pt-2"
          style={{ borderBottom: '1px solid var(--muse-border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setActiveSpaceId(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium active:scale-95"
            style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-primary)' }}
          >
            <ArrowLeft size={14} />
            {tx('返回', 'Back')}
          </button>
          <h1
            className="truncate text-[14.5px] font-semibold"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {activeSpace.emoji} {tb(activeSpace.title)}
          </h1>
          <div className="flex shrink-0 rounded-full p-0.5" style={{ backgroundColor: 'var(--muse-bg-panel)' }}>
            {(['zh', 'en'] as const).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => setPromptLang(lng)}
                className="cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase"
                style={{
                  backgroundColor: promptLang === lng ? 'var(--muse-bg-card)' : 'transparent',
                  color:
                    promptLang === lng
                      ? 'var(--muse-text-primary)'
                      : 'var(--muse-text-tertiary)',
                }}
              >
                {lng}
              </button>
            ))}
          </div>
        </header>

        <div className="muse-no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-3">
          <div className="relative overflow-hidden rounded-[20px]">
            <img
              src={MUSE_ASSETS.shalottCover}
              alt={tb(activeSpace.title)}
              className="h-[156px] w-full object-cover"
            />
            <div
              className="absolute inset-x-0 bottom-0 px-3.5 py-2.5"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.68), transparent)' }}
            >
              <p className="text-[12px] font-medium text-white/95">
                {tx('六维实时拼接 · 点选下方标签', '6D live prompt composer')}
              </p>
            </div>
          </div>

          <motion.div
            key={activePromptText}
            initial={{ scale: 0.99 }}
            animate={{ scale: 1 }}
            transition={MUSE_SPRING_POP}
            className="muse-mobile-card rounded-[18px] p-3"
          >
            <div className="flex items-center justify-between">
              <span
                className="inline-flex items-center gap-1 text-[11px] font-semibold"
                style={{ color: 'var(--muse-accent-text)' }}
              >
                <Sparkles size={12} />
                {tx('实时提示词', 'Assembled Prompt')}
              </span>
              <span className="text-[10.5px] uppercase" style={{ color: 'var(--muse-text-tertiary)' }}>
                {promptLang}
              </span>
            </div>
            <p
              className="mt-2 select-text text-[12.5px] leading-[1.55]"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              {activePromptText}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <MusePillButton
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => handleCopy(activePromptText)}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? tx('已复制', 'Copied') : tx('复制提示词', 'Copy')}
              </MusePillButton>
              <MusePillButton
                variant="accent"
                size="sm"
                className="flex-1"
                onClick={handleSendToChat}
              >
                <Send size={13} />
                {tx('发回聊天', 'Send to chat')}
              </MusePillButton>
            </div>
          </motion.div>

          <div className="space-y-3.5">
            {PROMPT_BUILDER_DIMENSIONS.map((dim) => {
              const selectedId = promptBuilder[dim.key];
              return (
                <div key={dim.key}>
                  <h3
                    className="mb-1.5 text-[12px] font-semibold"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {tb(dim.label)}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {dim.options.map((opt) => {
                      const active = opt.id === selectedId;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileTap={{ scale: 0.93 }}
                          onClick={() => updatePromptBuilder(dim.key, opt.id)}
                          className="cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-medium"
                          style={{
                            backgroundColor: active
                              ? 'var(--muse-accent)'
                              : 'var(--muse-bg-panel)',
                            color: active
                              ? 'var(--muse-accent-on)'
                              : 'var(--muse-text-primary)',
                            boxShadow: active ? 'none' : '0 0 0 0.5px var(--muse-border-subtle)',
                          }}
                        >
                          {promptLang === 'zh' ? opt.zh : opt.en}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 其他自定义空间详情
  if (activeSpace) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden">
        <header
          className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2.5 pt-2"
          style={{ borderBottom: '1px solid var(--muse-border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setActiveSpaceId(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium active:scale-95"
            style={{ backgroundColor: 'var(--muse-bg-panel)', color: 'var(--muse-text-primary)' }}
          >
            <ArrowLeft size={14} />
            {tx('返回', 'Back')}
          </button>
          <h1
            className="truncate text-[14.5px] font-semibold"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {activeSpace.emoji} {tb(activeSpace.title)}
          </h1>
          <span className="w-14" />
        </header>

        <div className="muse-no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-3">
          <img
            src={COVER_MAP[activeSpace.coverKey]}
            alt={tb(activeSpace.title)}
            className="h-[180px] w-full rounded-[20px] object-cover"
          />
          <div className="muse-mobile-card rounded-[20px] p-4">
            <p className="text-[11.5px]" style={{ color: 'var(--muse-text-tertiary)' }}>
              {tb(activeSpace.updatedAt)}
            </p>
            <h2 className="mt-1 text-[16px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
              {tb(activeSpace.title)}
            </h2>
            <p className="mt-1.5 text-[13px] leading-[1.5]" style={{ color: 'var(--muse-text-secondary)' }}>
              {tb(activeSpace.description)}
            </p>
            <MusePillButton
              variant="accent"
              size="sm"
              className="mt-3.5 w-full"
              onClick={() => {
                sendMessage(
                  tx(
                    `帮我继续完善空间「${activeSpace.title.zh}」`,
                    `Help me expand my Space “${activeSpace.title.en}”`
                  ),
                  { threadId: 'thread-main' }
                );
                onJumpToChat();
              }}
            >
              <Send size={13} />
              {tx('在聊天中继续编辑', 'Refine in chat')}
            </MusePillButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <MobileTopHeader
        onOpenDrawer={onOpenDrawer}
        onOpenStatus={onOpenStatus}
        avatarStatus={isThinking ? 'thinking' : 'idle'}
        rightSlot={
          activeSection === 'spaces' ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setCreating((v) => !v)}
              aria-label={tx('新建空间', 'New Space')}
              className="muse-mobile-top-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
              style={{ color: 'var(--muse-text-primary)' }}
            >
              <Plus size={18} />
            </motion.button>
          ) : undefined
        }
      />

      <div className="muse-no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-6 pt-[86px]">
        <div className="flex items-center justify-between">
          <h1
            className="text-[24px] font-bold tracking-[-0.03em]"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tx('空间库', 'Spaces')}
          </h1>
        </div>

        {/* 横向分段切换 */}
        <div className="muse-no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {sections.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className="shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-medium active:scale-95"
                style={{
                  backgroundColor: active ? 'var(--muse-text-primary)' : 'var(--muse-bg-panel)',
                  color: active ? 'var(--muse-text-inverse)' : 'var(--muse-text-secondary)',
                }}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        {activeSection === 'spaces' && (
          <>
            {creating && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="muse-mobile-card rounded-[18px] p-3"
              >
                <input
                  value={newSpaceTitle}
                  onChange={(e) => setNewSpaceTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateSpace();
                  }}
                  placeholder={tx('输入新空间名称…', 'Name your new Space…')}
                  className="w-full rounded-[12px] px-3 py-2 text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--muse-bg-panel)',
                    color: 'var(--muse-text-primary)',
                  }}
                />
                <div className="mt-2 flex justify-end gap-2">
                  <MusePillButton
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setCreating(false);
                      setNewSpaceTitle('');
                    }}
                  >
                    {tx('取消', 'Cancel')}
                  </MusePillButton>
                  <MusePillButton variant="accent" size="xs" onClick={handleCreateSpace}>
                    {tx('创建', 'Create')}
                  </MusePillButton>
                </div>
              </motion.div>
            )}

            {spaces.map((space, idx) => (
              <motion.button
                key={space.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...MUSE_SPRING_POP, delay: idx * 0.04 }}
                onClick={() => setActiveSpaceId(space.id)}
                className="muse-mobile-card w-full cursor-pointer overflow-hidden rounded-[22px] text-left transition-transform active:scale-[0.985]"
              >
                <img
                  src={COVER_MAP[space.coverKey]}
                  alt={tb(space.title)}
                  className="h-[132px] w-full object-cover"
                />
                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-[15px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                      {space.emoji} {tb(space.title)}
                    </h2>
                    <span className="shrink-0 text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                      {tb(space.updatedAt)}
                    </span>
                  </div>
                  <p
                    className="mt-1 line-clamp-2 text-[12px] leading-[1.45]"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {tb(space.description)}
                  </p>
                </div>
              </motion.button>
            ))}
          </>
        )}

        {activeSection === 'documents' &&
          documents.map((doc) => (
            <div key={doc.id} className="muse-mobile-card rounded-[18px] p-3.5">
              <div className="flex items-start gap-2.5">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                  style={{
                    backgroundColor: 'var(--muse-accent-soft)',
                    color: 'var(--muse-accent-text)',
                  }}
                >
                  <FileText size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[14px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                    {tb(doc.title)}
                  </h3>
                  <p className="mt-1 text-[12px] leading-[1.45]" style={{ color: 'var(--muse-text-secondary)' }}>
                    {tb(doc.excerpt)}
                  </p>
                  <span className="mt-1.5 block text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                    {tb(doc.updatedAt)}
                  </span>
                </div>
              </div>
            </div>
          ))}

        {activeSection === 'images' && (
          <div className="grid grid-cols-2 gap-2.5">
            {images.map((img) => (
              <div key={img.id} className="muse-mobile-card overflow-hidden rounded-[18px]">
                <img src={COVER_MAP[img.assetKey]} alt={tb(img.title)} className="h-[136px] w-full object-cover" />
                <div className="p-2.5">
                  <p className="truncate text-[12.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                    {tb(img.title)}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-[10.5px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                      <ImageIcon size={10} />
                      {tb(img.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(img.prompt)}
                      className="cursor-pointer rounded-full p-1"
                      style={{ color: 'var(--muse-text-secondary)' }}
                      aria-label={tx('复制提示词', 'Copy prompt')}
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSection === 'videos' &&
          videos.map((vid) => (
            <div key={vid.id} className="muse-mobile-card overflow-hidden rounded-[20px]">
              <div className="relative">
                <img src={COVER_MAP[vid.coverKey]} alt={tb(vid.title)} className="h-[168px] w-full object-cover" />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white tabular-nums">
                  <Video size={11} />
                  {vid.duration}
                </span>
              </div>
              <div className="p-3">
                <h3 className="text-[14px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                  {tb(vid.title)}
                </h3>
                <span className="mt-0.5 block text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                  {tb(vid.createdAt)}
                </span>
              </div>
            </div>
          ))}

        {activeSection === 'podcasts' && (
          <div className="muse-mobile-card rounded-[20px] p-3.5">
            <div className="flex items-center gap-3">
              <img
                src={MUSE_ASSETS.shalottCover}
                alt={tb(SEED_PODCAST_SHALOTT.title)}
                className="h-14 w-14 shrink-0 rounded-[14px] object-cover"
              />
              <div className="min-w-0 flex-1">
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-semibold"
                  style={{ color: 'var(--muse-text-secondary)' }}
                >
                  <Headphones size={12} />
                  {formatDuration(SEED_PODCAST_SHALOTT.durationSec)}
                </span>
                <h3 className="truncate text-[14px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                  {tb(SEED_PODCAST_SHALOTT.title)}
                </h3>
                <p className="line-clamp-1 text-[11.5px]" style={{ color: 'var(--muse-text-secondary)' }}>
                  {tb(SEED_PODCAST_SHALOTT.scriptSummary)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => togglePodcastPlay(SEED_PODCAST_SHALOTT.id)}
                className="muse-mobile-play-btn flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full active:scale-90"
                aria-label={
                  podcastPlayer.playing ? tx('暂停播客', 'Pause podcast') : tx('播放播客', 'Play podcast')
                }
              >
                {podcastPlayer.playing ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                )}
              </button>
            </div>
          </div>
        )}

        {activeSection === 'files' && (
          <div className="muse-mobile-inset overflow-hidden rounded-[20px]">
            {systemFiles.map((node, idx) => (
              <div
                key={node.id}
                className="flex items-center gap-3 px-3.5 py-2.5"
                style={{ borderTop: idx > 0 ? '1px solid var(--muse-border-subtle)' : 'none' }}
              >
                {node.kind === 'folder' ? (
                  <Folder size={17} style={{ color: 'var(--muse-accent-text)' }} />
                ) : (
                  <FileText size={17} style={{ color: 'var(--muse-text-tertiary)' }} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[12.5px] font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                    {node.name}
                  </p>
                  <p className="truncate text-[10.5px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                    {node.path}
                  </p>
                </div>
                <span className="shrink-0 text-[10.5px] tabular-nums" style={{ color: 'var(--muse-text-tertiary)' }}>
                  {node.size ?? node.modified}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
