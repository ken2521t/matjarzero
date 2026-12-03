# MatjarZero | متجر زيرو

**Zero-Subscription Bilingual WhatsApp Storefront, 300-DPI QR Print Studio & ZATCA/VAT Invoice Engine (with Arabic Tafqeet).**
100% browser-native, $0 server fees, $0 developer account fees, automated GitHub Pages deployment.

## 4 Built-in Revenue Channels
1. **Direct Pro ($19) & Agency ($59) Lifetime Licenses** — Verified locally in the browser using real **ECDSA P-256 (`crypto.subtle`)** signatures (zero backend needed).
2. **Local Business Agency Model ($50–$150/store)** — Use the Agency Hub + Studio to build complete bilingual QR Menus, WhatsApp Storefronts, and 300-DPI Table Tent QR Cards for cafés, restaurants, perfume brands, and Instagram sellers in minutes.
3. **High-Intent Free SEO Tools** — Free Bilingual VAT/ZATCA TLV QR Invoice Maker + Arabic Tafqeet engine drives organic search traffic (ready for Google AdSense in `src/config/monetization.ts`).
4. **Viral Free Attribution** — Free exported storefronts link cleanly back to your live MatjarZero site.

## Owner Setup (Receive Real Payments)
1. Edit `src/config/monetization.ts` with your real **PayPal.me / Payhip / Gumroad** URLs, **Crypto Wallets (USDT TRC20/BEP20/TON)**, and **WhatsApp** sales number (and optional `adsenseClientId`).
2. Keep `owner-private/private-key.json` strictly on your local computer (it is ignored by `.gitignore` and never pushed to GitHub).
3. When a buyer pays, open `owner-private/owner-console.html` locally in your browser, load `private-key.json`, and generate a signed `MZ1.<payload>.<sig>` license key for them.

## Local Development & Tests
```bash
npm install
npm test
npm run build
```
