import { DesktopApp } from '@grok-bot/desktop/App';
import { MobileApp } from '@grok-bot/mobile/App';

export function App() {
  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111110] grid grid-cols-1 lg:grid-cols-2">
      <section className="border-b lg:border-b-0 lg:border-r border-black/10">
        <DesktopApp />
      </section>
      <section>
        <MobileApp />
      </section>
    </div>
  );
}
