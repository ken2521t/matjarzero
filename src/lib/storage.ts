import type { InvoiceDocument, StoreProject } from '../types/store';
import {
  createDigitalVaultDemo,
  createNajdCoffeeDemo,
  createRoyalOudDemo,
} from './demoStores';

const STORES_STORAGE_KEY = 'mz_stores_v1';
const ACTIVE_STORE_KEY = 'mz_active_store_id_v1';
const INVOICE_STORAGE_KEY = 'mz_invoice_draft_v1';

export function loadStores(): StoreProject[] {
  try {
    const raw = localStorage.getItem(STORES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreProject[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback below
  }
  const initial = [createNajdCoffeeDemo(), createRoyalOudDemo()];
  saveStores(initial);
  return initial;
}

export function saveStores(stores: StoreProject[]): void {
  try {
    localStorage.setItem(STORES_STORAGE_KEY, JSON.stringify(stores));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadActiveStoreId(stores: StoreProject[]): string {
  try {
    const saved = localStorage.getItem(ACTIVE_STORE_KEY);
    if (saved && stores.some((s) => s.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return stores[0]?.id ?? '';
}

export function saveActiveStoreId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_STORE_KEY, id);
  } catch {
    // ignore
  }
}

export function createStoreFromPreset(
  preset: 'coffee' | 'oud' | 'digital' | 'blank'
): StoreProject {
  const uid = `store_${Date.now().toString(36)}`;
  if (preset === 'coffee') return createNajdCoffeeDemo(uid);
  if (preset === 'oud') return createRoyalOudDemo(uid);
  if (preset === 'digital') return createDigitalVaultDemo(uid);
  return {
    ...createNajdCoffeeDemo(uid),
    nameAr: 'متجري الجديد',
    nameEn: 'My New Store',
    taglineAr: 'أفضل المنتجات بأسعار مميزة وطلب فوري عبر واتساب',
    taglineEn: 'Quality products with instant WhatsApp ordering',
    categories: [{ id: 'cat_1', nameAr: 'الأكثر مبيعاً', nameEn: 'Featured' }],
    products: [
      {
        id: 'p_starter',
        categoryId: 'cat_1',
        nameAr: 'المنتج الأول',
        nameEn: 'Starter Product',
        descAr: 'وصف مختصر وجذاب يوضح قيمة المنتج للعميل',
        descEn: 'Clear concise description highlighting customer value',
        price: 49,
        emoji: '✨',
        inStock: true,
        variants: [],
      },
    ],
  };
}

export function getDefaultInvoiceDraft(): InvoiceDocument {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5);
  return {
    invoiceNumber: `INV-${now.getFullYear()}-001`,
    issueDate: dateStr,
    issueTime: timeStr,
    sellerNameAr: 'مؤسسة أفق للتجارة والخدمات الرقمية',
    sellerNameEn: 'Ufuq Digital Commerce Est.',
    sellerVatNumber: '310123456700003',
    sellerAddressAr: 'الرياض — طريق الملك فهد، المملكة العربية السعودية',
    sellerPhone: '+966 50 000 0000',
    buyerNameAr: 'شركة النخبة للضيافة',
    buyerVatNumber: '300987654300003',
    buyerAddressAr: 'جدة — حي الروضة',
    currency: 'SAR',
    vatRate: 15,
    discountAmount: 0,
    notesAr: 'شكراً لتعاملكم معنا • يرجى سداد الفاتورة خلال 7 أيام عمل.',
    items: [
      {
        id: 'item_1',
        descAr: 'تصميم وتجهيز متجر إلكتروني ومنيو QR بدون اشتراك',
        descEn: 'Zero-Subscription Storefront & QR Menu Setup',
        qty: 1,
        unitPrice: 450,
      },
      {
        id: 'item_2',
        descAr: 'تصميم بطاقات الطاولات للطباعة (300 DPI)',
        descEn: 'Print-Ready Table Tent QR Cards',
        qty: 2,
        unitPrice: 75,
      },
    ],
  };
}

export function loadInvoiceDraft(): InvoiceDocument {
  try {
    const raw = localStorage.getItem(INVOICE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as InvoiceDocument;
      if (parsed && Array.isArray(parsed.items)) return parsed;
    }
  } catch {
    // fallback
  }
  return getDefaultInvoiceDraft();
}

export function saveInvoiceDraft(doc: InvoiceDocument): void {
  try {
    localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // ignore
  }
}
