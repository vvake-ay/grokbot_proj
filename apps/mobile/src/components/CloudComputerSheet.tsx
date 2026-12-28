import { useEffect, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import {
  Check,
  FileText,
  Globe,
  Maximize2,
  Minimize2,
  MousePointer2,
  Terminal,
  X,
} from 'lucide-react';
import {
  useGrokBotStore,
  useLocale,
  type CloudComputerDetent,
  type CloudComputerTab,
} from '@grok-bot/core';
import { GROK_SPRING_SHEET, GROK_SPRING_TAB, StatusSpinner } from '@grok-bot/design-system';

export interface CloudComputerSheetProps {
  onToast: (text: string) => void;
}

const SHEET_TABS: Array<{ id: CloudComputerTab; zh: string; en: string }> = [
  { id: 'browser', zh: '浏览器', en: 'Browser' },
  { id: 'terminal', zh: '终端', en: 'Terminal' },
  { id: 'steps', zh: '步骤', en: 'Steps' },
  { id: 'files', zh: '文件', en: 'Files' },
];

export function CloudComputerSheet({ onToast }: CloudComputerSheetProps) {
  const { tx, localize } = useLocale();
  const cloud = useGrokBotStore((s) => s.cloudComputer);
  const setMobileCloudDetent = useGrokBotStore((s) => s.setMobileCloudDetent);
  const setCloudTab = useGrokBotStore((s) => s.setCloudTab);
  const toggleCloudControl = useGrokBotStore((s) => s.toggleCloudControl);
  const simulateAgentCursorStep = useGrokBotStore((s) => s.simulateAgentCursorStep);

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const detent = cloud.mobileDetent;
  const isOpen = detent !== 'collapsed';

  // Bot 接管运行时轻模拟光标轨迹
  useEffect(() => {
    if (!isOpen || cloud.inControl || cloud.activeTab !== 'browser') return;
    const timer = window.setInterval(() => {
      simulateAgentCursorStep();
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isOpen, cloud.inControl, cloud.activeTab, simulateAgentCursorStep]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const dy = info.offset.y;
    const vy = info.velocity.y;
    if (dy > 90 || vy > 520) {
      if (detent === 'full') {
        setMobileCloudDetent('half');
      } else {
        setMobileCloudDetent('collapsed');
      }
      return;
    }
    if (dy < -70 || vy < -480) {
      setMobileCloudDetent('full');
    }
  };

  const toggleHeight = () => {
    const next: CloudComputerDetent = detent === 'full' ? 'half' : 'full';
    setMobileCloudDetent(next);
  };

  const activeFile = cloud.files.find((f) => f.id === selectedFileId) ?? cloud.files[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          {/* 半透明遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileCloudDetent('collapsed')}
            className="absolute inset-0 bg-black/32 backdrop-blur-[2px]"
          />

          {/* 三段吸附抽屉 */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={tx('云端电脑', 'Cloud Computer')}
            initial={{ y: '100%' }}
            animate={{
              y: 0,
              height: detent === 'full' ? '90%' : '54%',
            }}
            exit={{ y: '100%' }}
            transition={GROK_SPRING_SHEET}
            className="relative z-10 flex w-full flex-col overflow-hidden rounded-t-[26px] shadow-2xl"
            style={{
              backgroundColor: 'var(--grok-bot-bg-elevated)',
              borderTop: '0.5px solid var(--grok-bot-border-default)',
            }}
          >
            {/* 顶部可拖拽把手区 */}
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.12, bottom: 0.35 }}
              onDragEnd={handleDragEnd}
              className="flex shrink-0 cursor-grab flex-col items-center pb-2 pt-2.5 active:cursor-grabbing"
            >
              <div
                className="h-[5px] w-[38px] rounded-full"
                style={{ backgroundColor: 'var(--grok-bot-border-default)' }}
              />
            </motion.div>

            {/* 接管模式顶部 32px 琥珀色横幅（1:1 复刻 .baby-grok-bot-screen-banner） */}
            <AnimatePresence initial={false}>
              {cloud.inControl && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 34, opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mx-3 mb-2 flex shrink-0 items-center justify-between overflow-hidden rounded-full px-3"
                  style={{
                    backgroundColor: '#F19D38',
                    color: '#1C1408',
                  }}
                >
                  <span className="truncate text-[12.5px] font-semibold">
                    {tx('人工接管中', "You're in control")}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      toggleCloudControl(false);
                      onToast(tx('已将控制权交还助手', 'Control returned to bot'));
                    }}
                    className="press-scale-btn inline-flex h-[24px] shrink-0 items-center rounded-full bg-[#111110] px-3 text-[11.5px] font-medium text-white"
                  >
                    {tx('完成', 'Done')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 抽屉标题与操作 */}
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2
                    className="truncate text-[15px] font-semibold"
                    style={{ color: 'var(--grok-bot-text-primary)' }}
                  >
                    {tx('云端电脑', 'Cloud Computer')}
                  </h2>
                  <span
                    className="h-[6px] w-[6px] shrink-0 rounded-full"
                    style={{
                      backgroundColor: cloud.inControl
                        ? 'var(--grok-bot-text-warning)'
                        : 'var(--mobile-phone-dot-active)',
                    }}
                  />
                </div>
                <p
                  className="truncate text-[11.5px]"
                  style={{ color: 'var(--mobile-phone-muted)' }}
                >
                  {localize(cloud.statusText)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {!cloud.inControl && (
                  <button
                    type="button"
                    onClick={() => {
                      toggleCloudControl(true);
                      onToast(tx('已进入人工接管', "You're in control"));
                    }}
                    className="press-scale-btn h-[28px] rounded-full px-2.5 text-[11.5px] font-medium"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--grok-bot-text-warning) 16%, transparent)',
                      color: 'var(--grok-bot-text-warning)',
                    }}
                  >
                    {tx('接管控制', 'Take control')}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={detent === 'full' ? tx('半屏高度', 'Half height') : tx('全屏展开', 'Expand')}
                  onClick={toggleHeight}
                  className="press-scale-btn flex h-[28px] w-[28px] items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--mobile-phone-control-text)',
                  }}
                >
                  {detent === 'full' ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
                <button
                  type="button"
                  aria-label={tx('关闭云端电脑', 'Close cloud computer')}
                  onClick={() => setMobileCloudDetent('collapsed')}
                  className="press-scale-btn flex h-[28px] w-[28px] items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--mobile-phone-control-bg)',
                    color: 'var(--mobile-phone-control-text)',
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* 分段标签 */}
            <div className="shrink-0 px-4 pb-2.5">
              <div
                className="grid grid-cols-4 gap-1 rounded-[12px] p-1"
                style={{ backgroundColor: 'var(--mobile-phone-control-bg)' }}
              >
                {SHEET_TABS.map((tab) => {
                  const active = cloud.activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCloudTab(tab.id)}
                      className="relative flex h-[28px] items-center justify-center rounded-[9px] text-[12px] font-medium"
                      style={{
                        color: active
                          ? 'var(--grok-bot-text-primary)'
                          : 'var(--mobile-phone-muted)',
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId="mobile-cloud-tab"
                          transition={GROK_SPRING_TAB}
                          className="absolute inset-0 rounded-[9px] shadow-sm"
                          style={{
                            backgroundColor: 'var(--grok-bot-bg-elevated)',
                            border: '0.5px solid var(--grok-bot-border-default)',
                          }}
                        />
                      )}
                      <span className="relative z-10">{tx(tab.zh, tab.en)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 主体内容区 */}
            <div className="mobile-no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-3">
              {cloud.activeTab === 'browser' && (
                <div className="space-y-3">
                  {/* 16:10 云端浏览器预览 */}
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px]"
                    style={{
                      backgroundColor: 'var(--mobile-phone-bg)',
                      border: '0.5px solid var(--grok-bot-border-default)',
                    }}
                  >
                    {/* 地址栏 */}
                    <div
                      className="flex h-[28px] items-center gap-2 border-b px-2.5"
                      style={{
                        borderColor: 'var(--mobile-phone-row-border)',
                        backgroundColor: 'var(--grok-bot-bg-elevated)',
                      }}
                    >
                      <Globe size={11} style={{ color: 'var(--mobile-phone-muted)' }} />
                      <span
                        className="truncate font-mono text-[10.5px]"
                        style={{ color: 'var(--grok-bot-text-secondary)' }}
                      >
                        {cloud.url}
                      </span>
                    </div>

                    {/* 模拟页面内容 */}
                    <div className="p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className="text-[12px] font-semibold"
                          style={{ color: 'var(--grok-bot-text-primary)' }}
                        >
                          {tx('工单 #4821 · SSO 验证节点', 'Ticket #4821 · SSO Checkpoint')}
                        </span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[9.5px] font-medium"
                          style={{
                            backgroundColor: cloud.inControl
                              ? 'color-mix(in srgb, var(--grok-bot-text-warning) 18%, transparent)'
                              : 'var(--grok-bot-rich-success-soft)',
                            color: cloud.inControl
                              ? 'var(--grok-bot-text-warning)'
                              : 'var(--grok-bot-rich-success-ink)',
                          }}
                        >
                          {cloud.inControl ? tx('需二次验证', '2FA Required') : tx('运行中', 'Active')}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-[8px] w-[72%] rounded-full" style={{ backgroundColor: 'var(--mobile-phone-control-bg)' }} />
                        <div className="h-[8px] w-[54%] rounded-full" style={{ backgroundColor: 'var(--mobile-phone-control-bg)' }} />
                      </div>
                      <div
                        className="mt-3 rounded-[10px] p-2.5"
                        style={{
                          backgroundColor: 'var(--grok-bot-bg-elevated)',
                          border: '0.5px solid var(--grok-bot-border-default)',
                        }}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span style={{ color: 'var(--grok-bot-text-secondary)' }}>{tx('会话', 'Session')}</span>
                          <span className="font-mono" style={{ color: 'var(--mobile-phone-green)' }}>{tx('密码绝不共享', 'password never shared')}</span>
                        </div>
                      </div>
                    </div>

                    {/* 动态光标 */}
                    <motion.div
                      animate={{
                        left: `${cloud.agentCursor.x}%`,
                        top: `${cloud.agentCursor.y}%`,
                      }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute flex items-center gap-1"
                    >
                      <MousePointer2
                        size={14}
                        fill={cloud.inControl ? '#F19D38' : '#278DCC'}
                        color="#FFFFFF"
                        strokeWidth={1.6}
                      />
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold text-white shadow-sm"
                        style={{
                          backgroundColor: cloud.inControl ? '#F19D38' : '#278DCC',
                        }}
                      >
                        {localize(cloud.agentCursor.label)}
                      </span>
                    </motion.div>
                  </div>

                  {/* 当前执行摘要 */}
                  <div className="space-y-2">
                    {cloud.steps.slice(0, detent === 'full' ? 6 : 2).map((step) => (
                      <div
                        key={step.id}
                        className="flex items-start gap-2.5 rounded-[12px] px-3 py-2"
                        style={{
                          backgroundColor: 'var(--mobile-phone-bg)',
                        }}
                      >
                        <span className="mt-0.5 shrink-0">
                          {step.status === 'done' ? (
                            <Check size={14} strokeWidth={2.4} style={{ color: 'var(--mobile-phone-green)' }} />
                          ) : step.status === 'active' ? (
                            <StatusSpinner size={13} strokeWidth={1.8} />
                          ) : (
                            <span className="block h-[8px] w-[8px] rounded-full" style={{ backgroundColor: 'var(--mobile-phone-dot)' }} />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="truncate text-[12.5px] font-medium"
                              style={{ color: 'var(--grok-bot-text-primary)' }}
                            >
                              {localize(step.title)}
                            </span>
                            <span className="tabular-nums text-[10.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                              {localize(step.time)}
                            </span>
                          </div>
                          <p className="truncate text-[11.5px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                            {localize(step.detail)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cloud.activeTab === 'terminal' && (
                <div
                  className="space-y-2.5 rounded-[14px] p-3 font-mono text-[11.5px] leading-[17px]"
                  style={{
                    backgroundColor: '#151616',
                    color: '#ECECE8',
                  }}
                >
                  <div className="flex items-center gap-1.5 pb-1 text-[10.5px] text-white/45">
                    <Terminal size={12} />
                    <span>grok-vm · ubuntu-24.04</span>
                  </div>
                  {cloud.terminalLines.map((line) => (
                    <div key={line.id} className="space-y-0.5">
                      <div className="text-white/50">
                        <span className="mr-2 tabular-nums text-white/35">{line.time}</span>
                        <span className="text-[#5CC29A]">$</span>{' '}
                        <span className="text-white/95">{line.cmd}</span>
                      </div>
                      <pre
                        className="whitespace-pre-wrap break-words pl-3 text-[11px]"
                        style={{
                          color:
                            line.tone === 'success'
                              ? '#5CC29A'
                              : line.tone === 'danger'
                                ? '#FF8096'
                                : 'rgba(255,255,255,0.72)',
                        }}
                      >
                        {localize(line.output)}
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {cloud.activeTab === 'steps' && (
                <div className="space-y-2">
                  {cloud.steps.map((step) => (
                    <div
                      key={step.id}
                      className="flex items-start gap-2.5 rounded-[14px] p-3"
                      style={{
                        backgroundColor: 'var(--mobile-phone-bg)',
                        border: '0.5px solid var(--grok-bot-border-default)',
                      }}
                    >
                      <span className="mt-0.5 shrink-0">
                        {step.status === 'done' ? (
                          <Check size={14} strokeWidth={2.5} style={{ color: 'var(--mobile-phone-green)' }} />
                        ) : step.status === 'active' ? (
                          <StatusSpinner size={14} strokeWidth={1.8} />
                        ) : (
                          <span className="mt-1 block h-[8px] w-[8px] rounded-full" style={{ backgroundColor: 'var(--mobile-phone-dot)' }} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[13px] font-medium"
                            style={{ color: 'var(--grok-bot-text-primary)' }}
                          >
                            {localize(step.title)}
                          </span>
                          <span className="tabular-nums text-[11px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                            {localize(step.time)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px]" style={{ color: 'var(--grok-bot-text-secondary)' }}>
                          {localize(step.detail)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cloud.activeTab === 'files' && (
                <div className="space-y-2.5">
                  <div className="space-y-1.5">
                    {cloud.files.map((file) => {
                      const active = activeFile?.id === file.id;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => setSelectedFileId(file.id)}
                          className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-colors"
                          style={{
                            backgroundColor: active
                              ? 'var(--grok-bot-bg-active)'
                              : 'var(--mobile-phone-bg)',
                          }}
                        >
                          <FileText
                            size={15}
                            strokeWidth={1.85}
                            style={{ color: 'var(--mobile-phone-muted)' }}
                          />
                          <div className="min-w-0 flex-1">
                            <div
                              className="truncate text-[13px] font-medium"
                              style={{ color: 'var(--grok-bot-text-primary)' }}
                            >
                              {file.name}
                            </div>
                            <div className="text-[11px]" style={{ color: 'var(--mobile-phone-muted)' }}>
                              {file.size} · {localize(file.updatedAt)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {activeFile && (
                    <pre
                      className="whitespace-pre-wrap break-words rounded-[12px] p-3 font-mono text-[11px] leading-[16px]"
                      style={{
                        backgroundColor: 'var(--mobile-phone-bg)',
                        border: '0.5px solid var(--grok-bot-border-default)',
                        color: 'var(--grok-bot-text-secondary)',
                      }}
                    >
                      {localize(activeFile.preview)}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* 底部克制单行弱色边界说明 */}
            <div
              className="shrink-0 border-t px-4 py-2.5 text-center text-[11.5px]"
              style={{
                borderColor: 'var(--mobile-phone-row-border)',
                color: 'var(--mobile-phone-muted)',
              }}
            >
              {tx(
                '重置或升级云电脑需在桌面端完成',
                'Resetting or upgrading Cloud Computer requires the desktop app.',
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
