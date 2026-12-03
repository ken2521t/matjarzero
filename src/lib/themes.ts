import type { ThemeId } from '../types/store';

export interface StoreThemeSpec {
  id: ThemeId;
  isPro: boolean;
  nameAr: string;
  nameEn: string;
  nicheAr: string;
  nicheEn: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  radius: string;
  fontStyle: 'editorial' | 'modern' | 'mono';
  isDark: boolean;
}

export const STORE_THEMES: Record<ThemeId, StoreThemeSpec> = {
  obsidian: {
    id: 'obsidian',
    isPro: false,
    nameAr: 'الأوبسيديان الذهبي',
    nameEn: 'Obsidian Atelier',
    nicheAr: 'مطاعم فاخرة، عطور، ساعات',
    nicheEn: 'Fine Dining, Perfumes, Luxury',
    bg: '#0b0c10',
    surface: '#141720',
    surfaceAlt: '#1c212e',
    text: '#f8fafc',
    muted: '#94a3b8',
    accent: '#d4af37',
    accentText: '#0b0c10',
    border: 'rgba(212, 175, 55, 0.22)',
    radius: '18px',
    fontStyle: 'editorial',
    isDark: true,
  },
  cedar: {
    id: 'cedar',
    isPro: false,
    nameAr: 'بيسترو الأرز الدافئ',
    nameEn: 'Cedar Bistro',
    nicheAr: 'مقاهي، مخبوزات، حلويات',
    nicheEn: 'Cafes, Bakeries, Sweets',
    bg: '#faf6f0',
    surface: '#ffffff',
    surfaceAlt: '#f2eadf',
    text: '#1f1914',
    muted: '#6e5c4b',
    accent: '#9a3412',
    accentText: '#ffffff',
    border: 'rgba(120, 82, 48, 0.16)',
    radius: '20px',
    fontStyle: 'editorial',
    isDark: false,
  },
  desert: {
    id: 'desert',
    isPro: true,
    nameAr: 'مينيمال الصحراء',
    nameEn: 'Desert Minimal',
    nicheAr: 'أزياء، عبايات، بوتيك عصري',
    nicheEn: 'Fashion, Abayas, Lifestyle',
    bg: '#f8f7f4',
    surface: '#ffffff',
    surfaceAlt: '#efece6',
    text: '#141413',
    muted: '#64625c',
    accent: '#18181b',
    accentText: '#fafafa',
    border: 'rgba(20, 20, 19, 0.12)',
    radius: '10px',
    fontStyle: 'modern',
    isDark: false,
  },
  cyber: {
    id: 'cyber',
    isPro: true,
    nameAr: 'سايبر كشك',
    nameEn: 'Cyber Kiosk',
    nicheAr: 'إلكترونيات، قيمنج، إكسسوارات',
    nicheEn: 'Electronics, Gaming, Gadgets',
    bg: '#070b14',
    surface: '#0f172a',
    surfaceAlt: '#162038',
    text: '#f1f5f9',
    muted: '#94a3b8',
    accent: '#06b6d4',
    accentText: '#04121d',
    border: 'rgba(6, 182, 212, 0.25)',
    radius: '14px',
    fontStyle: 'mono',
    isDark: true,
  },
  emerald: {
    id: 'emerald',
    isPro: true,
    nameAr: 'الزمرد الطبيعي',
    nameEn: 'Emerald Organic',
    nicheAr: 'عسل، تمور، منتجات عضوية وصيدليات',
    nicheEn: 'Honey, Dates, Organic & Wellness',
    bg: '#f2f7f4',
    surface: '#ffffff',
    surfaceAlt: '#e3efe8',
    text: '#0f2419',
    muted: '#4d6b59',
    accent: '#047857',
    accentText: '#ffffff',
    border: 'rgba(4, 120, 87, 0.16)',
    radius: '22px',
    fontStyle: 'modern',
    isDark: false,
  },
  creator: {
    id: 'creator',
    isPro: true,
    nameAr: 'متجر المبدعين الرقمي',
    nameEn: 'Creator Vault',
    nicheAr: 'منتجات رقمية، قوالب، كورسات، خدمات',
    nicheEn: 'Digital Downloads, Presets, Services',
    bg: '#0c0a1a',
    surface: '#15122b',
    surfaceAlt: '#1f1b3d',
    text: '#f5f3ff',
    muted: '#a5a0c8',
    accent: '#8b5cf6',
    accentText: '#ffffff',
    border: 'rgba(139, 92, 246, 0.28)',
    radius: '16px',
    fontStyle: 'modern',
    isDark: true,
  },
};

export const STORE_THEME_LIST: StoreThemeSpec[] = Object.values(STORE_THEMES);
