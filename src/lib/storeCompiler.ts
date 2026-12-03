import { CURRENCIES } from './currencies';
import { FREE_LIMITS } from './cryptoLicense';
import {
  escapeHtml,
  safeJsonForScriptTag,
  sanitizeExternalUrl,
  sanitizeImageSrc,
  sanitizePhoneDigits,
} from './sanitize';
import { STORE_THEMES } from './themes';
import type { StoreProject } from '../types/store';

export interface CompileOptions {
  isPro: boolean;
  /** Optional backlink URL to the live MatjarZero instance for viral footer attribution on free tier */
  poweredByUrl?: string;
}

/**
 * Compiles a StoreProject into a completely standalone, XSS-safe, bilingual,
 * zero-backend single-file `index.html` storefront ready for GitHub Pages or Netlify Drop.
 */
export function compileStorefrontHtml(
  store: StoreProject,
  options: CompileOptions
): string {
  const effectiveThemeId =
    !options.isPro &&
    !(FREE_LIMITS.freeThemes as readonly string[]).includes(store.themeId)
      ? 'obsidian'
      : store.themeId;

  const theme = STORE_THEMES[effectiveThemeId] ?? STORE_THEMES.obsidian;
  const currency = CURRENCIES[store.currency] ?? CURRENCIES.SAR;

  const exportedProducts = options.isPro
    ? store.products
    : store.products.slice(0, FREE_LIMITS.maxProductsPerStore);

  const safePayload = {
    defaultLang: store.defaultLang,
    nameAr: store.nameAr,
    nameEn: store.nameEn,
    taglineAr: store.taglineAr,
    taglineEn: store.taglineEn,
    whatsappNumber: sanitizePhoneDigits(store.whatsappNumber),
    instagramHandle: store.instagramHandle.replace(/^@/, '').trim(),
    currency: {
      code: currency.code,
      symbolAr: currency.symbolAr,
      symbolEn: currency.symbolEn,
      decimals: currency.decimals,
    },
    logoDataUrl: sanitizeImageSrc(store.logoDataUrl),
    heroBadgeAr: store.heroBadgeAr,
    heroBadgeEn: store.heroBadgeEn,
    announcementAr: store.announcementAr,
    announcementEn: store.announcementEn,
    categories: store.categories,
    products: exportedProducts.map((p) => ({
      ...p,
      imageDataUrl: sanitizeImageSrc(p.imageDataUrl),
    })),
    deliveryZones: store.deliveryZones,
    coupons: store.coupons.filter((c) => c.active && c.code.trim()),
    payments: {
      ...store.payments,
      paypalMeUrl: sanitizeExternalUrl(store.payments.paypalMeUrl),
    },
  };

  const showPoweredBy = !(options.isPro && store.hidePoweredBy);
  const backlinkUrl =
    sanitizeExternalUrl(options.poweredByUrl) || 'https://github.com';

  const pageTitle = escapeHtml(
    store.defaultLang === 'ar'
      ? `${store.nameAr} | المتجر الرسمي`
      : `${store.nameEn} | Official Store`
  );
  const pageDesc = escapeHtml(
    store.defaultLang === 'ar' ? store.taglineAr : store.taglineEn
  );
  const fontStack =
    theme.fontStyle === 'mono'
      ? `'Cairo', 'JetBrains Mono', system-ui, sans-serif`
      : `'Cairo', 'Plus Jakarta Sans', system-ui, sans-serif`;

  const dir = store.defaultLang === 'ar' ? 'rtl' : 'ltr';

  return `<!doctype html>
<html lang="${store.defaultLang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="${theme.isDark ? 'dark' : 'light'}" />
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDesc}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: ${theme.isDark ? 'dark' : 'light'};
      --bg: ${theme.bg};
      --surface: ${theme.surface};
      --surface-alt: ${theme.surfaceAlt};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --accent: ${theme.accent};
      --accent-text: ${theme.accentText};
      --border: ${theme.border};
      --radius: ${theme.radius};
      --font: ${fontStack};
    }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font);
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
      padding-bottom: 5.5rem;
    }
    a { color: inherit; text-decoration: none; }
    button, input, select, textarea { font: inherit; color: inherit; }
    .container { width: min(1140px, 100% - 2rem); margin-inline: auto; }
    .announcement {
      background: var(--accent);
      color: var(--accent-text);
      text-align: center;
      padding: 0.5rem 1rem;
      font-size: 0.85rem;
      font-weight: 700;
    }
    header.topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: color-mix(in srgb, var(--bg) 86%, transparent);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }
    .brand-logo {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid var(--border);
      background: var(--surface-alt);
      display: grid;
      place-items: center;
      font-weight: 800;
      color: var(--accent);
      flex-shrink: 0;
    }
    .brand-name {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .actions { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
    .btn {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      border-radius: 999px;
      padding: 0.5rem 0.9rem;
      font-size: 0.875rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      transition: transform 0.14s ease, opacity 0.14s ease, border-color 0.14s ease;
    }
    .btn:hover { border-color: var(--accent); }
    .btn:active { transform: scale(0.97); }
    .btn-primary {
      background: var(--accent);
      color: var(--accent-text);
      border-color: var(--accent);
    }
    .hero {
      padding: 2rem 0 1.25rem;
    }
    .hero-card {
      background: radial-gradient(circle at top right, color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%), var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: clamp(1.25rem, 3vw, 2.25rem);
      display: grid;
      gap: 0.85rem;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      width: fit-content;
      padding: 0.3rem 0.85rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      color: var(--accent);
      border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
    }
    .hero h2 { margin: 0; font-size: clamp(1.4rem, 3vw, 2.1rem); line-height: 1.25; }
    .hero p { margin: 0; color: var(--muted); max-width: 65ch; }
    .controls-bar {
      display: grid;
      gap: 0.9rem;
      margin: 1rem 0 1.5rem;
    }
    .search-input {
      width: 100%;
      padding: 0.78rem 1rem;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface);
      outline: none;
    }
    .search-input:focus { border-color: var(--accent); }
    .cats {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
      scrollbar-width: none;
    }
    .cats::-webkit-scrollbar { display: none; }
    .cat-pill {
      flex: none;
      padding: 0.48rem 1rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.875rem;
      font-weight: 700;
      cursor: pointer;
    }
    .cat-pill[aria-pressed="true"] {
      background: var(--accent);
      color: var(--accent-text);
      border-color: var(--accent);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
      gap: 1rem;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .card:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
    .card-media {
      aspect-ratio: 4 / 3;
      background: var(--surface-alt);
      position: relative;
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .card-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .card-emoji { font-size: 3.2rem; line-height: 1; }
    .badge-tag {
      position: absolute;
      top: 0.65rem;
      inset-inline-start: 0.65rem;
      background: var(--accent);
      color: var(--accent-text);
      font-size: 0.72rem;
      font-weight: 800;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
    }
    .badge-out {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.58);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 0.95rem;
    }
    .card-body {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      flex: 1;
    }
    .card-title { margin: 0; font-size: 1rem; font-weight: 800; }
    .card-desc { margin: 0; font-size: 0.84rem; color: var(--muted); flex: 1; }
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.4rem;
    }
    .price-box { display: flex; align-items: baseline; gap: 0.4rem; flex-wrap: wrap; }
    .price { font-weight: 800; font-size: 1.05rem; color: var(--accent); }
    .compare { font-size: 0.8rem; color: var(--muted); text-decoration: line-through; }
    .floating-cart {
      position: fixed;
      bottom: 1rem;
      inset-inline: 1rem;
      max-width: 540px;
      margin-inline: auto;
      z-index: 40;
      background: var(--accent);
      color: var(--accent-text);
      border: none;
      border-radius: 16px;
      padding: 0.9rem 1.15rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-weight: 800;
      box-shadow: 0 14px 36px rgba(0,0,0,0.32);
      cursor: pointer;
    }
    .floating-cart[hidden] { display: none; }
    dialog {
      margin: auto;
      width: min(520px, calc(100vw - 1.5rem));
      max-height: calc(100dvh - 2rem);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--text);
      padding: 0;
      overflow: auto;
    }
    dialog:modal { overscroll-behavior: contain; }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(4px);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .dlg-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      background: var(--surface);
      z-index: 2;
    }
    .dlg-head h2, .dlg-head h1 { margin: 0; font-size: 1.1rem; }
    .dlg-body { padding: 1.15rem 1.25rem; display: grid; gap: 0.9rem; }
    .variant-opt {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.7rem 0.9rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--surface-alt);
      cursor: pointer;
    }
    .variant-opt:has(input:checked) { border-color: var(--accent); }
    .cart-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      padding-bottom: 0.7rem;
      border-bottom: 1px dashed var(--border);
    }
    .qty-ctrl { display: inline-flex; align-items: center; gap: 0.4rem; }
    .qty-btn {
      width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--border);
      background: var(--surface-alt); cursor: pointer; font-weight: 800;
    }
    .field { display: grid; gap: 0.35rem; }
    .field label { font-size: 0.82rem; font-weight: 700; color: var(--muted); }
    .field input, .field select, .field textarea {
      width: 100%;
      padding: 0.65rem 0.85rem;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-alt);
    }
    .summary-box {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 0.85rem;
      display: grid;
      gap: 0.4rem;
      font-size: 0.9rem;
    }
    .summary-line { display: flex; justify-content: space-between; }
    .summary-total { font-weight: 800; font-size: 1.05rem; color: var(--accent); border-top: 1px solid var(--border); padding-top: 0.45rem; margin-top: 0.2rem; }
    footer.site-footer {
      margin-top: 3rem;
      padding: 1.5rem 0;
      border-top: 1px solid var(--border);
      text-align: center;
      font-size: 0.84rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div id="announcement-bar" class="announcement" hidden></div>
  <header class="topbar">
    <div class="container topbar-inner">
      <div class="brand">
        <div id="brand-logo-wrap" class="brand-logo"></div>
        <h1 id="brand-title" class="brand-name"></h1>
      </div>
      <div class="actions">
        <button id="lang-btn" type="button" class="btn"></button>
        <button id="header-cart-btn" type="button" class="btn btn-primary"></button>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="hero-card">
        <span id="hero-badge" class="hero-badge" hidden></span>
        <h2 id="hero-heading"></h2>
        <p id="hero-tagline"></p>
      </div>
    </section>

    <section class="controls-bar">
      <input id="search-input" class="search-input" type="search" autocomplete="off" />
      <div id="category-list" class="cats" role="group"></div>
    </section>

    <section id="product-grid" class="grid"></section>
  </main>

  <button id="floating-cart-btn" type="button" class="floating-cart" hidden>
    <span id="floating-cart-label"></span>
    <span id="floating-cart-total"></span>
  </button>

  <dialog id="variant-dialog" closedby="any" aria-labelledby="variant-dlg-title">
    <div class="dlg-head">
      <h2 id="variant-dlg-title"></h2>
      <button type="button" class="btn" id="variant-close-btn">✕</button>
    </div>
    <div id="variant-dlg-body" class="dlg-body"></div>
  </dialog>

  <dialog id="cart-dialog" closedby="any" aria-labelledby="cart-dlg-title">
    <div class="dlg-head">
      <h2 id="cart-dlg-title"></h2>
      <button type="button" class="btn" id="cart-close-btn">✕</button>
    </div>
    <div id="cart-dlg-body" class="dlg-body"></div>
  </dialog>

  <footer class="site-footer container">
    <div id="footer-social"></div>
    ${
      showPoweredBy
        ? `<div style="margin-top:0.5rem"><a href="${backlinkUrl}" target="_blank" rel="noopener noreferrer">⚡ Powered by MatjarZero — Zero Monthly Fee Storefront</a></div>`
        : ''
    }
  </footer>

  <script id="store-data" type="application/json">${safeJsonForScriptTag(safePayload)}</script>
  <script>
  (function() {
    var DATA = JSON.parse(document.getElementById('store-data').textContent || '{}');
    var lang = DATA.defaultLang || 'ar';
    var activeCat = 'all';
    var query = '';
    var cart = [];
    var appliedCoupon = null;
    var selectedZoneId = (DATA.deliveryZones && DATA.deliveryZones[0]) ? DATA.deliveryZones[0].id : '';

    var I18N = {
      ar: {
        all: 'الكل',
        search: 'ابحث عن منتج...',
        add: 'أضف للسلة',
        choose: 'اختر الخيار',
        outOfStock: 'نفدت الكمية',
        cart: 'السلة',
        viewCart: 'إتمام الطلب عبر واتساب',
        emptyCart: 'سلتك فارغة حالياً — أضف منتجات للبدء.',
        subtotal: 'المجموع الفرعي',
        discount: 'الخصم',
        delivery: 'التوصيل',
        freeDelivery: 'مجاني',
        total: 'الإجمالي النهائي',
        couponPlaceholder: 'أدخل كود الخصم',
        apply: 'تطبيق',
        couponOk: 'تم تطبيق الكود!',
        couponBad: 'كود غير صالح',
        zone: 'منطقة التوصيل / الاستلام',
        name: 'الاسم الكامل',
        phone: 'رقم الجوال',
        address: 'العنوان بالتفصيل',
        notes: 'ملاحظات إضافية',
        payMethod: 'طريقة الدفع',
        cod: 'الدفع عند الاستلام',
        bank: 'تحويل بنكي / محفظة إلكترونية',
        paypal: 'PayPal',
        crypto: 'عملات رقمية (USDT)',
        sendWa: 'إرسال الطلب الآن عبر واتساب',
        needName: 'يرجى كتابة الاسم ورقم الجوال لإتمام الطلب.',
        switchLang: 'EN',
        itemsCount: 'منتجات'
      },
      en: {
        all: 'All',
        search: 'Search products...',
        add: 'Add',
        choose: 'Select Option',
        outOfStock: 'Sold Out',
        cart: 'Cart',
        viewCart: 'Checkout on WhatsApp',
        emptyCart: 'Your cart is empty — add items to get started.',
        subtotal: 'Subtotal',
        discount: 'Discount',
        delivery: 'Delivery',
        freeDelivery: 'Free',
        total: 'Total',
        couponPlaceholder: 'Promo code',
        apply: 'Apply',
        couponOk: 'Coupon applied!',
        couponBad: 'Invalid code',
        zone: 'Delivery / Pickup Zone',
        name: 'Full Name',
        phone: 'Phone Number',
        address: 'Delivery Address',
        notes: 'Order Notes',
        payMethod: 'Payment Method',
        cod: 'Cash on Delivery',
        bank: 'Bank Transfer / Local Wallet',
        paypal: 'PayPal',
        crypto: 'Crypto (USDT)',
        sendWa: 'Send Order via WhatsApp',
        needName: 'Please enter your name and phone number.',
        switchLang: 'عربي',
        itemsCount: 'items'
      }
    };

    function t(k) { return (I18N[lang] && I18N[lang][k]) || k; }
    function pick(ar, en) { return lang === 'ar' ? (ar || en || '') : (en || ar || ''); }
    function fmtMoney(val) {
      var c = DATA.currency || { symbolAr: 'ر.س', symbolEn: 'SAR', decimals: 2, code: 'SAR' };
      var n = Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: c.decimals || 2 });
      if (c.code === 'USD' || c.code === 'EUR') return c.symbolEn + n;
      return lang === 'ar' ? (n + ' ' + c.symbolAr) : (c.symbolEn + ' ' + n);
    }

    function el(tag, cls, text) {
      var node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text !== undefined && text !== null) node.textContent = text;
      return node;
    }

    // Light dismiss fallback for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      document.querySelectorAll('dialog[closedby="any"]').forEach(function(dlg) {
        var downOut = false;
        function isOut(ev) {
          var r = dlg.getBoundingClientRect();
          return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
        }
        dlg.addEventListener('pointerdown', function(ev) { downOut = isOut(ev); });
        dlg.addEventListener('pointerup', function(ev) { if (downOut && isOut(ev)) dlg.close(); });
      });
    }

    document.getElementById('lang-btn').addEventListener('click', function() {
      lang = lang === 'ar' ? 'en' : 'ar';
      renderAll();
    });
    document.getElementById('search-input').addEventListener('input', function(e) {
      query = (e.target.value || '').trim().toLowerCase();
      renderProducts();
    });
    document.getElementById('header-cart-btn').addEventListener('click', openCartDialog);
    document.getElementById('floating-cart-btn').addEventListener('click', openCartDialog);
    document.getElementById('variant-close-btn').addEventListener('click', function() { document.getElementById('variant-dialog').close(); });
    document.getElementById('cart-close-btn').addEventListener('click', function() { document.getElementById('cart-dialog').close(); });

    function calcTotals() {
      var subtotal = cart.reduce(function(s, item) { return s + item.unitPrice * item.qty; }, 0);
      var discount = 0;
      if (appliedCoupon) {
        discount = appliedCoupon.type === 'percent'
          ? subtotal * (appliedCoupon.value / 100)
          : Math.min(subtotal, appliedCoupon.value);
      }
      var afterDiscount = Math.max(0, subtotal - discount);
      var zone = (DATA.deliveryZones || []).find(function(z) { return z.id === selectedZoneId; });
      var delivery = 0;
      if (zone && cart.length > 0) {
        delivery = (zone.freeAbove && afterDiscount >= zone.freeAbove) ? 0 : (zone.fee || 0);
      }
      return { subtotal: subtotal, discount: discount, delivery: delivery, total: afterDiscount + delivery };
    }

    function updateCartBadges() {
      var count = cart.reduce(function(s, i) { return s + i.qty; }, 0);
      var totals = calcTotals();
      document.getElementById('header-cart-btn').textContent = t('cart') + ' (' + count + ')';
      var floatBtn = document.getElementById('floating-cart-btn');
      floatBtn.hidden = count === 0;
      document.getElementById('floating-cart-label').textContent = t('viewCart') + ' (' + count + ' ' + t('itemsCount') + ')';
      document.getElementById('floating-cart-total').textContent = fmtMoney(totals.total);
    }

    function addToCart(product, variant) {
      var unitPrice = Number(product.price || 0) + Number(variant ? variant.priceDelta : 0);
      var key = product.id + '__' + (variant ? variant.id : 'base');
      var existing = cart.find(function(c) { return c.key === key; });
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          key: key,
          productId: product.id,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          variantAr: variant ? variant.labelAr : '',
          variantEn: variant ? variant.labelEn : '',
          unitPrice: unitPrice,
          qty: 1
        });
      }
      updateCartBadges();
    }

    function openVariantDialog(product) {
      var dlg = document.getElementById('variant-dialog');
      document.getElementById('variant-dlg-title').textContent = pick(product.nameAr, product.nameEn);
      var body = document.getElementById('variant-dlg-body');
      body.replaceChildren();
      var selected = product.variants[0];
      product.variants.forEach(function(v, idx) {
        var row = el('label', 'variant-opt');
        var left = el('span', '', pick(v.labelAr, v.labelEn));
        var right = el('span', '', fmtMoney(Number(product.price) + Number(v.priceDelta)));
        var radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'variant_pick';
        if (idx === 0) radio.checked = true;
        radio.addEventListener('change', function() { selected = v; });
        var wrap = el('span', '');
        wrap.style.display = 'inline-flex';
        wrap.style.gap = '0.5rem';
        wrap.style.alignItems = 'center';
        wrap.append(radio, left);
        row.append(wrap, right);
        body.append(row);
      });
      var confirmBtn = el('button', 'btn btn-primary', t('add'));
      confirmBtn.type = 'button';
      confirmBtn.addEventListener('click', function() {
        addToCart(product, selected);
        dlg.close();
      });
      body.append(confirmBtn);
      dlg.showModal();
    }

    function renderCategories() {
      var wrap = document.getElementById('category-list');
      wrap.replaceChildren();
      var allBtn = el('button', 'cat-pill', t('all'));
      allBtn.type = 'button';
      allBtn.setAttribute('aria-pressed', activeCat === 'all' ? 'true' : 'false');
      allBtn.addEventListener('click', function() { activeCat = 'all'; renderCategories(); renderProducts(); });
      wrap.append(allBtn);

      (DATA.categories || []).forEach(function(cat) {
        var btn = el('button', 'cat-pill', pick(cat.nameAr, cat.nameEn));
        btn.type = 'button';
        btn.setAttribute('aria-pressed', activeCat === cat.id ? 'true' : 'false');
        btn.addEventListener('click', function() { activeCat = cat.id; renderCategories(); renderProducts(); });
        wrap.append(btn);
      });
    }

    function renderProducts() {
      var grid = document.getElementById('product-grid');
      grid.replaceChildren();
      var list = (DATA.products || []).filter(function(p) {
        if (activeCat !== 'all' && p.categoryId !== activeCat) return false;
        if (query) {
          var hay = (p.nameAr + ' ' + p.nameEn + ' ' + p.descAr + ' ' + p.descEn).toLowerCase();
          if (hay.indexOf(query) === -1) return false;
        }
        return true;
      });

      list.forEach(function(p) {
        var card = el('article', 'card');
        var media = el('div', 'card-media');
        if (p.imageDataUrl) {
          var img = document.createElement('img');
          img.src = p.imageDataUrl;
          img.alt = pick(p.nameAr, p.nameEn);
          img.loading = 'lazy';
          media.append(img);
        } else {
          media.append(el('span', 'card-emoji', p.emoji || '🛍️'));
        }
        var badgeText = pick(p.badgeAr, p.badgeEn);
        if (badgeText) media.append(el('span', 'badge-tag', badgeText));
        if (!p.inStock) media.append(el('div', 'badge-out', t('outOfStock')));

        var body = el('div', 'card-body');
        body.append(el('h3', 'card-title', pick(p.nameAr, p.nameEn)));
        body.append(el('p', 'card-desc', pick(p.descAr, p.descEn)));

        var footer = el('div', 'card-footer');
        var priceBox = el('div', 'price-box');
        priceBox.append(el('span', 'price', fmtMoney(p.price)));
        if (p.compareAtPrice && p.compareAtPrice > p.price) {
          priceBox.append(el('span', 'compare', fmtMoney(p.compareAtPrice)));
        }

        var addBtn = el('button', 'btn btn-primary', (p.variants && p.variants.length) ? t('choose') : t('add'));
        addBtn.type = 'button';
        addBtn.disabled = !p.inStock;
        addBtn.addEventListener('click', function() {
          if (p.variants && p.variants.length) openVariantDialog(p);
          else addToCart(p, null);
        });

        footer.append(priceBox, addBtn);
        body.append(footer);
        card.append(media, body);
        grid.append(card);
      });
    }

    function openCartDialog() {
      var dlg = document.getElementById('cart-dialog');
      renderCartBody();
      dlg.showModal();
    }

    function renderCartBody() {
      document.getElementById('cart-dlg-title').textContent = t('cart');
      var body = document.getElementById('cart-dlg-body');
      body.replaceChildren();

      if (cart.length === 0) {
        body.append(el('p', '', t('emptyCart')));
        return;
      }

      cart.forEach(function(item) {
        var row = el('div', 'cart-row');
        var info = el('div', '');
        var title = el('strong', '', pick(item.nameAr, item.nameEn));
        info.append(title);
        if (item.variantAr || item.variantEn) {
          var sub = el('div', '', pick(item.variantAr, item.variantEn));
          sub.style.fontSize = '0.8rem';
          sub.style.color = 'var(--muted)';
          info.append(sub);
        }
        var priceEl = el('div', '', fmtMoney(item.unitPrice * item.qty));
        priceEl.style.fontSize = '0.85rem';
        priceEl.style.color = 'var(--accent)';
        info.append(priceEl);

        var ctrl = el('div', 'qty-ctrl');
        var minus = el('button', 'qty-btn', '−');
        minus.type = 'button';
        minus.addEventListener('click', function() {
          item.qty -= 1;
          if (item.qty <= 0) cart = cart.filter(function(x) { return x.key !== item.key; });
          updateCartBadges();
          renderCartBody();
        });
        var qTxt = el('span', '', String(item.qty));
        var plus = el('button', 'qty-btn', '+');
        plus.type = 'button';
        plus.addEventListener('click', function() {
          item.qty += 1;
          updateCartBadges();
          renderCartBody();
        });
        ctrl.append(minus, qTxt, plus);
        row.append(info, ctrl);
        body.append(row);
      });

      // Coupon input
      if (DATA.coupons && DATA.coupons.length) {
        var cWrap = el('div', '');
        cWrap.style.display = 'flex';
        cWrap.style.gap = '0.5rem';
        var cIn = document.createElement('input');
        cIn.className = 'search-input';
        cIn.placeholder = t('couponPlaceholder');
        cIn.value = appliedCoupon ? appliedCoupon.code : '';
        var cBtn = el('button', 'btn', t('apply'));
        cBtn.type = 'button';
        var cMsg = el('div', '');
        cMsg.style.fontSize = '0.8rem';
        cBtn.addEventListener('click', function() {
          var code = (cIn.value || '').trim().toUpperCase();
          var found = (DATA.coupons || []).find(function(c) { return c.code.toUpperCase() === code; });
          if (found) { appliedCoupon = found; updateCartBadges(); renderCartBody(); }
          else { cMsg.textContent = t('couponBad'); }
        });
        cWrap.append(cIn, cBtn);
        body.append(cWrap, cMsg);
      }

      // Delivery zone
      var zSel = null;
      if (DATA.deliveryZones && DATA.deliveryZones.length) {
        var zField = el('div', 'field');
        zField.append(el('label', '', t('zone')));
        zSel = document.createElement('select');
        DATA.deliveryZones.forEach(function(z) {
          var opt = document.createElement('option');
          opt.value = z.id;
          opt.textContent = pick(z.nameAr, z.nameEn) + ' (' + (z.fee === 0 ? t('freeDelivery') : fmtMoney(z.fee)) + ')';
          if (z.id === selectedZoneId) opt.selected = true;
          zSel.append(opt);
        });
        zSel.addEventListener('change', function(e) {
          selectedZoneId = e.target.value;
          updateCartBadges();
          renderCartBody();
        });
        zField.append(zSel);
        body.append(zField);
      }

      // Payment method
      var pField = el('div', 'field');
      pField.append(el('label', '', t('payMethod')));
      var pSel = document.createElement('select');
      var payOpts = [];
      if (DATA.payments && DATA.payments.codEnabled) payOpts.push(t('cod'));
      if (DATA.payments && DATA.payments.bankTransferEnabled) payOpts.push(t('bank'));
      if (DATA.payments && DATA.payments.paypalMeUrl) payOpts.push(t('paypal'));
      if (DATA.payments && DATA.payments.cryptoWalletText) payOpts.push(t('crypto'));
      if (payOpts.length === 0) payOpts.push(t('cod'));
      payOpts.forEach(function(label) {
        var o = document.createElement('option');
        o.value = label;
        o.textContent = label;
        pSel.append(o);
      });
      pField.append(pSel);
      body.append(pField);

      // Customer info
      var fName = el('div', 'field');
      fName.append(el('label', '', t('name')));
      var inName = document.createElement('input');
      inName.required = true;
      fName.append(inName);

      var fPhone = el('div', 'field');
      fPhone.append(el('label', '', t('phone')));
      var inPhone = document.createElement('input');
      inPhone.type = 'tel';
      inPhone.required = true;
      fPhone.append(inPhone);

      var fAddr = el('div', 'field');
      fAddr.append(el('label', '', t('address')));
      var inAddr = document.createElement('input');
      fAddr.append(inAddr);

      var fNotes = el('div', 'field');
      fNotes.append(el('label', '', t('notes')));
      var inNotes = document.createElement('textarea');
      inNotes.rows = 2;
      fNotes.append(inNotes);

      body.append(fName, fPhone, fAddr, fNotes);

      // Totals summary
      var totals = calcTotals();
      var box = el('div', 'summary-box');
      function addSumRow(lbl, val, isTotal) {
        var r = el('div', isTotal ? 'summary-line summary-total' : 'summary-line');
        r.append(el('span', '', lbl), el('span', '', val));
        box.append(r);
      }
      addSumRow(t('subtotal'), fmtMoney(totals.subtotal));
      if (totals.discount > 0) addSumRow(t('discount'), '−' + fmtMoney(totals.discount));
      addSumRow(t('delivery'), totals.delivery === 0 ? t('freeDelivery') : fmtMoney(totals.delivery));
      addSumRow(t('total'), fmtMoney(totals.total), true);
      body.append(box);

      var errEl = el('div', '');
      errEl.style.color = '#ef4444';
      errEl.style.fontSize = '0.85rem';
      body.append(errEl);

      var waBtn = el('button', 'btn btn-primary', t('sendWa'));
      waBtn.type = 'button';
      waBtn.addEventListener('click', function() {
        if (!inName.value.trim() || !inPhone.value.trim()) {
          errEl.textContent = t('needName');
          return;
        }
        var zoneObj = (DATA.deliveryZones || []).find(function(z) { return z.id === selectedZoneId; });
        var lines = [
          '🛍️ *' + pick(DATA.nameAr, DATA.nameEn) + '*',
          '------------------------',
        ];
        cart.forEach(function(item, idx) {
          var vLabel = item.variantAr || item.variantEn ? ' (' + pick(item.variantAr, item.variantEn) + ')' : '';
          lines.push((idx + 1) + '. ' + pick(item.nameAr, item.nameEn) + vLabel + ' × ' + item.qty + ' = ' + fmtMoney(item.unitPrice * item.qty));
        });
        lines.push('------------------------');
        if (totals.discount > 0) lines.push(t('discount') + ': −' + fmtMoney(totals.discount));
        if (zoneObj) lines.push(t('zone') + ': ' + pick(zoneObj.nameAr, zoneObj.nameEn) + ' (' + fmtMoney(totals.delivery) + ')');
        lines.push('*' + t('total') + ': ' + fmtMoney(totals.total) + '*');
        lines.push(t('payMethod') + ': ' + pSel.value);
        lines.push('👤 ' + inName.value.trim() + ' | 📱 ' + inPhone.value.trim());
        if (inAddr.value.trim()) lines.push('📍 ' + inAddr.value.trim());
        if (inNotes.value.trim()) lines.push('📝 ' + inNotes.value.trim());

        var targetPhone = DATA.whatsappNumber || '';
        var url = 'https://wa.me/' + encodeURIComponent(targetPhone) + '?text=' + encodeURIComponent(lines.join('\\n'));
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      body.append(waBtn);
    }

    function renderAll() {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

      var ann = pick(DATA.announcementAr, DATA.announcementEn);
      var annEl = document.getElementById('announcement-bar');
      annEl.hidden = !ann;
      annEl.textContent = ann;

      var logoWrap = document.getElementById('brand-logo-wrap');
      logoWrap.replaceChildren();
      if (DATA.logoDataUrl) {
        var lImg = document.createElement('img');
        lImg.src = DATA.logoDataUrl;
        lImg.alt = pick(DATA.nameAr, DATA.nameEn);
        lImg.style.width = '100%';
        lImg.style.height = '100%';
        lImg.style.objectFit = 'cover';
        lImg.style.borderRadius = '11px';
        logoWrap.append(lImg);
      } else {
        logoWrap.textContent = (pick(DATA.nameAr, DATA.nameEn) || 'M').slice(0, 2);
      }

      document.getElementById('brand-title').textContent = pick(DATA.nameAr, DATA.nameEn);
      document.getElementById('hero-heading').textContent = pick(DATA.nameAr, DATA.nameEn);
      document.getElementById('hero-tagline').textContent = pick(DATA.taglineAr, DATA.taglineEn);

      var hb = pick(DATA.heroBadgeAr, DATA.heroBadgeEn);
      var hbEl = document.getElementById('hero-badge');
      hbEl.hidden = !hb;
      hbEl.textContent = hb;

      document.getElementById('lang-btn').textContent = t('switchLang');
      document.getElementById('search-input').placeholder = t('search');

      var foot = document.getElementById('footer-social');
      foot.textContent = pick(DATA.nameAr, DATA.nameEn) + (DATA.instagramHandle ? (' • @' + DATA.instagramHandle) : '');

      renderCategories();
      renderProducts();
      updateCartBadges();
    }

    renderAll();
  })();
  </script>
</body>
</html>`;
}
