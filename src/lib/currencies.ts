import type { CurrencyCode } from '../types/store';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbolAr: string;
  symbolEn: string;
  decimals: number;
  majorArSingular: string;
  majorArDual: string;
  majorArPlural: string;
  majorArAccusative: string;
  minorArSingular: string;
  minorArDual: string;
  minorArPlural: string;
  minorArAccusative: string;
  majorEn: string;
  minorEn: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  SAR: {
    code: 'SAR',
    symbolAr: 'ر.س',
    symbolEn: 'SAR',
    decimals: 2,
    majorArSingular: 'ريال سعودي',
    majorArDual: 'ريالان سعوديان',
    majorArPlural: 'ريالات سعودية',
    majorArAccusative: 'ريالاً سعودياً',
    minorArSingular: 'هللة',
    minorArDual: 'هللتان',
    minorArPlural: 'هللات',
    minorArAccusative: 'هللة',
    majorEn: 'Saudi Riyals',
    minorEn: 'Halalas',
  },
  AED: {
    code: 'AED',
    symbolAr: 'د.إ',
    symbolEn: 'AED',
    decimals: 2,
    majorArSingular: 'درهم إماراتي',
    majorArDual: 'درهمان إماراتيان',
    majorArPlural: 'دراهم إماراتية',
    majorArAccusative: 'درهماً إماراتياً',
    minorArSingular: 'فلس',
    minorArDual: 'فلسان',
    minorArPlural: 'فلوس',
    minorArAccusative: 'فلساً',
    majorEn: 'UAE Dirhams',
    minorEn: 'Fils',
  },
  JOD: {
    code: 'JOD',
    symbolAr: 'د.أ',
    symbolEn: 'JOD',
    decimals: 3,
    majorArSingular: 'دينار أردني',
    majorArDual: 'ديناران أردنيان',
    majorArPlural: 'دنانير أردنية',
    majorArAccusative: 'ديناراً أردنياً',
    minorArSingular: 'فلس',
    minorArDual: 'فلسان',
    minorArPlural: 'فلوس',
    minorArAccusative: 'فلساً',
    majorEn: 'Jordanian Dinars',
    minorEn: 'Fils',
  },
  KWD: {
    code: 'KWD',
    symbolAr: 'د.ك',
    symbolEn: 'KWD',
    decimals: 3,
    majorArSingular: 'دينار كويتي',
    majorArDual: 'ديناران كويتيان',
    majorArPlural: 'دنانير كويتية',
    majorArAccusative: 'ديناراً كويتياً',
    minorArSingular: 'فلس',
    minorArDual: 'فلسان',
    minorArPlural: 'فلوس',
    minorArAccusative: 'فلساً',
    majorEn: 'Kuwaiti Dinars',
    minorEn: 'Fils',
  },
  QAR: {
    code: 'QAR',
    symbolAr: 'ر.ق',
    symbolEn: 'QAR',
    decimals: 2,
    majorArSingular: 'ريال قطري',
    majorArDual: 'ريالان قطريان',
    majorArPlural: 'ريالات قطرية',
    majorArAccusative: 'ريالاً قطرياً',
    minorArSingular: 'درهم',
    minorArDual: 'درهمان',
    minorArPlural: 'دراهم',
    minorArAccusative: 'درهماً',
    majorEn: 'Qatari Riyals',
    minorEn: 'Dirhams',
  },
  BHD: {
    code: 'BHD',
    symbolAr: 'د.ب',
    symbolEn: 'BHD',
    decimals: 3,
    majorArSingular: 'دينار بحريني',
    majorArDual: 'ديناران بحرينيان',
    majorArPlural: 'دنانير بحرينية',
    majorArAccusative: 'ديناراً بحرينياً',
    minorArSingular: 'فلس',
    minorArDual: 'فلسان',
    minorArPlural: 'فلوس',
    minorArAccusative: 'فلساً',
    majorEn: 'Bahraini Dinars',
    minorEn: 'Fils',
  },
  OMR: {
    code: 'OMR',
    symbolAr: 'ر.ع',
    symbolEn: 'OMR',
    decimals: 3,
    majorArSingular: 'ريال عماني',
    majorArDual: 'ريالان عمانيان',
    majorArPlural: 'ريالات عمانية',
    majorArAccusative: 'ريالاً عمانياً',
    minorArSingular: 'بيسة',
    minorArDual: 'بيستان',
    minorArPlural: 'بيسات',
    minorArAccusative: 'بيسة',
    majorEn: 'Omani Rials',
    minorEn: 'Baisa',
  },
  EGP: {
    code: 'EGP',
    symbolAr: 'ج.م',
    symbolEn: 'EGP',
    decimals: 2,
    majorArSingular: 'جنيه مصري',
    majorArDual: 'جنيهان مصريان',
    majorArPlural: 'جنيهات مصرية',
    majorArAccusative: 'جنيهاً مصرياً',
    minorArSingular: 'قرش',
    minorArDual: 'قرشان',
    minorArPlural: 'قروش',
    minorArAccusative: 'قرشاً',
    majorEn: 'Egyptian Pounds',
    minorEn: 'Piasters',
  },
  USD: {
    code: 'USD',
    symbolAr: '$',
    symbolEn: '$',
    decimals: 2,
    majorArSingular: 'دولار أمريكي',
    majorArDual: 'دولاران أمريكيان',
    majorArPlural: 'دولارات أمريكية',
    majorArAccusative: 'دولاراً أمريكياً',
    minorArSingular: 'سنت',
    minorArDual: 'سنتان',
    minorArPlural: 'سنتات',
    minorArAccusative: 'سنتاً',
    majorEn: 'US Dollars',
    minorEn: 'Cents',
  },
  EUR: {
    code: 'EUR',
    symbolAr: '€',
    symbolEn: '€',
    decimals: 2,
    majorArSingular: 'يورو',
    majorArDual: 'يورو',
    majorArPlural: 'يورو',
    majorArAccusative: 'يورو',
    minorArSingular: 'سنت',
    minorArDual: 'سنتان',
    minorArPlural: 'سنتات',
    minorArAccusative: 'سنتاً',
    majorEn: 'Euros',
    minorEn: 'Cents',
  },
};

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  lang: 'ar' | 'en' = 'ar'
): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.SAR;
  const formatted = Number.isFinite(amount)
    ? amount.toLocaleString('en-US', {
        minimumFractionDigits: meta.decimals === 3 ? 2 : 0,
        maximumFractionDigits: meta.decimals,
      })
    : '0';
  if (currency === 'USD' || currency === 'EUR') {
    return `${meta.symbolEn}${formatted}`;
  }
  return lang === 'ar'
    ? `${formatted} ${meta.symbolAr}`
    : `${meta.symbolEn} ${formatted}`;
}
