import { Link2, PanelLeft } from 'lucide-react';
import { useMuseLocale, useMuseStore } from '@muse/core';
import { MUSE_ASSETS, MusePillButton, MuseToggle } from '@muse/design-system';

export function ConnectView() {
  const { tb, tx } = useMuseLocale();
  const connections = useMuseStore((s) => s.connections);
  const toggleConnectionShare = useMuseStore((s) => s.toggleConnectionShare);
  const addSimulatedConnection = useMuseStore((s) => s.addSimulatedConnection);
  const showToast = useMuseStore((s) => s.showToast);

  return (
    <div
      className="muse-scroll relative flex-1 overflow-y-auto px-8 py-8"
      style={{ backgroundColor: 'var(--muse-bg-canvas)' }}
    >
      <div
        className="absolute left-5 top-5 flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ color: 'var(--muse-text-secondary)' }}
      >
        <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </div>

      <div className="mx-auto max-w-[680px] pt-2">
        <h1
          className="text-[28px] font-bold tracking-[-0.02em]"
          style={{ color: 'var(--muse-text-primary)' }}
        >
          {tx('Muse 互联功能', 'Muse Connect')}
        </h1>
        <p
          className="mt-2 text-[14.5px] leading-relaxed"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {tx(
            '你与信任的人建立连接后，你们的 Muse 便可协同合作。默认情况下，Muse 可以协调共享计划，并会在分享其他私密信息前请求你的批准。',
            'Once you connect with someone you trust, your Muses can coordinate together. Shared plans stay effortless while private details always require approval.'
          )}
        </p>

        {/* 双毛绒电话 Hero 插画 */}
        <div className="mt-5 overflow-hidden rounded-[20px]">
          <img
            src={MUSE_ASSETS.connectHero}
            alt={tx('两只 Muse 通过复古电话线相连', 'Two Muses connected by a coiled phone cord')}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <p
          className="mt-3 text-center text-[12px]"
          style={{ color: 'var(--muse-text-secondary)' }}
        >
          {tx('Muse 之间的互动取决于对方的设置。', 'Interactions depend on each person’s settings.')}
          <button
            type="button"
            onClick={() =>
              showToast(tx('已开启隐私与共享边界说明', 'Privacy boundary details ready'))
            }
            className="ml-1 cursor-pointer hover:underline"
            style={{ color: 'var(--muse-accent-text)' }}
          >
            {tx('详细了解。', 'Learn more.')}
          </button>
        </p>

        {/* 主操作：全宽强调色胶囊按钮 */}
        <MusePillButton
          variant="accent"
          size="lg"
          onClick={addSimulatedConnection}
          className="mt-4 w-full"
        >
          <Link2 className="h-4 w-4" />
          <span>{tx('分享链接以建立连接', 'Share link to connect')}</span>
        </MusePillButton>

        {/* 已连接的 Muse 列表 */}
        <section className="mt-9">
          <h2
            className="mb-3 text-[14px] font-semibold"
            style={{ color: 'var(--muse-text-primary)' }}
          >
            {tx('已连接的好友 Muse', 'Connected Muses')}
          </h2>

          <div className="space-y-2.5">
            {connections.map((conn) => (
              <div
                key={conn.id}
                className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  backgroundColor: 'var(--muse-bg-card)',
                  borderColor: 'var(--muse-border-default)',
                }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[14px] font-semibold"
                      style={{ color: 'var(--muse-text-primary)' }}
                    >
                      {conn.name}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                      style={{
                        backgroundColor:
                          conn.status === 'connected'
                            ? 'var(--muse-success-soft)'
                            : 'var(--muse-bg-bubble)',
                        color:
                          conn.status === 'connected'
                            ? 'var(--muse-success)'
                            : 'var(--muse-text-secondary)',
                      }}
                    >
                      {conn.status === 'connected'
                        ? tx('已连接', 'Connected')
                        : tx('待确认', 'Pending')}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 text-[12px]"
                    style={{ color: 'var(--muse-text-secondary)' }}
                  >
                    {conn.handle} · {tb(conn.city)} · {tb(conn.lastSynced)}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-[12px]" style={{ color: 'var(--muse-text-secondary)' }}>
                  <label className="flex items-center gap-2">
                    <span>{tx('共享日程', 'Calendar')}</span>
                    <MuseToggle
                      checked={conn.shareCalendar}
                      onChange={() => toggleConnectionShare(conn.id, 'shareCalendar')}
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    <span>{tx('分享前审批', 'Ask first')}</span>
                    <MuseToggle
                      checked={conn.requireApproval}
                      onChange={() => toggleConnectionShare(conn.id, 'requireApproval')}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
