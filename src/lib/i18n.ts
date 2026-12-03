import type { UiLang } from '../types/store';

export function tBi(lang: UiLang, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}
