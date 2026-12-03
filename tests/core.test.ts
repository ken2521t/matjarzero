import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { toBase64Url, verifyLicenseToken } from '../src/lib/cryptoLicense';
import { exportProductsToCsv, importProductsFromCsv } from '../src/lib/csvTools';
import { createNajdCoffeeDemo } from '../src/lib/demoStores';
import { sanitizeExternalUrl, sanitizeImageSrc } from '../src/lib/sanitize';
import { compileStorefrontHtml } from '../src/lib/storeCompiler';
import { tafqeetArabic } from '../src/lib/tafqeet';
import { decodeZatcaTlvBase64, encodeZatcaTlvBase64 } from '../src/lib/zatcaQr';

describe('Arabic Tafqeet Engine', () => {
  it('formats zero, singular, dual, and compound SAR amounts properly', () => {
    expect(tafqeetArabic(0, 'SAR')).toBe('فقط صفر ريال سعودي لا غير');
    expect(tafqeetArabic(1, 'SAR')).toBe('فقط ريال سعودي لا غير');
    expect(tafqeetArabic(2, 'SAR')).toBe('فقط ريالان سعوديان لا غير');
    expect(tafqeetArabic(1450.5, 'SAR')).toBe(
      'فقط ألف وأربعمائة وخمسون ريالاً سعودياً وخمسون هللة لا غير'
    );
  });

  it('handles 3-decimal JOD fils precision', () => {
    expect(tafqeetArabic(15.25, 'JOD')).toBe(
      'فقط خمسة عشر ديناراً أردنياً ومائتان وخمسون فلساً لا غير'
    );
  });
});

describe('ZATCA Phase-1 TLV QR Encoding', () => {
  it('round-trips UTF-8 Arabic seller names and tax totals accurately', () => {
    const encoded = encodeZatcaTlvBase64({
      sellerName: 'مؤسسة أفق للتجارة',
      vatNumber: '310123456700003',
      timestampIso: '2026-12-03T12:00:00Z',
      totalWithVat: '575.00',
      vatAmount: '75.00',
    });
    const decoded = decodeZatcaTlvBase64(encoded);
    expect(decoded[1]).toBe('مؤسسة أفق للتجارة');
    expect(decoded[2]).toBe('310123456700003');
    expect(decoded[3]).toBe('2026-12-03T12:00:00Z');
    expect(decoded[4]).toBe('575.00');
    expect(decoded[5]).toBe('75.00');
  });
});

describe('ECDSA P-256 License Verification', () => {
  it('verifies legitimately signed tokens and rejects tampered payloads', async () => {
    const kp = await webcrypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify']
    );
    const pubJwk = await webcrypto.subtle.exportKey('jwk', kp.publicKey);
    const payload = {
      id: 'lic_test_1',
      plan: 'AGENCY' as const,
      holder: 'Najd Roastery',
      issuedAt: '2026-12-03T12:00:00Z',
    };
    const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
    const sigBuf = await webcrypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      kp.privateKey,
      new TextEncoder().encode(`MZ1.${payloadB64}`)
    );
    const validToken = `MZ1.${payloadB64}.${toBase64Url(new Uint8Array(sigBuf))}`;

    const ok = await verifyLicenseToken(validToken, pubJwk);
    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.payload.plan).toBe('AGENCY');
      expect(ok.payload.holder).toBe('Najd Roastery');
    }

    // Tamper with payload
    const forgedPayload = toBase64Url(
      new TextEncoder().encode(JSON.stringify({ ...payload, holder: 'Hacker' }))
    );
    const forgedToken = `MZ1.${forgedPayload}.${validToken.split('.')[2]}`;
    const bad = await verifyLicenseToken(forgedToken, pubJwk);
    expect(bad.valid).toBe(false);
  });
});

describe('Storefront Compiler & XSS Hardening', () => {
  it('escapes closing script tags and blocks unsafe URLs', () => {
    const demo = createNajdCoffeeDemo();
    demo.nameAr = 'متجر </script><script>alert(1)</script>';
    demo.payments.paypalMeUrl = 'javascript:alert(1)';
    demo.hidePoweredBy = true;

    expect(sanitizeExternalUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeImageSrc('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
    expect(sanitizeImageSrc('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');

    const freeHtml = compileStorefrontHtml(demo, { isPro: false });
    expect(freeHtml).not.toContain('</script><script>alert(1)');
    expect(freeHtml).not.toContain('javascript:alert(1)');
    expect(freeHtml).toContain('Powered by MatjarZero');

    const proHtml = compileStorefrontHtml(demo, { isPro: true });
    expect(proHtml).not.toContain('Powered by MatjarZero');
  });
});

describe('CSV Product Round-Trip', () => {
  it('exports UTF-8 BOM CSV and re-imports Arabic products faithfully', () => {
    const demo = createNajdCoffeeDemo();
    const csv = exportProductsToCsv(demo.products, demo.categories);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const imported = importProductsFromCsv(csv, []);
    expect(imported.products.length).toBe(demo.products.length);
    expect(imported.products[0].nameAr).toBe(demo.products[0].nameAr);
  });
});
