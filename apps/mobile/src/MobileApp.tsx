import { CORE_VERSION } from '@grok-bot/core';
import { DESIGN_SYSTEM_VERSION } from '@grok-bot/design-system';

export function MobileApp() {
  return (
    <main className="min-h-dvh bg-[#F8F8F6] text-[#111110] flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-3xl bg-[#FBFBFB] border border-black/10 px-6 py-5 shadow-sm">
        <h1 className="text-base font-medium tracking-tight">Grok Bot Mobile</h1>
        <p className="mt-1 text-xs text-black/55">
          Design System {DESIGN_SYSTEM_VERSION} · Core {CORE_VERSION}
        </p>
      </div>
    </main>
  );
}
