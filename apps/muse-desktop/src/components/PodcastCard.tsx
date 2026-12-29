import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import {
  formatDuration,
  useMuseLocale,
  useMuseStore,
  type MusePodcastPayload,
} from '@muse/core';
import { MUSE_ASSETS, MUSE_SPRING_POP } from '@muse/design-system';

export function PodcastCard({ podcast }: { podcast: MusePodcastPayload }) {
  const { tb, tx } = useMuseLocale();
  const player = useMuseStore((s) => s.podcastPlayer);
  const togglePodcastPlay = useMuseStore((s) => s.togglePodcastPlay);
  const seekPodcast = useMuseStore((s) => s.seekPodcast);
  const skipPodcast = useMuseStore((s) => s.skipPodcast);
  const cyclePodcastSpeed = useMuseStore((s) => s.cyclePodcastSpeed);

  const [backSpin, setBackSpin] = useState(0);
  const [fwdSpin, setFwdSpin] = useState(0);

  const isActive = player.podcastId === podcast.id;
  const isPlaying = isActive && player.playing;
  const currentSec = isActive ? player.currentSec : 0;
  const progress = Math.min(100, (currentSec / Math.max(1, podcast.durationSec)) * 100);
  const coverSrc =
    podcast.coverKey === 'myth' ? MUSE_ASSETS.mythFeed : MUSE_ASSETS.shalottCover;

  return (
    <div
      className="w-full max-w-[388px] rounded-[22px] p-4"
      style={{ backgroundColor: 'var(--muse-bg-bubble)' }}
    >
      {/* 封面与标题（播放时封面叠加微型动态均衡器） */}
      <div className="flex items-center gap-3">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
          <img
            src={coverSrc}
            alt={tb(podcast.title)}
            className="h-full w-full object-cover"
          />
          <AnimatePresence>
            {isPlaying && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-hidden="true"
                className="absolute inset-0 flex items-end justify-center gap-[2.5px] bg-black/38 pb-2"
              >
                {[0.65, 1, 0.78, 0.92].map((h, i) => (
                  <span
                    key={i}
                    className="muse-eq-bar w-[3px] rounded-full bg-white"
                    style={{
                      height: `${Math.round(h * 15)}px`,
                      animation: `muse-eq-dance ${0.58 + i * 0.11}s ease-in-out ${i * 0.08}s infinite`,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-[14px] font-medium leading-tight"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tb(podcast.title)}
          </p>
          <p
            className="mt-0.5 text-[12px]"
            style={{ color: 'var(--muse-text-secondary)' }}
          >
            {tb(podcast.subtitle)}
          </p>
        </div>
      </div>

      {/* 进度条与时间 */}
      <div className="mt-4 flex items-center gap-2.5">
        <span
          className="w-8 text-[11px] tabular-nums"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {formatDuration(currentSec)}
        </span>
        <input
          type="range"
          min={0}
          max={podcast.durationSec}
          value={currentSec}
          aria-label={tx('播客进度', 'Podcast progress')}
          onChange={(e) => seekPodcast(Number(e.target.value))}
          className="muse-audio-range flex-1"
          style={{
            background: `linear-gradient(to right, var(--muse-text-primary) 0%, var(--muse-text-primary) ${progress}%, var(--muse-border-default) ${progress}%, var(--muse-border-default) 100%)`,
          }}
        />
        <span
          className="w-8 text-right text-[11px] tabular-nums"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {formatDuration(podcast.durationSec)}
        </span>
      </div>

      {/* 播放控制行 */}
      <div className="mt-3 flex items-center justify-center gap-7">
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => {
            setBackSpin((v) => v - 45);
            skipPodcast(-15);
          }}
          title={tx('快退 15 秒', 'Back 15s')}
          aria-label={tx('快退 15 秒', 'Back 15s')}
          className="muse-hover-surface relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <motion.span
            key={backSpin}
            initial={{ rotate: 0 }}
            animate={{ rotate: [0, -40, 0] }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <RotateCcw className="h-[19px] w-[19px]" strokeWidth={1.8} />
          </motion.span>
          <span className="pointer-events-none absolute mt-[2px] text-[7.5px] font-bold">
            15
          </span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.86 }}
          transition={MUSE_SPRING_POP}
          onClick={() => togglePodcastPlay(podcast.id)}
          title={isPlaying ? tx('暂停', 'Pause') : tx('播放', 'Play')}
          aria-label={isPlaying ? tx('暂停', 'Pause') : tx('播放', 'Play')}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isPlaying ? (
              <motion.span
                key="pause"
                initial={{ opacity: 0, scale: 0.65 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.65 }}
                transition={{ duration: 0.14 }}
              >
                <Pause className="h-6 w-6 fill-current" strokeWidth={1.6} />
              </motion.span>
            ) : (
              <motion.span
                key="play"
                initial={{ opacity: 0, scale: 0.65 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.65 }}
                transition={{ duration: 0.14 }}
              >
                <Play className="ml-0.5 h-6 w-6 fill-current" strokeWidth={1.6} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => {
            setFwdSpin((v) => v + 45);
            skipPodcast(15);
          }}
          title={tx('快进 15 秒', 'Forward 15s')}
          aria-label={tx('快进 15 秒', 'Forward 15s')}
          className="muse-hover-surface relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          <motion.span
            key={fwdSpin}
            initial={{ rotate: 0 }}
            animate={{ rotate: [0, 40, 0] }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <RotateCw className="h-[19px] w-[19px]" strokeWidth={1.8} />
          </motion.span>
          <span className="pointer-events-none absolute mt-[2px] text-[7.5px] font-bold">
            15
          </span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={cyclePodcastSpeed}
          title={tx('切换倍速', 'Cycle playback speed')}
          className="muse-hover-surface flex h-8 min-w-[34px] cursor-pointer items-center justify-center rounded-full px-1.5 text-[12.5px] font-medium tabular-nums"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {player.speed}x
        </motion.button>
      </div>
    </div>
  );
}
