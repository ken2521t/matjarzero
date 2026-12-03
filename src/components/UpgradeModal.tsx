import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Coins,
  Copy,
  CreditCard,
  Crown,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { isPlaceholderValue, MONETIZATION } from '../config/monetization';
import { activateLicenseToken, clearSavedLicense } from '../lib/cryptoLicense';
import { useDialogLightDismiss } from '../lib/dialogUtils';
import { tBi } from '../lib/i18n';
import type { LicenseRecord, UiLang } from '../types/store';

type PayTab = 'paypal' | 'crypto' | 'whatsapp';
type PlanChoice = 'PRO' | 'AGENCY';

interface UpgradeModalProps {
  open: boolean;
  lang: UiLang;
  license: LicenseRecord | null;
  onClose: () => void;
  onLicenseChanged: (record: LicenseRecord | null) => void;
}

export function UpgradeModal({
  open,
  lang,
  license,
  onClose,
  onLicenseChanged,
}: UpgradeModalProps) {
  const dlgRef = useRef<HTMLDialogElement>(null);
  useDialogLightDismiss(dlgRef, onClose);

  const [plan, setPlan] = useState<PlanChoice>('PRO');
  const [payTab, setPayTab] = useState<PayTab>('paypal');
  const [cryptoNet, setCryptoNet] = useState<'usdtTrc20' | 'usdtBep20' | 'ton' | 'btc'>('usdtTrc20');
  const [cryptoQrUrl, setCryptoQrUrl] = useState('');
  const [copiedAddr, setCopiedAddr] = useState(false);

  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');
  const [keySuccess, setKeySuccess] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const dlg = dlgRef.current;
    if (!dlg) return;
    if (open) {
      setKeyError('');
      setKeySuccess('');
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  const activeWalletAddr = MONETIZATION.cryptoWallets[cryptoNet] || '';
  const priceUsd = plan === 'PRO' ? MONETIZATION.proPriceUsd : MONETIZATION.agencyPriceUsd;

  useEffect(() => {
    if (!open || payTab !== 'crypto' || !activeWalletAddr) {
      setCryptoQrUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(activeWalletAddr, { width: 150, margin: 1 })
      .then((url) => {
        if (!cancelled) setCryptoQrUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, payTab, activeWalletAddr]);

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    setKeyError('');
    setKeySuccess('');
    setVerifying(true);
    const res = await activateLicenseToken(keyInput);
    setVerifying(false);
    if (!res.ok) {
      setKeyError(
        tBi(
          lang,
          'مفتاح الترخيص غير صالح أو التوقيع الرقمي لا يطابق المفتاح الرسمي.',
          'Invalid license key or cryptographic signature verification failed.'
        )
      );
      return;
    }
    onLicenseChanged(res.record);
    setKeyInput('');
    setKeySuccess(
      tBi(
        lang,
        `تم تفعيل باقة ${res.record.payload.plan} بنجاح باسم ${res.record.payload.holder}!`,
        `Successfully activated ${res.record.payload.plan} license for ${res.record.payload.holder}!`
      )
    );
  }

  const waPurchaseUrl = `https://wa.me/${encodeURIComponent(
    MONETIZATION.salesWhatsapp.replace(/[^\d]/g, '')
  )}?text=${encodeURIComponent(
    `مرحباً، أرغب بشراء مفتاح ترخيص MatjarZero (${plan} - $${priceUsd}) — ما هي بيانات التحويل/الدفع؟`
  )}`;

  const paypalHref =
    plan === 'PRO' ? MONETIZATION.paypalProUrl : MONETIZATION.paypalAgencyUrl;
  const storeHref =
    plan === 'PRO'
      ? MONETIZATION.digitalStoreProUrl
      : MONETIZATION.digitalStoreAgencyUrl;

  return (
    <dialog ref={dlgRef} closedby="any" aria-labelledby="upg-title">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          background: 'var(--surface)',
          zIndex: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Crown size={20} color="var(--gold)" />
          <h1 id="upg-title" style={{ margin: 0, fontSize: '1.12rem' }}>
            {tBi(lang, 'الترقية مدى الحياة (دفعة واحدة بدون اشتراك)', 'Lifetime Upgrade (One-Time Payment)')}
          </h1>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onClose}
          aria-label={tBi(lang, 'إغلاق', 'Close')}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: '1.25rem', display: 'grid', gap: '1.1rem' }}>
        {license && (
          <div className="panel-muted" style={{ borderColor: 'var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <strong style={{ color: 'var(--accent)', display: 'block' }}>
                <ShieldCheck size={16} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
                {tBi(
                  lang,
                  `الترخيص مفعّل: ${license.payload.plan} (${license.payload.holder})`,
                  `Active License: ${license.payload.plan} (${license.payload.holder})`
                )}
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                {tBi(lang, 'جميع المزايا الاحترافية مفتوحة على هذا الجهاز.', 'All Pro features unlocked in this browser.')}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => {
                clearSavedLicense();
                onLicenseChanged(null);
              }}
            >
              {tBi(lang, 'إزالة المفتاح', 'Deactivate')}
            </button>
          </div>
        )}

        {/* Plan Comparison Cards */}
        <div className="form-grid-2">
          <button
            type="button"
            onClick={() => setPlan('PRO')}
            style={{
              textAlign: 'start',
              padding: '1rem',
              borderRadius: '14px',
              cursor: 'pointer',
              background: 'var(--surface-alt)',
              border: plan === 'PRO' ? '2px solid var(--accent)' : '1px solid var(--border)',
              display: 'grid',
              gap: '0.45rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{tBi(lang, 'باقة التاجر Pro', 'Merchant PRO')}</strong>
              <span className="badge">${MONETIZATION.proPriceUsd}</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', textDecoration: 'line-through' }}>
              ${MONETIZATION.proComparePriceUsd}
            </span>
            <ul style={{ margin: 0, paddingInlineStart: '1.1rem', fontSize: '0.8rem', color: 'var(--muted)', display: 'grid', gap: '0.2rem' }}>
              <li>{tBi(lang, 'فتح جميع الثيمات الـ 6 الفاخرة', 'All 6 luxury storefront themes')}</li>
              <li>{tBi(lang, 'منتجات ومتاجر غير محدودة + CSV', 'Unlimited products, stores & CSV')}</li>
              <li>{tBi(lang, 'إزالة التوقيع + ملف CNAME للدومين', 'White-label + custom CNAME')}</li>
              <li>{tBi(lang, 'بطاقات QR للطباعة بدون علامة مائية', 'Watermark-free 300-DPI QR cards')}</li>
            </ul>
          </button>

          <button
            type="button"
            onClick={() => setPlan('AGENCY')}
            style={{
              textAlign: 'start',
              padding: '1rem',
              borderRadius: '14px',
              cursor: 'pointer',
              background: 'var(--surface-alt)',
              border: plan === 'AGENCY' ? '2px solid var(--gold)' : '1px solid var(--border)',
              display: 'grid',
              gap: '0.45rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{tBi(lang, 'باقة الوكالات (بيع للعملاء)', 'Agency Commercial')}</strong>
              <span className="badge badge-pro">${MONETIZATION.agencyPriceUsd}</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', textDecoration: 'line-through' }}>
              ${MONETIZATION.agencyComparePriceUsd}
            </span>
            <ul style={{ margin: 0, paddingInlineStart: '1.1rem', fontSize: '0.8rem', color: 'var(--muted)', display: 'grid', gap: '0.2rem' }}>
              <li>{tBi(lang, 'كل مميزات Pro مدى الحياة', 'Everything in Pro Lifetime')}</li>
              <li>{tBi(lang, 'رخصة تجارية لبيع المتاجر للعملاء', 'Commercial rights to sell client sites')}</li>
              <li>{tBi(lang, 'مساحات عمل غير محدودة للعملاء', 'Unlimited client workspaces')}</li>
              <li>{tBi(lang, 'أولوية الدعم والتحديثات المستقبلية', 'Priority updates & agency templates')}</li>
            </ul>
          </button>
        </div>

        {/* Multi-Method Checkout Tabs */}
        <div>
          <div className="tablist" role="tablist" aria-label={tBi(lang, 'طرق الدفع', 'Payment Methods')}>
            <button
              type="button"
              role="tab"
              className="tab-btn"
              aria-selected={payTab === 'paypal'}
              onClick={() => setPayTab('paypal')}
            >
              <CreditCard size={15} />
              <span>{tBi(lang, 'PayPal / بطاقة (Payhip)', 'PayPal / Card')}</span>
            </button>
            <button
              type="button"
              role="tab"
              className="tab-btn"
              aria-selected={payTab === 'crypto'}
              onClick={() => setPayTab('crypto')}
            >
              <Coins size={15} />
              <span>{tBi(lang, 'عملات رقمية (USDT / TON)', 'Crypto (USDT / TON)')}</span>
            </button>
            <button
              type="button"
              role="tab"
              className="tab-btn"
              aria-selected={payTab === 'whatsapp'}
              onClick={() => setPayTab('whatsapp')}
            >
              <MessageCircle size={15} />
              <span>{tBi(lang, 'واتساب / تحويل محلي', 'WhatsApp / Local Transfer')}</span>
            </button>
          </div>

          {payTab === 'paypal' && (
            <div className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>
                {tBi(
                  lang,
                  `ادفع $${priceUsd} لمرة واحدة عبر PayPal أو البطاقة البنكية، ثم استلم مفتاح التفعيل الفوري.`,
                  `Pay $${priceUsd} once via PayPal or card, then paste your signed license key below.`
                )}
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <a
                  href={paypalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <CreditCard size={15} />
                  {tBi(lang, `الدفع عبر PayPal ($${priceUsd})`, `Pay with PayPal ($${priceUsd})`)}
                </a>
                {!isPlaceholderValue(storeHref) && (
                  <a
                    href={storeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    {tBi(lang, 'الدفع بالبطاقة (Payhip / Gumroad)', 'Pay by Card (Payhip / Gumroad)')}
                  </a>
                )}
              </div>
              {isPlaceholderValue(MONETIZATION.paypalProUrl) && (
                <span style={{ fontSize: '0.76rem', color: 'var(--gold)' }}>
                  {tBi(
                    lang,
                    'تنبيه لمالك الموقع: حدّث روابط PayPal والمحافظ في src/config/monetization.ts قبل النشر.',
                    'Owner setup note: set your real PayPal/Payhip URLs in src/config/monetization.ts.'
                  )}
                </span>
              )}
            </div>
          )}

          {payTab === 'crypto' && (
            <div className="panel-muted" style={{ display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {(['usdtTrc20', 'usdtBep20', 'ton', 'btc'] as const)
                  .filter((k) => Boolean(MONETIZATION.cryptoWallets[k]))
                  .map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`btn btn-sm ${cryptoNet === k ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setCryptoNet(k)}
                    >
                      {k === 'usdtTrc20'
                        ? 'USDT (TRC20)'
                        : k === 'usdtBep20'
                          ? 'USDT (BEP20)'
                          : k.toUpperCase()}
                    </button>
                  ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {cryptoQrUrl && (
                  <img
                    src={cryptoQrUrl}
                    alt="Wallet QR"
                    style={{ width: 112, height: 112, borderRadius: 10, background: '#fff', padding: 4 }}
                  />
                )}
                <div style={{ flex: 1, minWidth: 220, display: 'grid', gap: '0.45rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    {tBi(lang, `أرسل ما يعادل $${priceUsd} إلى العنوان:`, `Send $${priceUsd} equivalent to:`)}
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <code className="mono" style={{ fontSize: '0.78rem', wordBreak: 'break-all', background: 'var(--surface)', padding: '0.45rem 0.6rem', borderRadius: 8, flex: 1 }}>
                      {activeWalletAddr}
                    </code>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        void navigator.clipboard?.writeText(activeWalletAddr);
                        setCopiedAddr(true);
                        setTimeout(() => setCopiedAddr(false), 1500);
                      }}
                    >
                      {copiedAddr ? <Check size={14} color="var(--accent)" /> : <Copy size={14} />}
                    </button>
                  </div>
                  <a
                    href={waPurchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-primary"
                    style={{ width: 'fit-content' }}
                  >
                    <MessageCircle size={14} />
                    {tBi(lang, 'أرسل رقم التحويل TXID على واتساب لاستلام المفتاح', 'Send TXID on WhatsApp to Get Key')}
                  </a>
                </div>
              </div>
            </div>
          )}

          {payTab === 'whatsapp' && (
            <div className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>
                {tBi(lang, MONETIZATION.localTransferHintAr, MONETIZATION.localTransferHintEn)}
              </p>
              <a
                href={waPurchaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: 'fit-content' }}
              >
                <MessageCircle size={15} />
                {tBi(lang, `طلب المفتاح عبر واتساب ($${priceUsd})`, `Order Key via WhatsApp ($${priceUsd})`)}
              </a>
            </div>
          )}
        </div>

        {/* License Key Activation Form */}
        <form onSubmit={handleActivate} className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
          <div className="field">
            <label htmlFor="license-key-input">
              <KeyRound size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
              {tBi(lang, 'هل لديك مفتاح تفعيل؟ الصقه هنا (التحقق يتم محلياً بتوقيع ECDSA)', 'Have a License Key? Activate Locally (ECDSA Verified)')}
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                id="license-key-input"
                dir="ltr"
                required
                pattern="MZ1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+"
                placeholder="MZ1.eyJ..."
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                data-error="license-key-err"
                style={{ flex: 1, minWidth: 220 }}
              />
              <button type="submit" className="btn btn-primary" disabled={verifying}>
                {verifying ? tBi(lang, 'جارٍ التحقق...', 'Verifying...') : tBi(lang, 'تفعيل الآن', 'Activate')}
              </button>
            </div>
            <span id="license-key-err" className="error-msg">
              {tBi(lang, 'صيغة المفتاح يجب أن تبدأ بـ MZ1.', 'License key must match format MZ1.<payload>.<signature>.')}
            </span>
          </div>
          {keyError && <span style={{ color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 700 }}>{keyError}</span>}
          {keySuccess && <span style={{ color: 'var(--accent)', fontSize: '0.82rem', fontWeight: 700 }}>{keySuccess}</span>}
        </form>
      </div>
    </dialog>
  );
}
