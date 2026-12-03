import { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Download,
  FolderPlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { FREE_LIMITS } from '../../lib/cryptoLicense';
import { tBi } from '../../lib/i18n';
import { createStoreFromPreset } from '../../lib/storage';
import { triggerBlobDownload } from '../../lib/zipExport';
import type { StoreProject, UiLang } from '../../types/store';

interface AgencyHubProps {
  lang: UiLang;
  stores: StoreProject[];
  activeStoreId: string;
  isPro: boolean;
  onSelectStore: (id: string) => void;
  onCreateStore: (store: StoreProject) => void;
  onDeleteStore: (id: string) => void;
  onOpenUpgrade: () => void;
}

export function AgencyHub({
  lang,
  stores,
  activeStoreId,
  isPro,
  onSelectStore,
  onCreateStore,
  onDeleteStore,
  onOpenUpgrade,
}: AgencyHubProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [clientsPerMonth, setClientsPerMonth] = useState(5);
  const [pricePerClient, setPricePerClient] = useState(75);

  const canCreateMore = isPro || stores.length < FREE_LIMITS.maxStores;

  function handlePreset(preset: 'coffee' | 'oud' | 'digital' | 'blank') {
    if (!canCreateMore) {
      onOpenUpgrade();
      return;
    }
    onCreateStore(createStoreFromPreset(preset));
  }

  function exportStoreBackup(store: StoreProject) {
    const json = JSON.stringify(store, null, 2);
    triggerBlobDownload(
      new Blob([json], { type: 'application/json;charset=utf-8' }),
      `${store.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'store'}.matjar.json`
    );
  }

  async function importStoreBackup(e: React.ChangeEvent<HTMLInputElement>) {
    if (!canCreateMore) {
      onOpenUpgrade();
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as StoreProject;
      if (!parsed || !Array.isArray(parsed.products)) return;
      onCreateStore({
        ...parsed,
        id: `store_${Date.now().toString(36)}`,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      // ignore invalid json
    }
  }

  function copyPitch(id: string, text: string) {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  const pitches = [
    {
      id: 'cafe',
      titleAr: 'رسالة بيع جاهزة للمطاعم والمقاهي (منيو QR + واتساب)',
      titleEn: 'Pitch Script for Cafes & Restaurants (QR Menu)',
      textAr:
        'السلام عليكم، لاحظت أن طلباتكم حالياً تتم عبر صور أو منيو PDF متعب بالتصفح للزبون. أستطيع تجهيز منيو إلكتروني تفاعلي باسم مطعمكم مع سلة طلبات ترسل الطلب منسقاً للواتساب مباشرة + بطاقات QR جاهزة للطباعة على الطاولات — بتكلفة لمرة واحدة وبدون أي اشتراك شهري إطلاقاً! تحب أرسل لك معاينة مجانية باسم مطعمكم؟',
      textEn:
        'Hi! I noticed your menu relies on static images/PDFs. I can build a fast, branded interactive QR Menu + direct WhatsApp ordering storefront with print-ready table tent cards for a one-time setup fee and $0 monthly fees forever. Want a free live preview with your branding?',
    },
    {
      id: 'insta',
      titleAr: 'رسالة بيع جاهزة لمتاجر إنستغرام وتيك توك (عطور/ملابس/أسر منتجة)',
      titleEn: 'Pitch Script for Instagram & TikTok Sellers',
      textAr:
        'مرحباً! بدلاً من ضياع الزبائن في الخاص والرد اليدوي على الأسعار والمقاسات، أجهز لكم متجر إلكتروني أنيق مربوط بالواتساب خلال 24 ساعة فيه كل منتجاتكم وخياراتها وكوبونات الخصم وحاسبة التوصيل — بدون عمولة على المبيعات وبدون اشتراك شهري. أجهز لكم نموذج تجريبي تشوفوه؟',
      textEn:
        'Hey! Instead of answering price/size DMs manually, I can launch a clean mobile storefront for your brand in 24h with product options, promo codes, delivery fees, and formatted WhatsApp checkout — 0% sales commission & $0/month hosting. Can I send you a live mockup?',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.25rem', paddingBottom: '3rem' }}>
      {/* Multi-Store Client Manager */}
      <section className="panel form-grid">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              {tBi(lang, 'إدارة المتاجر ومشاريع العملاء (Agency Hub)', 'Client Storefront & Agency Manager')}
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {isPro
                ? tBi(lang, `مفعّل لديك: مشاريع عملاء غير محدودة (${stores.length} متاجر)`, `Unlimited client workspaces unlocked (${stores.length} stores)`)
                : tBi(lang, `الخطة المجانية تدعم حتى ${FREE_LIMITS.maxStores} متاجر — الترقية لـ Pro تفتح متاجر غير محدودة`, `Free plan allows up to ${FREE_LIMITS.maxStores} stores — upgrade for unlimited`)}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <label className="btn btn-sm btn-ghost" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>{tBi(lang, 'استيراد نسخة (.json)', 'Import (.json)')}</span>
              <input type="file" accept=".json,application/json" hidden onChange={importStoreBackup} />
            </label>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => handlePreset('blank')}>
              {canCreateMore ? <Plus size={14} /> : <Crown size={14} />}
              <span>{tBi(lang, 'مشروع متجر جديد', 'New Client Store')}</span>
            </button>
          </div>
        </div>

        {/* Preset Starters */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 700 }}>
            {tBi(lang, 'إنشاء سريع من قالب:', 'Quick start from template:')}
          </span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => handlePreset('coffee')}>
            <FolderPlus size={14} />
            {tBi(lang, 'مقهى ومحمصة', 'Cafe & Roastery')}
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => handlePreset('oud')}>
            <FolderPlus size={14} />
            {tBi(lang, 'عطور وبوتيك', 'Oud & Luxury')}
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => handlePreset('digital')}>
            <FolderPlus size={14} />
            {tBi(lang, 'منتجات رقمية', 'Digital Vault')}
          </button>
        </div>

        {/* Stores Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.8rem' }}>
          {stores.map((s) => {
            const active = s.id === activeStoreId;
            return (
              <div
                key={s.id}
                className="panel-muted"
                style={{
                  borderColor: active ? 'var(--accent)' : undefined,
                  display: 'grid',
                  gap: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.96rem' }}>
                      {tBi(lang, s.nameAr, s.nameEn)}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {s.products.length} {tBi(lang, 'منتجات', 'products')} • {s.currency} • {s.themeId}
                    </span>
                  </div>
                  {active && <span className="badge">{tBi(lang, 'نشط', 'Active')}</span>}
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => onSelectStore(s.id)}
                  >
                    {active ? tBi(lang, 'فتح بالمحرر', 'Open in Editor') : tBi(lang, 'اختيار وتعديل', 'Select & Edit')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => exportStoreBackup(s)}
                    title={tBi(lang, 'تصدير نسخة احتياطية JSON', 'Backup JSON')}
                  >
                    <Download size={14} />
                  </button>
                  {stores.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => onDeleteStore(s.id)}
                      aria-label={tBi(lang, 'حذف المتجر', 'Delete store')}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Revenue Calculator & Client Pitch Kit */}
      <section className="builder-split" style={{ paddingBottom: 0 }}>
        <div className="panel form-grid">
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
            {tBi(lang, 'حاسبة أرباحك عند بيع المتاجر للتجار ($0 رأس مال)', 'Agency Income Calculator ($0 Overhead)')}
          </h3>
          <div className="form-grid-2">
            <label className="field">
              <span>{tBi(lang, `عدد المتاجر المباعة شهرياً: ${clientsPerMonth}`, `Stores sold / month: ${clientsPerMonth}`)}</span>
              <input
                type="range"
                min={1}
                max={30}
                value={clientsPerMonth}
                onChange={(e) => setClientsPerMonth(Number(e.target.value))}
              />
            </label>
            <label className="field">
              <span>{tBi(lang, `متوسط سعر المتجر للعميل: $${pricePerClient}`, `Avg price / store: $${pricePerClient}`)}</span>
              <input
                type="range"
                min={25}
                max={250}
                step={5}
                value={pricePerClient}
                onChange={(e) => setPricePerClient(Number(e.target.value))}
              />
            </label>
          </div>
          <div className="panel-muted" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block' }}>
                {tBi(lang, 'الدخل الشهري المتوقع (بدون مصاريف استضافة)', 'Projected Monthly Revenue ($0 Hosting)')}
              </span>
              <strong className="mono" dir="ltr" style={{ fontSize: '1.5rem', color: 'var(--accent)', display: 'inline-block' }}>
                ${clientsPerMonth * pricePerClient}/mo (${clientsPerMonth * pricePerClient * 12}/yr)
              </strong>
            </div>
            {!isPro && (
              <button type="button" className="btn btn-gold" onClick={onOpenUpgrade}>
                <Crown size={15} />
                {tBi(lang, 'احصل على رخصة الوكالات', 'Get Agency License')}
              </button>
            )}
          </div>
        </div>

        <div className="panel form-grid">
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
            {tBi(lang, 'نصوص تسويقية جاهزة لجلب العملاء فوراً', 'Ready-to-Send Client Pitch Scripts')}
          </h3>
          {pitches.map((p) => {
            const txt = tBi(lang, p.textAr, p.textEn);
            const copied = copiedId === p.id;
            return (
              <div key={p.id} className="panel-muted" style={{ display: 'grid', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.85rem' }}>{tBi(lang, p.titleAr, p.titleEn)}</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => copyPitch(p.id, txt)}
                  >
                    {copied ? <Check size={14} color="var(--accent)" /> : <Copy size={14} />}
                    <span>{copied ? tBi(lang, 'تم النسخ', 'Copied') : tBi(lang, 'نسخ', 'Copy')}</span>
                  </button>
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--muted)' }}>{txt}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
