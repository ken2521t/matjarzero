import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Crown,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderArchive,
  ImagePlus,
  Monitor,
  Pencil,
  Plus,
  QrCode,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { CURRENCIES } from '../../lib/currencies';
import { FREE_LIMITS } from '../../lib/cryptoLicense';
import { exportProductsToCsv, importProductsFromCsv } from '../../lib/csvTools';
import { tBi } from '../../lib/i18n';
import { compressImageFile } from '../../lib/imageCompress';
import { compileStorefrontHtml } from '../../lib/storeCompiler';
import { STORE_THEMES } from '../../lib/themes';
import {
  downloadDeployZipBundle,
  downloadStandaloneHtml,
  triggerBlobDownload,
} from '../../lib/zipExport';
import type {
  CurrencyCode,
  ProductItem,
  StoreProject,
  UiLang,
} from '../../types/store';
import { ProductEditorModal } from './ProductEditorModal';
import { ThemePicker } from './ThemePicker';

type BuilderTab = 'identity' | 'products' | 'checkout' | 'export';

interface BuilderWorkspaceProps {
  lang: UiLang;
  store: StoreProject;
  isPro: boolean;
  onUpdateStore: (next: StoreProject) => void;
  onOpenUpgrade: () => void;
  onJumpToQr: () => void;
}

export function BuilderWorkspace({
  lang,
  store,
  isPro,
  onUpdateStore,
  onOpenUpgrade,
  onJumpToQr,
}: BuilderWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<BuilderTab>('identity');
  const [previewMode, setPreviewMode] = useState<'mobile' | 'desktop'>('mobile');
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [newCatAr, setNewCatAr] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: Array<{ id: BuilderTab; ar: string; en: string }> = [
    { id: 'identity', ar: '١. الهوية والثيم', en: '1. Identity & Theme' },
    { id: 'products', ar: '٢. المنتجات والتصنيفات', en: '2. Products' },
    { id: 'checkout', ar: '٣. التوصيل والدفع', en: '3. Delivery & Pay' },
    { id: 'export', ar: '٤. التصدير والنشر المجاني', en: '4. Export & Host' },
  ];

  // Live preview renders the user's chosen theme & items so they can test Pro before unlocking export
  const livePreviewHtml = useMemo(
    () =>
      compileStorefrontHtml(store, {
        isPro: true,
        poweredByUrl: typeof window !== 'undefined' ? window.location.href : '',
      }),
    [store]
  );

  const selectedThemeSpec = STORE_THEMES[store.themeId];
  const exceedsFreeProducts = store.products.length > FREE_LIMITS.maxProductsPerStore;
  const usesProFeatures =
    selectedThemeSpec.isPro ||
    exceedsFreeProducts ||
    store.hidePoweredBy ||
    Boolean(store.customDomain.trim());

  function patch(partial: Partial<StoreProject>) {
    onUpdateStore({
      ...store,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const dir = lang === 'ar' ? -1 : 1;
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + dir + tabs.length) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - dir + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    else return;
    e.preventDefault();
    setActiveTab(tabs[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 320, 0.85);
      patch({ logoDataUrl: dataUrl });
    } catch {
      setStatusMsg(tBi(lang, 'تعذر رفع الشعار.', 'Failed to load logo image.'));
    }
  }

  function handleSaveProduct(saved: ProductItem) {
    const exists = store.products.some((p) => p.id === saved.id);
    if (exists) {
      patch({
        products: store.products.map((p) => (p.id === saved.id ? saved : p)),
      });
    } else {
      patch({ products: [...store.products, saved] });
    }
  }

  function moveProduct(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= store.products.length) return;
    const copy = [...store.products];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    patch({ products: copy });
  }

  function handleAddCategory() {
    if (!newCatAr.trim() && !newCatEn.trim()) return;
    const next = {
      id: `cat_${Date.now().toString(36)}`,
      nameAr: newCatAr.trim() || newCatEn.trim(),
      nameEn: newCatEn.trim() || newCatAr.trim(),
    };
    patch({ categories: [...store.categories, next] });
    setNewCatAr('');
    setNewCatEn('');
  }

  function handleExportCsv() {
    const csv = exportProductsToCsv(store.products, store.categories);
    triggerBlobDownload(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      `${store.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'store'}-products.csv`
    );
  }

  async function handleImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isPro) {
      onOpenUpgrade();
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importProductsFromCsv(text, store.categories);
    if (res.products.length > 0) {
      patch({
        categories: res.categories,
        products: [...store.products, ...res.products],
      });
      setStatusMsg(
        tBi(
          lang,
          `تم استيراد ${res.products.length} منتج بنجاح!`,
          `Imported ${res.products.length} products!`
        )
      );
    }
  }

  function openStandaloneTabPreview() {
    const blob = new Blob([livePreviewHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  const poweredByUrl =
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';

  return (
    <div className="builder-split">
      {/* Left Editor Studio */}
      <div className="panel">
        <div
          className="tablist"
          role="tablist"
          aria-label={tBi(lang, 'أقسام محرر المتجر', 'Store Builder Sections')}
        >
          {tabs.map((tab, idx) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              className="tab-btn"
              aria-selected={activeTab === tab.id}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {tBi(lang, tab.ar, tab.en)}
            </button>
          ))}
        </div>

        {/* Tab 1: Identity & Theme */}
        <div role="tabpanel" aria-labelledby="tab-identity" hidden={activeTab !== 'identity'}>
          <div className="form-grid">
            <div>
              <h2 style={{ margin: '0 0 0.6rem', fontSize: '1rem' }}>
                {tBi(lang, 'اختر تصميم المتجر (6 ثيمات فاخرة)', 'Choose Storefront Theme (6 Luxury Designs)')}
              </h2>
              <ThemePicker
                lang={lang}
                selectedTheme={store.themeId}
                isPro={isPro}
                onSelectTheme={(id) => patch({ themeId: id })}
              />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="st-name-ar">{tBi(lang, 'اسم المتجر (عربي)', 'Store Name (AR)')}</label>
                <input
                  id="st-name-ar"
                  required
                  value={store.nameAr}
                  onChange={(e) => patch({ nameAr: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="st-name-en">{tBi(lang, 'اسم المتجر (إنجليزي)', 'Store Name (EN)')}</label>
                <input
                  id="st-name-en"
                  required
                  value={store.nameEn}
                  onChange={(e) => patch({ nameEn: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="st-tag-ar">{tBi(lang, 'الوصف الترويجي (عربي)', 'Tagline (AR)')}</label>
                <textarea
                  id="st-tag-ar"
                  rows={2}
                  value={store.taglineAr}
                  onChange={(e) => patch({ taglineAr: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="st-tag-en">{tBi(lang, 'الوصف الترويجي (إنجليزي)', 'Tagline (EN)')}</label>
                <textarea
                  id="st-tag-en"
                  rows={2}
                  value={store.taglineEn}
                  onChange={(e) => patch({ taglineEn: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="st-wa">{tBi(lang, 'رقم الواتساب لاستقبال الطلبات (مع رمز الدولة)', 'Order WhatsApp Number (with country code)')}</label>
                <input
                  id="st-wa"
                  dir="ltr"
                  placeholder="966500000000"
                  value={store.whatsappNumber}
                  onChange={(e) => patch({ whatsappNumber: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="st-cur">{tBi(lang, 'العملة', 'Currency')}</label>
                <select
                  id="st-cur"
                  value={store.currency}
                  onChange={(e) => patch({ currency: e.target.value as CurrencyCode })}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {tBi(lang, c.majorArSingular, c.majorEn)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="st-lang">{tBi(lang, 'اللغة الافتراضية للمتجر', 'Default Store Language')}</label>
                <select
                  id="st-lang"
                  value={store.defaultLang}
                  onChange={(e) => patch({ defaultLang: e.target.value as UiLang })}
                >
                  <option value="ar">{tBi(lang, 'العربية (مع زر التبديل للإنجليزية)', 'Arabic (with EN toggle)')}</option>
                  <option value="en">{tBi(lang, 'الإنجليزية (مع زر التبديل للعربية)', 'English (with AR toggle)')}</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="st-ig">{tBi(lang, 'حساب إنستغرام (بدون @)', 'Instagram Handle (no @)')}</label>
                <input
                  id="st-ig"
                  dir="ltr"
                  value={store.instagramHandle}
                  onChange={(e) => patch({ instagramHandle: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="st-ann-ar">{tBi(lang, 'شريط الإعلان العلوي (عربي)', 'Top Promo Banner (AR)')}</label>
                <input
                  id="st-ann-ar"
                  value={store.announcementAr}
                  onChange={(e) => patch({ announcementAr: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="st-ann-en">{tBi(lang, 'شريط الإعلان العلوي (إنجليزي)', 'Top Promo Banner (EN)')}</label>
                <input
                  id="st-ann-en"
                  value={store.announcementEn}
                  onChange={(e) => patch({ announcementEn: e.target.value })}
                />
              </div>
            </div>

            {/* Logo & Pro White-label */}
            <div className="panel-muted" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {store.logoDataUrl ? (
                  <img
                    src={store.logoDataUrl}
                    alt=""
                    style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--surface)', display: 'grid', placeItems: 'center', fontWeight: 900 }}>
                    {(store.nameAr || 'M').slice(0, 2)}
                  </div>
                )}
                <div>
                  <strong style={{ display: 'block', fontSize: '0.88rem' }}>{tBi(lang, 'شعار المتجر (Logo)', 'Store Logo')}</strong>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                    {tBi(lang, 'يدخل تلقائياً داخل المتجر وبطاقات الـ QR', 'Included in exported store & QR print cards')}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <label className="btn btn-sm btn-ghost" style={{ cursor: 'pointer' }}>
                  <ImagePlus size={14} />
                  <span>{tBi(lang, 'رفع شعار', 'Upload Logo')}</span>
                  <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                </label>
                {store.logoDataUrl && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => patch({ logoDataUrl: undefined })}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="panel-muted form-grid-2">
              <div className="field">
                <label htmlFor="st-domain">
                  {tBi(lang, 'دومين مخصص CNAME (ميزة Pro)', 'Custom Domain CNAME (Pro)')}
                </label>
                <input
                  id="st-domain"
                  dir="ltr"
                  placeholder="shop.mybrand.com"
                  value={store.customDomain}
                  onChange={(e) => patch({ customDomain: e.target.value })}
                />
              </div>
              <div className="field" style={{ alignContent: 'end' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={store.hidePoweredBy}
                    onChange={(e) => patch({ hidePoweredBy: e.target.checked })}
                  />
                  <span>
                    {tBi(lang, 'إزالة عبارة "Powered by MatjarZero" (Pro)', 'White-Label: Hide Powered By Footer (Pro)')}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Tab 2: Categories & Products */}
        <div role="tabpanel" aria-labelledby="tab-products" hidden={activeTab !== 'products'}>
          <div className="form-grid">
            {/* Categories */}
            <div className="panel-muted" style={{ display: 'grid', gap: '0.75rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>{tBi(lang, 'تصنيفات المتجر / المنيو', 'Store Categories')}</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {store.categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="badge"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.82rem' }}
                  >
                    <span>{tBi(lang, cat.nameAr, cat.nameEn)}</span>
                    {store.categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            categories: store.categories.filter((c) => c.id !== cat.id),
                          })
                        }
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, color: 'inherit' }}
                        aria-label={tBi(lang, 'حذف التصنيف', 'Delete category')}
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  style={{ flex: '1 1 140px', padding: '0.48rem 0.7rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)' }}
                  placeholder={tBi(lang, 'تصنيف عربي...', 'Category (AR)...')}
                  value={newCatAr}
                  onChange={(e) => setNewCatAr(e.target.value)}
                />
                <input
                  style={{ flex: '1 1 140px', padding: '0.48rem 0.7rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)' }}
                  placeholder="Category (EN)..."
                  value={newCatEn}
                  onChange={(e) => setNewCatEn(e.target.value)}
                />
                <button type="button" className="btn btn-sm btn-primary" onClick={handleAddCategory}>
                  <Plus size={14} />
                  {tBi(lang, 'إضافة', 'Add')}
                </button>
              </div>
            </div>

            {/* Product Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <div>
                <strong style={{ fontSize: '0.96rem' }}>
                  {tBi(lang, `المنتجات (${store.products.length})`, `Products (${store.products.length})`)}
                </strong>
                {!isPro && (
                  <span style={{ display: 'block', fontSize: '0.76rem', color: exceedsFreeProducts ? 'var(--gold)' : 'var(--muted)' }}>
                    {tBi(
                      lang,
                      `الخطة المجانية تصدّر حتى ${FREE_LIMITS.maxProductsPerStore} منتجات — الترقية لـ Pro تفتح منتجات غير محدودة`,
                      `Free export includes up to ${FREE_LIMITS.maxProductsPerStore} products — Pro unlocks unlimited`
                    )}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm btn-ghost" onClick={handleExportCsv}>
                  <FileSpreadsheet size={14} />
                  {tBi(lang, 'تصدير CSV', 'Export CSV')}
                </button>
                <label className="btn btn-sm btn-ghost" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  <span>{tBi(lang, isPro ? 'استيراد CSV' : 'استيراد CSV (Pro)', isPro ? 'Import CSV' : 'Import CSV (Pro)')}</span>
                  <input type="file" accept=".csv,text/csv" hidden onChange={handleImportCsv} />
                </label>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductModalOpen(true);
                  }}
                >
                  <Plus size={15} />
                  {tBi(lang, 'منتج جديد', 'New Product')}
                </button>
              </div>
            </div>

            {statusMsg && (
              <div className="badge" style={{ width: 'fit-content' }}>
                {statusMsg}
              </div>
            )}

            {/* Products List */}
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {store.products.map((p, idx) => (
                <div
                  key={p.id}
                  className="panel-muted"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    opacity: p.inStock ? 1 : 0.65,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    {p.imageDataUrl ? (
                      <img
                        src={p.imageDataUrl}
                        alt=""
                        style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                      />
                    ) : (
                      <div style={{ width: 48, height: 48, borderRadius: 10, background: 'var(--surface)', display: 'grid', placeItems: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                        {p.emoji || '🛍️'}
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                        {tBi(lang, p.nameAr, p.nameEn)}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                        {p.price} {store.currency}
                        {p.variants.length > 0 ? ` • ${p.variants.length} ${tBi(lang, 'خيارات', 'variants')}` : ''}
                        {!p.inStock ? ` • ${tBi(lang, 'غير متوفر', 'Sold Out')}` : ''}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      disabled={idx === 0}
                      onClick={() => moveProduct(idx, -1)}
                      aria-label={tBi(lang, 'تحريك للأعلى', 'Move up')}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      disabled={idx === store.products.length - 1}
                      onClick={() => moveProduct(idx, 1)}
                      aria-label={tBi(lang, 'تحريك للأسفل', 'Move down')}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        setEditingProduct(p);
                        setProductModalOpen(true);
                      }}
                      aria-label={tBi(lang, 'تعديل', 'Edit')}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        patch({ products: store.products.filter((x) => x.id !== p.id) })
                      }
                      aria-label={tBi(lang, 'حذف', 'Delete')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tab 3: Delivery, Coupons & Payments */}
        <div role="tabpanel" aria-labelledby="tab-checkout" hidden={activeTab !== 'checkout'}>
          <div className="form-grid">
            {/* Delivery Zones */}
            <div className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{tBi(lang, 'مناطق ورسوم التوصيل', 'Delivery Zones & Fees')}</strong>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() =>
                    patch({
                      deliveryZones: [
                        ...store.deliveryZones,
                        {
                          id: `z_${Date.now().toString(36)}`,
                          nameAr: 'منطقة جديدة',
                          nameEn: 'New Zone',
                          fee: 15,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} />
                  {tBi(lang, 'إضافة منطقة', 'Add Zone')}
                </button>
              </div>

              {store.deliveryZones.map((z, idx) => (
                <div key={z.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 85px 95px auto', gap: '0.45rem', alignItems: 'center' }}>
                  <input
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={z.nameAr}
                    placeholder="AR"
                    onChange={(e) => {
                      const next = [...store.deliveryZones];
                      next[idx] = { ...z, nameAr: e.target.value };
                      patch({ deliveryZones: next });
                    }}
                  />
                  <input
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={z.nameEn}
                    placeholder="EN"
                    onChange={(e) => {
                      const next = [...store.deliveryZones];
                      next[idx] = { ...z, nameEn: e.target.value };
                      patch({ deliveryZones: next });
                    }}
                  />
                  <input
                    type="number"
                    min={0}
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={z.fee}
                    title={tBi(lang, 'رسوم التوصيل', 'Fee')}
                    onChange={(e) => {
                      const next = [...store.deliveryZones];
                      next[idx] = { ...z, fee: Number(e.target.value) };
                      patch({ deliveryZones: next });
                    }}
                  />
                  <input
                    type="number"
                    min={0}
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={z.freeAbove ?? ''}
                    placeholder={tBi(lang, 'مجاني فوق', 'Free >')}
                    onChange={(e) => {
                      const next = [...store.deliveryZones];
                      next[idx] = {
                        ...z,
                        freeAbove: e.target.value ? Number(e.target.value) : undefined,
                      };
                      patch({ deliveryZones: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() =>
                      patch({
                        deliveryZones: store.deliveryZones.filter((x) => x.id !== z.id),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Coupons */}
            <div className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{tBi(lang, 'أكواد الخصم (Coupons)', 'Discount Promo Codes')}</strong>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() =>
                    patch({
                      coupons: [
                        ...store.coupons,
                        {
                          id: `c_${Date.now().toString(36)}`,
                          code: 'SAVE10',
                          type: 'percent',
                          value: 10,
                          active: true,
                        },
                      ],
                    })
                  }
                >
                  <Plus size={14} />
                  {tBi(lang, 'إضافة كود', 'Add Code')}
                </button>
              </div>
              {store.coupons.map((c, idx) => (
                <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 85px auto', gap: '0.45rem', alignItems: 'center' }}>
                  <input
                    dir="ltr"
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={c.code}
                    onChange={(e) => {
                      const next = [...store.coupons];
                      next[idx] = { ...c, code: e.target.value.toUpperCase() };
                      patch({ coupons: next });
                    }}
                  />
                  <select
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={c.type}
                    onChange={(e) => {
                      const next = [...store.coupons];
                      next[idx] = { ...c, type: e.target.value as 'percent' | 'fixed' };
                      patch({ coupons: next });
                    }}
                  >
                    <option value="percent">% {tBi(lang, 'نسبة', 'Percent')}</option>
                    <option value="fixed">{tBi(lang, 'مبلغ ثابت', 'Fixed')}</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    style={{ padding: '0.45rem 0.6rem', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface)' }}
                    value={c.value}
                    onChange={(e) => {
                      const next = [...store.coupons];
                      next[idx] = { ...c, value: Number(e.target.value) };
                      patch({ coupons: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() =>
                      patch({ coupons: store.coupons.filter((x) => x.id !== c.id) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Storefront Payments */}
            <div className="panel-muted form-grid">
              <strong>{tBi(lang, 'طرق الدفع المتاحة لزبائن المتجر', 'Customer Checkout Payment Options')}</strong>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={store.payments.codEnabled}
                    onChange={(e) =>
                      patch({ payments: { ...store.payments, codEnabled: e.target.checked } })
                    }
                  />
                  {tBi(lang, 'الدفع عند الاستلام (COD)', 'Cash on Delivery')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={store.payments.bankTransferEnabled}
                    onChange={(e) =>
                      patch({
                        payments: { ...store.payments, bankTransferEnabled: e.target.checked },
                      })
                    }
                  />
                  {tBi(lang, 'تحويل بنكي / CliQ / InstaPay', 'Bank Transfer / Wallet')}
                </label>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="pay-paypal">{tBi(lang, 'رابط PayPal.me (اختياري)', 'PayPal.me Link (Optional)')}</label>
                  <input
                    id="pay-paypal"
                    dir="ltr"
                    placeholder="https://paypal.me/storename"
                    value={store.payments.paypalMeUrl}
                    onChange={(e) =>
                      patch({ payments: { ...store.payments, paypalMeUrl: e.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="pay-crypto">{tBi(lang, 'ملاحظة الدفع بالعملات الرقمية (اختياري)', 'Crypto Wallet Note (Optional)')}</label>
                  <input
                    id="pay-crypto"
                    value={store.payments.cryptoWalletText}
                    placeholder="USDT TRC20 / TON"
                    onChange={(e) =>
                      patch({ payments: { ...store.payments, cryptoWalletText: e.target.value } })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab 4: Export & Free Hosting */}
        <div role="tabpanel" aria-labelledby="tab-export" hidden={activeTab !== 'export'}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="st-live-url">
                {tBi(lang, 'رابط المتجر بعد النشر (يُستخدم لإنشاء بطاقات الـ QR)', 'Published Store URL (used for QR Print Studio)')}
              </label>
              <input
                id="st-live-url"
                dir="ltr"
                type="url"
                value={store.storeUrl}
                onChange={(e) => patch({ storeUrl: e.target.value })}
              />
            </div>

            {!isPro && usesProFeatures && (
              <div
                className="panel-muted"
                style={{
                  borderColor: 'color-mix(in srgb, var(--gold) 50%, transparent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: '0.86rem' }}>
                  <strong style={{ color: 'var(--gold)', display: 'block' }}>
                    {tBi(lang, 'ملاحظة التصدير على الخطة المجانية', 'Free Tier Export Notice')}
                  </strong>
                  <span>
                    {tBi(
                      lang,
                      `التصدير المجاني يستخدم ثيم مجاني (Obsidian) وبحد أقصى ${FREE_LIMITS.maxProductsPerStore} منتجات. قم بالترقية لـ Pro لتصدير الثيم المختار + منتجات غير محدودة + إزالة التوقيع.`,
                      `Free export uses a free theme and up to ${FREE_LIMITS.maxProductsPerStore} products. Upgrade to Pro to export all 6 themes, unlimited items & white-label.`
                    )}
                  </span>
                </div>
                <button type="button" className="btn btn-sm btn-gold" onClick={onOpenUpgrade}>
                  <Crown size={14} />
                  {tBi(lang, 'افتح Pro الآن', 'Unlock Pro')}
                </button>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => downloadStandaloneHtml(store, { isPro, poweredByUrl })}
              >
                <Download size={16} />
                {tBi(lang, 'تحميل ملف المتجر الواحد (index.html)', 'Download Single-File (index.html)')}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void downloadDeployZipBundle(store, { isPro, poweredByUrl })}
              >
                <FolderArchive size={16} />
                {tBi(lang, 'تحميل حزمة النشر الكاملة (.zip)', 'Download GitHub Pages Bundle (.zip)')}
              </button>

              <button type="button" className="btn btn-ghost" onClick={onJumpToQr}>
                <QrCode size={16} />
                {tBi(lang, 'صمّم بطاقة QR للطباعة لهذا المتجر', 'Create Print QR Cards for Store')}
              </button>
            </div>

            <div className="panel-muted" style={{ display: 'grid', gap: '0.5rem', fontSize: '0.85rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>
                {tBi(lang, 'كيف ترفع متجرك أونلاين مجاناً في 60 ثانية؟ ($0/شهر للأبد)', 'How to host your exported store FREE in 60 seconds ($0/mo forever)')}
              </strong>
              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'start' }}>
                <Check size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>GitHub Pages:</strong>{' '}
                  {tBi(
                    lang,
                    'أنشئ مستودعاً (Repository) على GitHub ← ارفع ملف index.html ← من Settings > Pages اختر Branch: main واضغط Save.',
                    'Create a GitHub repo -> Upload index.html -> Settings > Pages > Deploy from main branch.'
                  )}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'start' }}>
                <Check size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Netlify Drop:</strong>{' '}
                  {tBi(
                    lang,
                    'فك ضغط ملف الـ ZIP واسحب المجلد مباشرة إلى app.netlify.com/drop ليصبح رابط متجرك جاهزاً في 15 ثانية!',
                    'Unzip the bundle and drag the folder onto app.netlify.com/drop for an instant HTTPS link in 15s.'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Live Phone / Desktop Simulator */}
      <aside className="preview-sticky">
        <div className="panel" style={{ padding: '0.9rem', display: 'grid', gap: '0.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.9rem' }}>
              {tBi(lang, 'معاينة حية تفاعلية للمتجر', 'Live Interactive Simulator')}
            </strong>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${previewMode === 'mobile' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPreviewMode('mobile')}
                aria-label="Mobile view"
              >
                <Smartphone size={14} />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${previewMode === 'desktop' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPreviewMode('desktop')}
                aria-label="Desktop view"
              >
                <Monitor size={14} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={openStandaloneTabPreview}
                title={tBi(lang, 'فتح في تبويب مستقل', 'Open in new tab')}
              >
                <ExternalLink size={14} />
              </button>
            </div>
          </div>

          <div className={`phone-frame ${previewMode === 'desktop' ? 'desktop-mode' : ''}`}>
            <iframe
              title={tBi(lang, 'معاينة المتجر الحية', 'Live Storefront Preview')}
              className="preview-iframe"
              sandbox="allow-scripts allow-forms allow-modals allow-popups"
              srcDoc={livePreviewHtml}
            />
          </div>
        </div>
      </aside>

      <ProductEditorModal
        open={productModalOpen}
        lang={lang}
        product={editingProduct}
        categories={store.categories}
        onClose={() => setProductModalOpen(false)}
        onSave={handleSaveProduct}
      />
    </div>
  );
}
