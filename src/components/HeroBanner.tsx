import { useState } from 'react';
import { CheckCircle2, Coffee, Crown, Laptop, Sparkles } from 'lucide-react';
import { tBi } from '../lib/i18n';
import type { LicenseTier, UiLang } from '../types/store';

interface HeroBannerProps {
  lang: UiLang;
  tier: LicenseTier;
  onLoadPreset: (preset: 'coffee' | 'oud' | 'digital') => void;
  onOpenUpgrade: () => void;
}

export function HeroBanner({
  lang,
  tier,
  onLoadPreset,
  onOpenUpgrade,
}: HeroBannerProps) {
  const [monthlyFee, setMonthlyFee] = useState(49);
  const annualSaved = monthlyFee * 12;

  return (
    <section className="hero-banner no-print">
      <div style={{ display: 'grid', gap: '0.9rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge">
            <Sparkles size={13} aria-hidden="true" />
            {tBi(lang, 'يعمل 100% داخل متصفحك بدون سيرفر', '100% Browser-Native • Zero Servers')}
          </span>
          <span className="badge badge-pro">
            {tBi(lang, 'استضافة مجانية للأبد على GitHub Pages', 'Host Free Forever on GitHub Pages')}
          </span>
        </div>

        <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 3vw, 2.2rem)', lineHeight: 1.25 }}>
          {tBi(
            lang,
            'اصنع متجرك الإلكتروني أو منيو مطعمك الاحترافي — وامتلك الكود للأبد بدون اشتراك شهري',
            'Build & Own Your Bilingual WhatsApp Store & QR Menu — Zero Monthly Fees Forever'
          )}
        </h1>

        <p style={{ margin: 0, color: 'var(--muted)', maxWidth: '64ch' }}>
          {tBi(
            lang,
            'أنشئ متجراً ثنائي اللغة مع سلة مشتريات وكوبونات وحساب توصيل وطلب فوري عبر واتساب، وصمّم بطاقات QR للطباعة وفواتير ضريبية بالتفقيط العربي — في دقائق وبضغطة زر.',
            'Launch a fast bilingual storefront with cart, variants, coupons, delivery zones, and WhatsApp checkout — plus 300-DPI printable QR table tents and VAT/ZATCA invoices with Arabic Tafqeet.'
          )}
        </p>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)' }}>
            {tBi(lang, 'جرّب قالب جاهز فوراً:', 'Load instant demo:')}
          </span>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => onLoadPreset('coffee')}>
            <Coffee size={14} aria-hidden="true" />
            {tBi(lang, 'مقهى ومحمصة', 'Roastery & Cafe')}
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => onLoadPreset('oud')}>
            <Sparkles size={14} aria-hidden="true" />
            {tBi(lang, 'عطور وبوتيك', 'Oud & Luxury')}
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => onLoadPreset('digital')}>
            <Laptop size={14} aria-hidden="true" />
            {tBi(lang, 'منتجات رقمية', 'Digital Store')}
          </button>
          {tier === 'FREE' && (
            <button type="button" className="btn btn-sm btn-gold" onClick={onOpenUpgrade}>
              <Crown size={14} aria-hidden="true" />
              {tBi(lang, 'فتح كافة المميزات مدى الحياة', 'Unlock Lifetime Pro')}
            </button>
          )}
        </div>
      </div>

      <div className="panel-muted" style={{ display: 'grid', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontSize: '0.95rem' }}>
            {tBi(lang, 'حاسبة التوفير السنوي مقارنة بالمنصات', 'Annual Subscription Savings')}
          </strong>
          <span className="badge mono" dir="ltr">
            ${annualSaved}/yr
          </span>
        </div>

        <label className="field" style={{ gap: '0.35rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
            {tBi(
              lang,
              `اشتراك المنصة الشهري المعتاد: $${monthlyFee} / شهر`,
              `Typical SaaS monthly fee: $${monthlyFee}/mo`
            )}
          </span>
          <input
            type="range"
            min={15}
            max={150}
            step={5}
            value={monthlyFee}
            onChange={(e) => setMonthlyFee(Number(e.target.value))}
          />
        </label>

        <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={15} color="var(--accent)" aria-hidden="true" />
            <span>{tBi(lang, 'ملف HTML مستقل تماماً لا يتوقف أبداً', 'Single standalone HTML file — you own it forever')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={15} color="var(--accent)" aria-hidden="true" />
            <span>{tBi(lang, 'عمولة مبيعات 0% — الطلبات تصلك مباشرة', '0% sales commission — direct WhatsApp & wallet payouts')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={15} color="var(--accent)" aria-hidden="true" />
            <span>{tBi(lang, 'مناسب لبيع المتاجر للعملاء كمشروع وكالة ربحي', 'Built-in Agency mode to sell stores to local businesses')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
