import { CORE_VERSION } from '@grok-bot/core';
import { DESIGN_SYSTEM_VERSION } from '@grok-bot/design-system';

export function DesktopApp() {
  return (
    <main className="min-h-screen bg-[#F8F8F6] text-[#111110] flex items-center justify-center p-8">
      <div className="rounded-3xl bg-[#FBFBFB] border border-black/10 px-8 py-6 shadow-sm">
        <h1 className="text-lg font-medium tracking-tight">Grok Bot Desktop</h1>
        <p className="mt-1 text-sm text-black/55">
          Design System {DESIGN_SYSTEM_VERSION} · Core {CORE_VERSION}
        </p>
      </div>
    </main>
  );
}
