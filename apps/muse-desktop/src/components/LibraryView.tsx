import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AudioWaveform,
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Video,
} from 'lucide-react';
import {
  SEED_PODCAST_SHALOTT,
  useMuseLocale,
  useMuseStore,
  type MuseLibrarySection,
} from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP, MUSE_SPRING_SOFT, MusePillButton } from '@muse/design-system';
import { ClassicalPromptSpace } from './ClassicalPromptSpace';
import { PodcastCard } from './PodcastCard';
import { SpaceDetailCard } from './SpaceDetailCard';

export function LibraryView() {
  const { tb, tx } = useMuseLocale();
  const section = useMuseStore((s) => s.activeLibrarySection);
  const setSection = useMuseStore((s) => s.setActiveLibrarySection);
  const activeSpaceId = useMuseStore((s) => s.activeSpaceId);
  const setActiveSpaceId = useMuseStore((s) => s.setActiveSpaceId);
  const spaces = useMuseStore((s) => s.spaces);
  const documents = useMuseStore((s) => s.documents);
  const images = useMuseStore((s) => s.images);
  const videos = useMuseStore((s) => s.videos);
  const systemFiles = useMuseStore((s) => s.systemFiles);
  const createSpace = useMuseStore((s) => s.createSpace);
  const showToast = useMuseStore((s) => s.showToast);

  const [query, setQuery] = useState('');
  const [newSpaceOpen, setNewSpaceOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');

  const fileNav: Array<{ id: MuseLibrarySection; label: string; icon: typeof Globe }> = [
    { id: 'spaces', label: tx('空间', 'Spaces'), icon: Globe },
    { id: 'documents', label: tx('文档', 'Documents'), icon: FileText },
  ];

  const mediaNav: Array<{ id: MuseLibrarySection; label: string; icon: typeof ImageIcon }> = [
    { id: 'images', label: tx('图片', 'Images'), icon: ImageIcon },
    { id: 'videos', label: tx('视频', 'Videos'), icon: Video },
    { id: 'podcasts', label: tx('播客', 'Podcasts'), icon: AudioWaveform },
  ];

  const sectionTitle =
    section === 'spaces'
      ? tx('空间', 'Spaces')
      : section === 'documents'
      ? tx('文档', 'Documents')
      : section === 'images'
      ? tx('图片', 'Images')
      : section === 'videos'
      ? tx('视频', 'Videos')
      : section === 'podcasts'
      ? tx('播客', 'Podcasts')
      : tx('系统文件', 'System files');

  const q = query.trim().toLowerCase();
  const activeSpace = activeSpaceId
    ? spaces.find((sp) => sp.id === activeSpaceId) ?? null
    : null;

  return (
    <div
      className="flex h-full min-w-0 flex-1 overflow-hidden"
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      {/* 左侧二级分类栏 */}
      <aside
        className="flex w-[224px] shrink-0 flex-col justify-between border-r p-3"
        style={{
          borderColor: 'var(--muse-border-rail)',
          backgroundColor: 'var(--muse-bg-canvas)',
        }}
      >
        <div>
          <div
            className="flex items-center gap-2 rounded-full border px-3 py-1.5"
            style={{
              borderColor: 'var(--muse-border-default)',
              backgroundColor: 'var(--muse-bg-input)',
            }}
          >
            <Search className="h-3.5 w-3.5 opacity-55" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx('搜索', 'Search')}
              className="w-full bg-transparent text-[13px] outline-none"
              style={{ color: 'var(--muse-text-primary)' }}
            />
          </div>

          <p
            className="mb-1 mt-5 px-2.5 text-[11.5px] font-medium"
            style={{ color: 'var(--muse-text-tertiary)' }}
          >
            {tx('文件', 'Files')}
          </p>
          <div className="space-y-0.5">
            {fileNav.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className="relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-colors"
                  style={{
                    color: active ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="muse-library-nav-pill"
                      transition={MUSE_SPRING_SOFT}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl"
                      style={{ backgroundColor: 'var(--muse-bg-active)' }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" strokeWidth={1.75} />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <p
            className="mb-1 mt-6 px-2.5 text-[11.5px] font-medium"
            style={{ color: 'var(--muse-text-tertiary)' }}
          >
            {tx('影音内容', 'Media')}
          </p>
          <div className="space-y-0.5">
            {mediaNav.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className="relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-colors"
                  style={{
                    color: active ? 'var(--muse-text-primary)' : 'var(--muse-text-secondary)',
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="muse-library-nav-pill"
                      transition={MUSE_SPRING_SOFT}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl"
                      style={{ backgroundColor: 'var(--muse-bg-active)' }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" strokeWidth={1.75} />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 底部系统文件 */}
        <button
          type="button"
          onClick={() => setSection('files')}
          className="relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors"
          style={{
            color: 'var(--muse-text-primary)',
          }}
        >
          {section === 'files' && (
            <motion.span
              layoutId="muse-library-nav-pill"
              transition={MUSE_SPRING_SOFT}
              aria-hidden="true"
              className="absolute inset-0 rounded-xl"
              style={{ backgroundColor: 'var(--muse-bg-active)' }}
            />
          )}
          <Folder className="relative z-10 h-4 w-4 opacity-75" strokeWidth={1.75} />
          <span className="relative z-10">{tx('系统文件', 'System files')}</span>
        </button>
      </aside>

      {/* 右侧主内容区 */}
      <div className="min-w-0 flex-1 overflow-hidden">
        {activeSpaceId === 'space-classical-prompts' ? (
          <ClassicalPromptSpace onBack={() => setActiveSpaceId(null)} />
        ) : activeSpace ? (
          <SpaceDetailCard space={activeSpace} onBack={() => setActiveSpaceId(null)} />
        ) : (
          <div className="muse-scroll h-full overflow-y-auto px-8 py-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1
                className="text-[28px] font-bold tracking-[-0.02em]"
                style={{ color: 'var(--muse-text-primary)' }}
              >
                {sectionTitle}
              </h1>

              {section === 'spaces' && (
                <div className="flex items-center gap-2">
                  <MusePillButton
                    variant="subtle"
                    size="sm"
                    onClick={() => showToast(tx('已开启批量选择模式', 'Selection mode ready'))}
                  >
                    {tx('选择', 'Select')}
                  </MusePillButton>
                  <button
                    type="button"
                    aria-label={tx('排序', 'Sort')}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--muse-bg-bubble)',
                      color: 'var(--muse-text-primary)',
                    }}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                  <MusePillButton
                    variant="accent"
                    size="sm"
                    onClick={() => setNewSpaceOpen(true)}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{tx('创建空间', 'Create space')}</span>
                  </MusePillButton>
                </div>
              )}
            </div>

            {newSpaceOpen && (
              <div
                className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border p-3.5"
                style={{
                  backgroundColor: 'var(--muse-bg-panel)',
                  borderColor: 'var(--muse-border-default)',
                }}
              >
                <input
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  placeholder={tx('输入新空间名称，如：东京咖啡馆地图', 'New space name')}
                  className="min-w-[220px] flex-1 rounded-full border px-3.5 py-1.5 text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--muse-bg-input)',
                    borderColor: 'var(--muse-border-default)',
                    color: 'var(--muse-text-primary)',
                  }}
                />
                <MusePillButton
                  variant="accent"
                  size="sm"
                  onClick={() => {
                    createSpace(newSpaceName);
                    setNewSpaceName('');
                    setNewSpaceOpen(false);
                  }}
                >
                  {tx('创建', 'Create')}
                </MusePillButton>
                <MusePillButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setNewSpaceOpen(false)}
                >
                  {tx('取消', 'Cancel')}
                </MusePillButton>
              </div>
            )}

            {/* 空间视图 */}
            {section === 'spaces' && (
              <div className="mt-6">
                <h2
                  className="mb-3 text-[14.5px] font-semibold"
                  style={{ color: 'var(--muse-text-primary)' }}
                >
                  {tx('所有空间', 'All spaces')}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {spaces
                    .filter(
                      (sp) =>
                        !q ||
                        sp.title.zh.toLowerCase().includes(q) ||
                        sp.title.en.toLowerCase().includes(q)
                    )
                    .map((sp) => (
                      <motion.button
                        key={sp.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.985 }}
                        transition={MUSE_SPRING_POP}
                        onClick={() => setActiveSpaceId(sp.id)}
                        className="group overflow-hidden rounded-[20px] border text-left transition-shadow hover:shadow-md cursor-pointer"
                        style={{
                          backgroundColor: 'var(--muse-bg-card)',
                          borderColor: 'var(--muse-border-default)',
                        }}
                      >
                        <div className="relative h-[154px] overflow-hidden bg-[#181512]">
                          <img
                            src={
                              sp.coverKey === 'myth'
                                ? MUSE_ASSETS.mythFeed
                                : sp.coverKey === 'connect'
                                ? MUSE_ASSETS.connectHero
                                : MUSE_ASSETS.shalottCover
                            }
                            alt={tb(sp.title)}
                            className="h-full w-full object-cover opacity-75 transition-transform duration-300 group-hover:scale-105"
                          />
                          {sp.category === 'prompt_studio' && (
                            <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/35 to-black/25 p-4 text-white">
                              <span className="text-[9px] tracking-[0.16em] text-amber-200/80 uppercase">
                                Atelier of Classical Prompts
                              </span>
                              <div>
                                <p className="text-[16px] font-bold leading-tight">
                                  {tx('一幅属于你的古典油画', 'Craft a Classical Oil Prompt')}
                                </p>
                                <p className="mt-1 text-[10px] text-white/75">
                                  {tx('艺术风格 · 外观 · 服装 · 姿势 · 场景 · 光线', 'Style · Look · Attire · Pose · Scene · Light')}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 p-3.5">
                          <span className="text-[22px]">{sp.emoji}</span>
                          <div className="min-w-0 flex-1">
                            <p
                              className="truncate text-[13.5px] font-semibold"
                              style={{ color: 'var(--muse-text-primary)' }}
                            >
                              {tb(sp.title)}
                            </p>
                            <p
                              className="truncate text-[11.5px]"
                              style={{ color: 'var(--muse-text-secondary)' }}
                            >
                              {tb(sp.subtitle)}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                </div>
              </div>
            )}

            {/* 文档视图 */}
            {section === 'documents' && (
              <div className="mt-6 space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl border p-4"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(doc.title)}
                      </p>
                      <span className="text-[11.5px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                        {tb(doc.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--muse-text-secondary)' }}>
                      {tb(doc.excerpt)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* 图片视图 */}
            {section === 'images' && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="overflow-hidden rounded-2xl border"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                    }}
                  >
                    <img
                      src={
                        img.assetKey === 'myth'
                          ? MUSE_ASSETS.mythFeed
                          : img.assetKey === 'connect'
                          ? MUSE_ASSETS.connectHero
                          : MUSE_ASSETS.shalottCover
                      }
                      alt={tb(img.title)}
                      className="aspect-square w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="text-[13px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(img.title)}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                        {img.prompt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 视频视图 */}
            {section === 'videos' && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {videos.map((vid) => (
                  <div
                    key={vid.id}
                    className="overflow-hidden rounded-2xl border"
                    style={{
                      backgroundColor: 'var(--muse-bg-card)',
                      borderColor: 'var(--muse-border-default)',
                    }}
                  >
                    <div className="relative aspect-video bg-black">
                      <img
                        src={MUSE_ASSETS.connectHero}
                        alt={tb(vid.title)}
                        className="h-full w-full object-cover opacity-85"
                      />
                      <button
                        type="button"
                        onClick={() => showToast(tx('已开始播放导览预览', 'Playing tour preview'))}
                        className="absolute inset-0 m-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white/90 text-black shadow-lg"
                      >
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </button>
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2 py-0.5 text-[11px] text-white">
                        {vid.duration}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <p className="text-[13.5px] font-semibold" style={{ color: 'var(--muse-text-primary)' }}>
                        {tb(vid.title)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 播客视图 */}
            {section === 'podcasts' && (
              <div className="mt-6">
                <PodcastCard podcast={SEED_PODCAST_SHALOTT} />
              </div>
            )}

            {/* 系统文件视图 */}
            {section === 'files' && (
              <div
                className="mt-6 overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: 'var(--muse-bg-card)',
                  borderColor: 'var(--muse-border-default)',
                }}
              >
                {systemFiles.map((node, i) => (
                  <div
                    key={node.id}
                    className={`flex items-center justify-between px-4 py-3 text-[13px] ${
                      i > 0 ? 'border-t' : ''
                    }`}
                    style={{ borderColor: 'var(--muse-border-subtle)' }}
                  >
                    <div className="flex items-center gap-3">
                      {node.kind === 'folder' ? (
                        <Folder className="h-4 w-4" style={{ color: 'var(--muse-accent-text)' }} />
                      ) : (
                        <FileText className="h-4 w-4 opacity-65" />
                      )}
                      <div>
                        <p className="font-medium" style={{ color: 'var(--muse-text-primary)' }}>
                          {node.name}
                        </p>
                        <p className="font-mono text-[11px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                          {node.path}
                        </p>
                      </div>
                    </div>
                    <span className="text-[12px]" style={{ color: 'var(--muse-text-tertiary)' }}>
                      {node.size || node.modified}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
