export type UiLang = 'ar' | 'en';
export type ColorSchemePref = 'system' | 'light' | 'dark';

export type ThemeId =
  | 'obsidian'
  | 'cedar'
  | 'desert'
  | 'cyber'
  | 'emerald'
  | 'creator';

export type CurrencyCode =
  | 'SAR'
  | 'AED'
  | 'JOD'
  | 'KWD'
  | 'QAR'
  | 'BHD'
  | 'OMR'
  | 'EGP'
  | 'USD'
  | 'EUR';

export interface ProductVariant {
  id: string;
  labelAr: string;
  labelEn: string;
  priceDelta: number;
}

export interface CategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface ProductItem {
  id: string;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  compareAtPrice?: number;
  imageDataUrl?: string;
  emoji?: string;
  badgeAr?: string;
  badgeEn?: string;
  inStock: boolean;
  featured?: boolean;
  variants: ProductVariant[];
}

export interface DeliveryZone {
  id: string;
  nameAr: string;
  nameEn: string;
  fee: number;
  freeAbove?: number;
}

export interface CouponCode {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  active: boolean;
}

export interface StorePaymentConfig {
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  bankDetailsAr: string;
  bankDetailsEn: string;
  paypalMeUrl: string;
  cryptoWalletText: string;
}

export interface StoreProject {
  id: string;
  updatedAt: string;
  themeId: ThemeId;
  defaultLang: UiLang;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  whatsappNumber: string;
  instagramHandle: string;
  storeUrl: string;
  customDomain: string;
  currency: CurrencyCode;
  logoDataUrl?: string;
  heroBadgeAr: string;
  heroBadgeEn: string;
  announcementAr: string;
  announcementEn: string;
  hidePoweredBy: boolean;
  categories: CategoryItem[];
  products: ProductItem[];
  deliveryZones: DeliveryZone[];
  coupons: CouponCode[];
  payments: StorePaymentConfig;
}

export type LicenseTier = 'FREE' | 'PRO' | 'AGENCY';

export interface LicensePayload {
  id: string;
  plan: 'PRO' | 'AGENCY';
  holder: string;
  email?: string;
  issuedAt: string;
  note?: string;
}

export interface LicenseRecord {
  token: string;
  payload: LicensePayload;
  activatedAt: string;
}

export interface InvoiceLineItem {
  id: string;
  descAr: string;
  descEn: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceDocument {
  invoiceNumber: string;
  issueDate: string;
  issueTime: string;
  sellerNameAr: string;
  sellerNameEn: string;
  sellerVatNumber: string;
  sellerAddressAr: string;
  sellerPhone: string;
  buyerNameAr: string;
  buyerVatNumber: string;
  buyerAddressAr: string;
  currency: CurrencyCode;
  vatRate: number;
  discountAmount: number;
  notesAr: string;
  logoDataUrl?: string;
  signatureDataUrl?: string;
  items: InvoiceLineItem[];
}
