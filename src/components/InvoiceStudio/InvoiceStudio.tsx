import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Eraser, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { CURRENCIES, formatMoney } from '../../lib/currencies';
import { tBi } from '../../lib/i18n';
import { loadInvoiceDraft, saveInvoiceDraft } from '../../lib/storage';
import { tafqeetArabic } from '../../lib/tafqeet';
import { encodeZatcaTlvBase64 } from '../../lib/zatcaQr';
import type { CurrencyCode, InvoiceDocument, UiLang } from '../../types/store';

interface InvoiceStudioProps {
  lang: UiLang;
}

export function InvoiceStudio({ lang }: InvoiceStudioProps) {
  const [doc, setDoc] = useState<InvoiceDocument>(() => loadInvoiceDraft());
  const [qrDataUrl, setQrDataUrl] = useState('');
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    saveInvoiceDraft(doc);
  }, [doc]);

  const totals = useMemo(() => {
    const subtotal = doc.items.reduce(
      (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPrice || 0),
      0
    );
    const discount = Math.min(subtotal, Math.max(0, Number(doc.discountAmount || 0)));
    const taxable = Math.max(0, subtotal - discount);
    const vatAmount = taxable * (Number(doc.vatRate || 0) / 100);
    const grandTotal = taxable + vatAmount;
    return { subtotal, discount, taxable, vatAmount, grandTotal };
  }, [doc.items, doc.discountAmount, doc.vatRate]);

  const tafqeetText = useMemo(
    () => tafqeetArabic(totals.grandTotal, doc.currency),
    [totals.grandTotal, doc.currency]
  );

  useEffect(() => {
    let cancelled = false;
    const tlv = encodeZatcaTlvBase64({
      sellerName: doc.sellerNameAr || doc.sellerNameEn,
      vatNumber: doc.sellerVatNumber,
      timestampIso: `${doc.issueDate}T${doc.issueTime || '12:00'}:00Z`,
      totalWithVat: totals.grandTotal.toFixed(2),
      vatAmount: totals.vatAmount.toFixed(2),
    });
    QRCode.toDataURL(tlv, { width: 140, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [
    doc.sellerNameAr,
    doc.sellerNameEn,
    doc.sellerVatNumber,
    doc.issueDate,
    doc.issueTime,
    totals.grandTotal,
    totals.vatAmount,
  ]);

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const r = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - r.left) / r.width) * canvas.width,
      ((e.clientY - r.top) / r.height) * canvas.height
    );
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const r = canvas.getBoundingClientRect();
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineTo(
      ((e.clientX - r.left) / r.width) * canvas.width,
      ((e.clientY - r.top) / r.height) * canvas.height
    );
    ctx.stroke();
  }

  function endDraw() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = sigCanvasRef.current;
    if (canvas) {
      setDoc((prev) => ({ ...prev, signatureDataUrl: canvas.toDataURL('image/png') }));
    }
  }

  function clearSignature() {
    const canvas = sigCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setDoc((prev) => ({ ...prev, signatureDataUrl: undefined }));
  }

  function shareViaWhatsApp() {
    const lines = [
      `🧾 *${doc.sellerNameAr || doc.sellerNameEn}*`,
      `رقم الفاتورة / Invoice: ${doc.invoiceNumber}`,
      `التاريخ / Date: ${doc.issueDate}`,
      `العميل / Client: ${doc.buyerNameAr}`,
      `------------------------`,
      ...doc.items.map(
        (it, idx) =>
          `${idx + 1}. ${it.descAr || it.descEn} × ${it.qty} = ${formatMoney(
            it.qty * it.unitPrice,
            doc.currency,
            lang
          )}`
      ),
      `------------------------`,
      `الضريبة (${doc.vatRate}%): ${formatMoney(totals.vatAmount, doc.currency, lang)}`,
      `*الإجمالي / Total: ${formatMoney(totals.grandTotal, doc.currency, lang)}*`,
      `(${tafqeetText})`,
    ];
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  return (
    <div className="builder-split" style={{ paddingBottom: '3rem' }}>
      {/* Left Invoice Editor (hidden when printing) */}
      <div className="panel form-grid no-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              {tBi(lang, 'استوديو الفواتير الضريبية (ZATCA QR + تفقيط عربي تلقائي)', 'Bilingual VAT / ZATCA Invoice & Arabic Tafqeet Studio')}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--muted)' }}>
              {tBi(
                lang,
                'مجاني 100% — يولّد رمز TLV QR حقيقي وتفقيط المبلغ بالكلمات العربية مع حفظ PDF فوراً.',
                '100% Free — generates real Phase-1 ZATCA TLV QR, Arabic number-to-words (Tafqeet), and instant PDF print.'
              )}
            </p>
          </div>
          <span className="badge">{tBi(lang, 'مجاني بالكامل', '100% Free Utility')}</span>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="inv-num">{tBi(lang, 'رقم الفاتورة', 'Invoice #')}</label>
            <input
              id="inv-num"
              dir="ltr"
              value={doc.invoiceNumber}
              onChange={(e) => setDoc({ ...doc, invoiceNumber: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-date">{tBi(lang, 'تاريخ الإصدار', 'Issue Date')}</label>
            <input
              id="inv-date"
              type="date"
              dir="ltr"
              value={doc.issueDate}
              onChange={(e) => setDoc({ ...doc, issueDate: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="inv-sel-ar">{tBi(lang, 'اسم البائع / المؤسسة', 'Seller Name (AR)')}</label>
            <input
              id="inv-sel-ar"
              value={doc.sellerNameAr}
              onChange={(e) => setDoc({ ...doc, sellerNameAr: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-vat">{tBi(lang, 'الرقم الضريبي للبائع (VAT ID)', 'Seller VAT Number')}</label>
            <input
              id="inv-vat"
              dir="ltr"
              value={doc.sellerVatNumber}
              onChange={(e) => setDoc({ ...doc, sellerVatNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="inv-buy-ar">{tBi(lang, 'اسم العميل / المشتري', 'Buyer / Client Name')}</label>
            <input
              id="inv-buy-ar"
              value={doc.buyerNameAr}
              onChange={(e) => setDoc({ ...doc, buyerNameAr: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-buy-vat">{tBi(lang, 'الرقم الضريبي للعميل (اختياري)', 'Buyer VAT # (Optional)')}</label>
            <input
              id="inv-buy-vat"
              dir="ltr"
              value={doc.buyerVatNumber}
              onChange={(e) => setDoc({ ...doc, buyerVatNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="inv-cur">{tBi(lang, 'العملة (تدعم التفقيط التلقائي)', 'Currency (Auto Tafqeet)')}</label>
            <select
              id="inv-cur"
              value={doc.currency}
              onChange={(e) => setDoc({ ...doc, currency: e.target.value as CurrencyCode })}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {tBi(lang, c.majorArSingular, c.majorEn)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="inv-rate">{tBi(lang, 'الضريبة %', 'VAT %')}</label>
              <input
                id="inv-rate"
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={doc.vatRate}
                onChange={(e) => setDoc({ ...doc, vatRate: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label htmlFor="inv-disc">{tBi(lang, 'الخصم', 'Discount')}</label>
              <input
                id="inv-disc"
                type="number"
                min={0}
                step="0.01"
                value={doc.discountAmount}
                onChange={(e) => setDoc({ ...doc, discountAmount: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* Line Items Table (responsive-table pattern) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{tBi(lang, 'بنود الفاتورة', 'Invoice Line Items')}</strong>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() =>
              setDoc({
                ...doc,
                items: [
                  ...doc.items,
                  {
                    id: `item_${Date.now().toString(36)}`,
                    descAr: 'بند جديد',
                    descEn: 'New Service Item',
                    qty: 1,
                    unitPrice: 100,
                  },
                ],
              })
            }
          >
            <Plus size={14} />
            {tBi(lang, 'إضافة بند', 'Add Line')}
          </button>
        </div>

        <div tabIndex={0} role="region" aria-labelledby="inv-items-cap" className="table-wrapper">
          <table className="data-table">
            <caption id="inv-items-cap" className="visually-hidden">
              {tBi(lang, 'جدول بنود الفاتورة', 'Invoice Items Table')}
            </caption>
            <thead>
              <tr>
                <th>{tBi(lang, 'البيان / الخدمة', 'Description')}</th>
                <th>{tBi(lang, 'الكمية', 'Qty')}</th>
                <th>{tBi(lang, 'سعر الوحدة', 'Unit Price')}</th>
                <th>{tBi(lang, 'الإجمالي', 'Line Total')}</th>
                <th>{tBi(lang, 'حذف', 'Del')}</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => (
                <tr key={item.id}>
                  <td data-label={tBi(lang, 'البيان', 'Item')}>
                    <input
                      style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)' }}
                      value={item.descAr}
                      onChange={(e) => {
                        const next = [...doc.items];
                        next[idx] = { ...item, descAr: e.target.value };
                        setDoc({ ...doc, items: next });
                      }}
                    />
                  </td>
                  <td data-label={tBi(lang, 'الكمية', 'Qty')}>
                    <input
                      type="number"
                      min={1}
                      style={{ width: 68, padding: '0.4rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)' }}
                      value={item.qty}
                      onChange={(e) => {
                        const next = [...doc.items];
                        next[idx] = { ...item, qty: Number(e.target.value) };
                        setDoc({ ...doc, items: next });
                      }}
                    />
                  </td>
                  <td data-label={tBi(lang, 'السعر', 'Price')}>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      style={{ width: 92, padding: '0.4rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)' }}
                      value={item.unitPrice}
                      onChange={(e) => {
                        const next = [...doc.items];
                        next[idx] = { ...item, unitPrice: Number(e.target.value) };
                        setDoc({ ...doc, items: next });
                      }}
                    />
                  </td>
                  <td data-label={tBi(lang, 'الإجمالي', 'Total')}>
                    <strong>{formatMoney(item.qty * item.unitPrice, doc.currency, lang)}</strong>
                  </td>
                  <td data-label={tBi(lang, 'حذف', 'Remove')}>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        setDoc({ ...doc, items: doc.items.filter((x) => x.id !== item.id) })
                      }
                      aria-label={tBi(lang, 'حذف البند', 'Delete item')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signature Canvas Pad */}
        <div className="panel-muted" style={{ display: 'grid', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.86rem' }}>
              {tBi(lang, 'التوقيع الإلكتروني / الختم (ارسم هنا)', 'E-Signature / Stamp Pad')}
            </strong>
            <button type="button" className="btn btn-sm btn-ghost" onClick={clearSignature}>
              <Eraser size={14} />
              {tBi(lang, 'مسح', 'Clear')}
            </button>
          </div>
          <canvas
            ref={sigCanvasRef}
            width={420}
            height={110}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
            style={{
              width: '100%',
              height: '95px',
              background: '#ffffff',
              borderRadius: '10px',
              border: '1px dashed #cbd5e1',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="inv-notes">{tBi(lang, 'ملاحظات وشروط الدفع', 'Notes & Terms')}</label>
          <textarea
            id="inv-notes"
            rows={2}
            value={doc.notesAr}
            onChange={(e) => setDoc({ ...doc, notesAr: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} />
            {tBi(lang, 'طباعة / حفظ الفاتورة PDF', 'Print / Save Invoice as PDF')}
          </button>
          <button type="button" className="btn btn-ghost" onClick={shareViaWhatsApp}>
            <Send size={16} />
            {tBi(lang, 'إرسال ملخص الفاتورة عبر واتساب', 'Send Summary on WhatsApp')}
          </button>
        </div>
      </div>

      {/* Right Paper Invoice Preview (Always clean A4 Light Paper) */}
      <aside className="preview-sticky">
        <div
          className="print-sheet"
          dir="rtl"
          style={{
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: '18px',
            border: '1px solid var(--border)',
            padding: '1.6rem',
            boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
            display: 'grid',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '1rem', borderBottom: '2px solid #0f172a', paddingBottom: '0.9rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>
                فاتورة ضريبية مبسطة • Tax Invoice
              </span>
              <h3 style={{ margin: '0.2rem 0', fontSize: '1.25rem' }}>{doc.sellerNameAr}</h3>
              <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                <div>{doc.sellerAddressAr}</div>
                {doc.sellerVatNumber && <div>الرقم الضريبي VAT: {doc.sellerVatNumber}</div>}
                {doc.sellerPhone && <div>هاتف: {doc.sellerPhone}</div>}
              </div>
            </div>
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="ZATCA Phase-1 QR"
                style={{ width: 96, height: 96, borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.82rem', background: '#f8fafc', padding: '0.75rem', borderRadius: 10 }}>
            <div>
              <strong>العميل / Buyer:</strong> {doc.buyerNameAr}
              {doc.buyerVatNumber && <div>الرقم الضريبي: {doc.buyerVatNumber}</div>}
            </div>
            <div style={{ textAlign: 'end' }}>
              <div><strong>رقم الفاتورة:</strong> {doc.invoiceNumber}</div>
              <div><strong>التاريخ:</strong> {doc.issueDate}</div>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#ffffff' }}>
                <th style={{ padding: '0.5rem', textAlign: 'start' }}>البيان / Item</th>
                <th style={{ padding: '0.5rem', textAlign: 'center' }}>الكمية</th>
                <th style={{ padding: '0.5rem', textAlign: 'center' }}>السعر</th>
                <th style={{ padding: '0.5rem', textAlign: 'end' }}>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((it) => (
                <tr key={it.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.5rem' }}>{it.descAr || it.descEn}</td>
                  <td style={{ padding: '0.55rem 0.5rem', textAlign: 'center' }}>{it.qty}</td>
                  <td style={{ padding: '0.55rem 0.5rem', textAlign: 'center' }}>
                    {formatMoney(it.unitPrice, doc.currency, 'ar')}
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem', textAlign: 'end', fontWeight: 700 }}>
                    {formatMoney(it.qty * it.unitPrice, doc.currency, 'ar')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'grid', gap: '0.35rem', fontSize: '0.86rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>المجموع الفرعي / Subtotal</span>
              <span>{formatMoney(totals.subtotal, doc.currency, 'ar')}</span>
            </div>
            {totals.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}>
                <span>الخصم / Discount</span>
                <span>−{formatMoney(totals.discount, doc.currency, 'ar')}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>ضريبة القيمة المضافة ({doc.vatRate}%)</span>
              <span>{formatMoney(totals.vatAmount, doc.currency, 'ar')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.08rem', fontWeight: 900, color: '#047857', borderTop: '2px solid #0f172a', paddingTop: '0.5rem' }}>
              <span>الإجمالي المستحق / Total Due</span>
              <span>{formatMoney(totals.grandTotal, doc.currency, 'ar')}</span>
            </div>
          </div>

          {/* Live Tafqeet Box */}
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '0.65rem 0.85rem', borderRadius: 10, fontSize: '0.84rem', fontWeight: 800 }}>
            التفقيط: {tafqeetText}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', fontSize: '0.78rem', color: '#475569' }}>
            <p style={{ margin: 0, maxWidth: '65%' }}>{doc.notesAr}</p>
            {doc.signatureDataUrl && (
              <div style={{ textAlign: 'center' }}>
                <img src={doc.signatureDataUrl} alt="Signature" style={{ maxHeight: 54 }} />
                <div style={{ borderTop: '1px solid #94a3b8', paddingTop: 2 }}>التوقيع المعتمد</div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
