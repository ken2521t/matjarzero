/**
 * Owner Monetization & Payout Configuration
 *
 * Edit these values with your own payment links, crypto wallets, and WhatsApp sales number
 * (or generate a ready replacement using `owner-private/owner-console.html`).
 */
export interface MonetizationConfig {
  brandName: string;
  brandNameAr: string;
  proPriceUsd: number;
  proComparePriceUsd: number;
  agencyPriceUsd: number;
  agencyComparePriceUsd: number;
  /** Free-to-create checkout links (0 monthly subscription): Payhip, Gumroad, LemonSqueezy, or PayPal.me */
  paypalProUrl: string;
  paypalAgencyUrl: string;
  digitalStoreProUrl: string;
  digitalStoreAgencyUrl: string;
  /** Direct Crypto payout addresses (optional — leave empty to hide a network) */
  cryptoWallets: {
    usdtTrc20: string;
    usdtBep20: string;
    ton: string;
    btc: string;
  };
  /** Owner contact channels to verify receipts / local transfers (CliQ, InstaPay, ZainCash) and issue keys */
  salesWhatsapp: string;
  salesTelegram: string;
  salesEmail: string;
  localTransferHintAr: string;
  localTransferHintEn: string;
  /** Optional Google AdSense client ID (e.g. 'ca-pub-xxxxxxxxxxxxxxxx'). Dormant while empty. */
  adsenseClientId: string;
}

export const MONETIZATION: MonetizationConfig = {
  brandName: 'MatjarZero',
  brandNameAr: 'متجر زيرو',
  proPriceUsd: 19,
  proComparePriceUsd: 49,
  agencyPriceUsd: 59,
  agencyComparePriceUsd: 149,
  paypalProUrl: 'https://paypal.me/YOUR_USERNAME/19',
  paypalAgencyUrl: 'https://paypal.me/YOUR_USERNAME/59',
  digitalStoreProUrl: 'https://payhip.com/',
  digitalStoreAgencyUrl: 'https://payhip.com/',
  cryptoWallets: {
    usdtTrc20: 'SET_YOUR_USDT_TRC20_ADDRESS_IN_CONFIG',
    usdtBep20: 'SET_YOUR_USDT_BEP20_ADDRESS_IN_CONFIG',
    ton: 'SET_YOUR_TON_ADDRESS_IN_CONFIG',
    btc: '',
  },
  salesWhatsapp: '962700000000',
  salesTelegram: 'your_telegram_handle',
  salesEmail: 'sales@example.com',
  localTransferHintAr:
    'تحويل محلي فوري (CliQ / زين كاش / InstaPay / فودافون كاش / تحويل بنكي) — تواصل عبر واتساب لاستلام بيانات التحويل ومفتاح التفعيل فوراً.',
  localTransferHintEn:
    'Local instant transfer (CliQ / ZainCash / InstaPay / Vodafone Cash / Bank) — message on WhatsApp to receive transfer details and your instant license key.',
  adsenseClientId: '',
};

/** Helper to check if a payment destination has been configured by the site owner */
export function isPlaceholderValue(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('YOUR_USERNAME') ||
    trimmed.includes('SET_YOUR_') ||
    trimmed === '962700000000' ||
    trimmed === 'your_telegram_handle' ||
    trimmed === 'https://payhip.com/' ||
    trimmed === 'sales@example.com'
  );
}
