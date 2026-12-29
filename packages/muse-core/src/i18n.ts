import { useMuseStore } from './store';
import type { MuseBiText, MuseLocale } from './types';

export function useMuseLocale() {
  const locale = useMuseStore((s) => s.locale);
  const setLocale = useMuseStore((s) => s.setLocale);
  const toggleLocale = useMuseStore((s) => s.toggleLocale);
  const isZh = locale === 'zh-CN';

  const tx = (zh: string, en: string): string => (isZh ? zh : en);
  const tb = (text: MuseBiText): string => (isZh ? text.zh : text.en);

  return {
    locale: locale as MuseLocale,
    isZh,
    setLocale,
    toggleLocale,
    tx,
    tb,
  };
}
