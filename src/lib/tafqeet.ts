import type { CurrencyCode } from '../types/store';
import { CURRENCIES } from './currencies';

const ONES_MASC = [
  '',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
];

const ONES_FEM = [
  '',
  'إحدى',
  'اثنتان',
  'ثلاث',
  'أربع',
  'خمس',
  'ست',
  'سبع',
  'ثماني',
  'تسع',
];

const TEENS_MASC = [
  'عشرة',
  'أحد عشر',
  'اثنا عشر',
  'ثلاثة عشر',
  'أربعة عشر',
  'خمسة عشر',
  'ستة عشر',
  'سبعة عشر',
  'ثمانية عشر',
  'تسعة عشر',
];

const TEENS_FEM = [
  'عشر',
  'إحدى عشرة',
  'اثنتا عشرة',
  'ثلاث عشرة',
  'أربع عشرة',
  'خمس عشرة',
  'ست عشرة',
  'سبع عشرة',
  'ثماني عشرة',
  'تسع عشرة',
];

const TENS = [
  '',
  'عشرة',
  'عشرون',
  'ثلاثون',
  'أربعون',
  'خمسون',
  'ستون',
  'سبعون',
  'ثمانون',
  'تسعون',
];

const HUNDREDS = [
  '',
  'مائة',
  'مائتان',
  'ثلاثمائة',
  'أربعمائة',
  'خمسمائة',
  'ستمائة',
  'سبعمائة',
  'ثمانمائة',
  'تسعمائة',
];

function convertThreeDigits(num: number, feminine: boolean): string {
  if (num === 0) return '';
  const parts: string[] = [];
  const h = Math.floor(num / 100);
  const rem = num % 100;

  if (h > 0) parts.push(HUNDREDS[h]);

  if (rem > 0) {
    if (rem < 10) {
      parts.push((feminine ? ONES_FEM : ONES_MASC)[rem]);
    } else if (rem < 20) {
      parts.push((feminine ? TEENS_FEM : TEENS_MASC)[rem - 10]);
    } else {
      const ones = rem % 10;
      const tens = Math.floor(rem / 10);
      if (ones > 0) {
        parts.push(`${(feminine ? ONES_FEM : ONES_MASC)[ones]} و${TENS[tens]}`);
      } else {
        parts.push(TENS[tens]);
      }
    }
  }
  return parts.join(' و');
}

interface ScaleNames {
  singular: string;
  dual: string;
  plural: string;
  accusative: string;
}

const SCALES: ScaleNames[] = [
  { singular: '', dual: '', plural: '', accusative: '' },
  { singular: 'ألف', dual: 'ألفان', plural: 'آلاف', accusative: 'ألفاً' },
  { singular: 'مليون', dual: 'مليونان', plural: 'ملايين', accusative: 'مليوناً' },
  { singular: 'مليار', dual: 'ملياران', plural: 'مليارات', accusative: 'ملياراً' },
];

export function integerToArabicWords(n: number, feminineUnit = false): string {
  const clean = Math.floor(Math.abs(n));
  if (clean === 0) return 'صفر';

  const groups: number[] = [];
  let temp = clean;
  while (temp > 0) {
    groups.push(temp % 1000);
    temp = Math.floor(temp / 1000);
  }

  const chunks: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const val = groups[i];
    if (val === 0) continue;

    if (i === 0) {
      chunks.push(convertThreeDigits(val, feminineUnit));
    } else {
      const scale = SCALES[i];
      if (!scale) continue;
      if (val === 1) {
        chunks.push(scale.singular);
      } else if (val === 2) {
        chunks.push(scale.dual);
      } else if (val >= 3 && val <= 10) {
        chunks.push(`${convertThreeDigits(val, false)} ${scale.plural}`);
      } else {
        chunks.push(`${convertThreeDigits(val, false)} ${scale.accusative}`);
      }
    }
  }

  return chunks.join(' و');
}

function pickArabicUnit(
  count: number,
  forms: { singular: string; dual: string; plural: string; accusative: string }
): string {
  const mod100 = count % 100;
  if (count === 1) return forms.singular;
  if (count === 2) return forms.dual;
  if (mod100 >= 3 && mod100 <= 10) return forms.plural;
  if (mod100 >= 11 && mod100 <= 99) return forms.accusative;
  return forms.singular;
}

const FEMININE_MINOR_CURRENCIES = new Set<CurrencyCode>(['SAR', 'OMR']);

/** Converts a monetary amount into formal Arabic Tafqeet words (e.g., "فقط مائة وخمسون ريالاً سعودياً لا غير"). */
export function tafqeetArabic(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.SAR;
  const factor = Math.pow(10, meta.decimals);
  const rounded = Math.round(Math.abs(amount) * factor);
  const major = Math.floor(rounded / factor);
  const minor = rounded % factor;

  if (major === 0 && minor === 0) {
    return `فقط صفر ${meta.majorArSingular} لا غير`;
  }

  const parts: string[] = [];

  if (major > 0) {
    const majorUnit = pickArabicUnit(major, {
      singular: meta.majorArSingular,
      dual: meta.majorArDual,
      plural: meta.majorArPlural,
      accusative: meta.majorArAccusative,
    });
    if (major === 1 || major === 2) {
      parts.push(majorUnit);
    } else {
      parts.push(`${integerToArabicWords(major, false)} ${majorUnit}`);
    }
  }

  if (minor > 0) {
    const minorFem = FEMININE_MINOR_CURRENCIES.has(currency);
    const minorUnit = pickArabicUnit(minor, {
      singular: meta.minorArSingular,
      dual: meta.minorArDual,
      plural: meta.minorArPlural,
      accusative: meta.minorArAccusative,
    });
    if (minor === 1 || minor === 2) {
      parts.push(minorUnit);
    } else {
      parts.push(`${integerToArabicWords(minor, minorFem)} ${minorUnit}`);
    }
  }

  const prefix = amount < 0 ? 'سالب ' : '';
  return `فقط ${prefix}${parts.join(' و')} لا غير`;
}
