import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Crown, Download, FileImage, Printer, Wifi } from 'lucide-react';
import { tBi } from '../../lib/i18n';
import { STORE_THEMES } from '../../lib/themes';
import { triggerBlobDownload } from '../../lib/zipExport';
import type { StoreProject, UiLang } from '../../types/store';

type CardLayout = 'tent' | 'packaging' | 'decal' | 'wifi';

interface QRPrintStudioProps {
  lang: UiLang;
  store: StoreProject;
  isPro: boolean;
  onOpenUpgrade: () => void;
}

export function QRPrintStudio({
  lang,
  store,
  isPro,
  onOpenUpgrade,
}: QRPrintStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<CardLayout>('tent');
  const [targetUrl, setTargetUrl] = useState(
    store.storeUrl || 'https://example.github.io/my-store'
  );
  const [headlineAr, setHeadlineAr] = useState('امسح الكود وتصفح المنيو والطلب فوراً');
  const [headlineEn, setHeadlineEn] = useState('Scan to Browse Menu & Order Instantly');
  const [wifiSsid, setWifiSsid] = useState('Guest_WiFi');
  const [wifiPass, setWifiPass] = useState('welcome2026');
  const [promoCode, setPromoCode] = useState(store.coupons[0]?.code || 'WELCOME10');

  const theme = STORE_THEMES[store.themeId] ?? STORE_THEMES.obsidian;
  const [cardBg, setCardBg] = useState(theme.bg);
  const [cardAccent, setCardAccent] = useState(theme.accent);
  const [cardText, setCardText] = useState(theme.text);

  useEffect(() => {
    setTargetUrl(store.storeUrl || 'https://example.github.io/my-store');
  }, [store.storeUrl]);

  useEffect(() => {
    setCardBg(theme.bg);
    setCardAccent(theme.accent);
    setCardText(theme.text);
  }, [theme]);

  const qrContent =
    layout === 'wifi'
      ? `WIFI:T:WPA;S:${wifiSsid.replace(/;/g, '\\;')};P:${wifiPass.replace(/;/g, '\\;')};;`
      : targetUrl.trim() || 'https://example.com';

  useEffect(() => {
    let cancelled = false;
    async function drawCard() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const isSquare = layout === 'packaging';
      const W = 1200;
      const H = isSquare ? 1200 : 1680;
      canvas.width = W;
      canvas.height = H;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = cardBg;
      ctx.fillRect(0, 0, W, H);

      // Subtle decorative border frame
      ctx.strokeStyle = cardAccent;
      ctx.lineWidth = 10;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // Top accent glow strip
      ctx.fillStyle = cardAccent;
      ctx.fillRect(42, 42, W - 84, 22);

      // Brand header
      ctx.textAlign = 'center';
      ctx.fillStyle = cardAccent;
      ctx.font = '800 54px Cairo, Plus Jakarta Sans, sans-serif';
      const brandLabel = layout === 'wifi'
        ? tBi(lang, `واي فاي ${store.nameAr}`, `${store.nameEn} Wi-Fi`)
        : tBi(lang, store.nameAr, store.nameEn);
      ctx.fillText(brandLabel, W / 2, 175, W - 180);

      // Sub-headline
      ctx.fillStyle = cardText;
      ctx.font = '700 36px Cairo, Plus Jakarta Sans, sans-serif';
      const subText =
        layout === 'wifi'
          ? tBi(lang, 'امسح الكود للاتصال التلقائي بالإنترنت', 'Scan QR to Connect Automatically')
          : layout === 'packaging'
            ? tBi(lang, 'شكراً لطلبك! امسح للطلب مجدداً', 'Thank You! Scan to Reorder')
            : tBi(lang, headlineAr, headlineEn);
      ctx.fillText(subText, W / 2, 250, W - 180);

      // Secondary bilingual line
      ctx.globalAlpha = 0.78;
      ctx.font = '600 28px Plus Jakarta Sans, Cairo, sans-serif';
      const altText =
        layout === 'wifi'
          ? `Network: ${wifiSsid}  •  Pass: ${wifiPass}`
          : layout === 'packaging' && promoCode
            ? tBi(lang, `كود خصم لطلبك القادم: ${promoCode}`, `Next Order Code: ${promoCode}`)
            : tBi(lang, headlineEn, headlineAr);
      ctx.fillText(altText, W / 2, 308, W - 180);
      ctx.globalAlpha = 1;

      // White crisp QR Backing Container
      const qrSize = isSquare ? 560 : 740;
      const qrBoxSize = qrSize + 72;
      const qrX = (W - qrBoxSize) / 2;
      const qrY = isSquare ? 375 : 410;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(qrX, qrY, qrBoxSize, qrBoxSize, 36);
      ctx.fill();

      // Generate real QR code onto an offscreen canvas
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, qrContent, {
        width: qrSize,
        margin: 1,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });
      if (cancelled) return;
      ctx.drawImage(qrCanvas, qrX + 36, qrY + 36, qrSize, qrSize);

      // Footer info pills
      const footY = qrY + qrBoxSize + 100;
      ctx.fillStyle = cardAccent;
      ctx.font = '700 32px JetBrains Mono, monospace';
      if (layout !== 'wifi') {
        ctx.fillText(targetUrl.replace(/^https?:\/\//i, ''), W / 2, footY, W - 180);
      } else {
        ctx.fillText(`SSID: ${wifiSsid}`, W / 2, footY, W - 180);
      }

      if (store.instagramHandle) {
        ctx.fillStyle = cardText;
        ctx.globalAlpha = 0.75;
        ctx.font = '600 28px Plus Jakarta Sans, sans-serif';
        ctx.fillText(`@${store.instagramHandle.replace(/^@/, '')}  •  WhatsApp: +${store.whatsappNumber}`, W / 2, footY + 62, W - 180);
        ctx.globalAlpha = 1;
      }

      // Free tier subtle attribution
      if (!isPro) {
        ctx.fillStyle = cardText;
        ctx.globalAlpha = 0.45;
        ctx.font = '600 22px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Created with MatjarZero • Free Print Studio', W / 2, H - 72);
        ctx.globalAlpha = 1;
      }
    }

    void drawCard();
    return () => {
      cancelled = true;
    };
  }, [
    layout,
    qrContent,
    cardBg,
    cardAccent,
    cardText,
    headlineAr,
    headlineEn,
    wifiSsid,
    wifiPass,
    promoCode,
    store,
    lang,
    isPro,
    targetUrl,
  ]);

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      triggerBlobDownload(blob, `qr-${layout}-print-card.png`);
    }, 'image/png');
  }

  async function downloadSvgQr() {
    const svg = await QRCode.toString(qrContent, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
    });
    triggerBlobDownload(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
      `qr-vector-${layout}.svg`
    );
  }

  return (
    <div className="builder-split" style={{ paddingBottom: '3rem' }}>
      <div className="panel form-grid">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              {tBi(lang, 'استوديو بطاقات QR للطباعة الاحترافية (300 DPI)', '300-DPI QR Print & Packaging Studio')}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--muted)' }}>
              {tBi(
                lang,
                'صمّم بطاقات طاولات المطاعم أو كروت التغليف والـ Wi-Fi واطبعها فوراً بدقة عالية.',
                'Design print-ready restaurant table tents, thank-you packaging inserts, and auto-connect Wi-Fi cards.'
              )}
            </p>
          </div>
          {!isPro && (
            <button type="button" className="btn btn-sm btn-gold" onClick={onOpenUpgrade}>
              <Crown size={14} />
              {tBi(lang, 'إزالة العلامة المائية (Pro)', 'Remove Watermark (Pro)')}
            </button>
          )}
        </div>

        {/* Layout Selector */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.55rem' }}>
          {[
            { id: 'tent' as const, ar: 'بطاقة طاولة مطعم', en: 'Table Tent Card' },
            { id: 'packaging' as const, ar: 'بطاقة تغليف وشكر', en: 'Packaging Card' },
            { id: 'decal' as const, ar: 'ملصق كاشير/واجهة', en: 'Counter Decal' },
            { id: 'wifi' as const, ar: 'كود Wi-Fi تلقائي', en: 'Auto Wi-Fi QR' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn ${layout === item.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setLayout(item.id)}
            >
              {item.id === 'wifi' && <Wifi size={15} />}
              <span>{tBi(lang, item.ar, item.en)}</span>
            </button>
          ))}
        </div>

        {layout !== 'wifi' ? (
          <>
            <div className="field">
              <label htmlFor="qr-url">{tBi(lang, 'الرابط المستهدف عند المسح', 'Destination URL')}</label>
              <input
                id="qr-url"
                dir="ltr"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
              />
            </div>

            {layout === 'packaging' ? (
              <div className="field">
                <label htmlFor="qr-promo">{tBi(lang, 'كود الخصم على البطاقة', 'Promo Code on Card')}</label>
                <input
                  id="qr-promo"
                  dir="ltr"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
              </div>
            ) : (
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="qr-h-ar">{tBi(lang, 'العنوان (عربي)', 'Headline (AR)')}</label>
                  <input
                    id="qr-h-ar"
                    value={headlineAr}
                    onChange={(e) => setHeadlineAr(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="qr-h-en">{tBi(lang, 'العنوان (إنجليزي)', 'Headline (EN)')}</label>
                  <input
                    id="qr-h-en"
                    value={headlineEn}
                    onChange={(e) => setHeadlineEn(e.target.value)}
                  />
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="wifi-ssid">{tBi(lang, 'اسم شبكة الواي فاي (SSID)', 'Wi-Fi Network Name (SSID)')}</label>
              <input
                id="wifi-ssid"
                dir="ltr"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="wifi-pass">{tBi(lang, 'كلمة المرور', 'Wi-Fi Password')}</label>
              <input
                id="wifi-pass"
                dir="ltr"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Color Pickers */}
        <div className="panel-muted" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700 }}>
            <input type="color" value={cardBg} onChange={(e) => setCardBg(e.target.value)} />
            <span>{tBi(lang, 'الخلفية', 'Background')}</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700 }}>
            <input type="color" value={cardAccent} onChange={(e) => setCardAccent(e.target.value)} />
            <span>{tBi(lang, 'اللون المميز', 'Accent')}</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700 }}>
            <input type="color" value={cardText} onChange={(e) => setCardText(e.target.value)} />
            <span>{tBi(lang, 'النص', 'Text')}</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={downloadPng}>
            <FileImage size={16} />
            {tBi(lang, 'تحميل بطاقة جاهزة للطباعة (PNG HD)', 'Download Print-Ready Card (HD PNG)')}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => void downloadSvgQr()}>
            <Download size={16} />
            {tBi(lang, 'تحميل رمز QR فيكتور (SVG)', 'Download Vector QR (SVG)')}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            <Printer size={16} />
            {tBi(lang, 'طباعة مباشرة', 'Print Directly')}
          </button>
        </div>
      </div>

      {/* Live Canvas Preview */}
      <aside className="preview-sticky">
        <div className="panel print-sheet" style={{ display: 'grid', gap: '0.75rem', justifyItems: 'center' }}>
          <strong className="no-print" style={{ fontSize: '0.9rem' }}>
            {tBi(lang, 'معاينة البطاقة (امسحها بكاميرا جوالك للتجربة!)', 'Live Print Card Preview (Scan with your phone!)')}
          </strong>
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              maxWidth: '410px',
              height: 'auto',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
            }}
          />
        </div>
      </aside>
    </div>
  );
}
