import {
  Briefcase,
  Crown,
  FileText,
  Globe,
  Monitor,
  Moon,
  QrCode,
  Sparkles,
  Store,
  Sun,
} from 'lucide-react';
import { tBi } from '../lib/i18n';
import type { ColorSchemePref, LicenseTier, UiLang } from '../types/store';

export type WorkspaceView = 'builder' | 'qr' | 'invoice' | 'agency';

interface NavbarProps {
  lang: UiLang;
  onToggleLang: () => void;
  colorScheme: ColorSchemePref;
  onCycleColorScheme: () => void;
  activeView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
  tier: LicenseTier;
  onOpenUpgrade: () => void;
}

export function Navbar({
  lang,
  onToggleLang,
  colorScheme,
  onCycleColorScheme,
  activeView,
  onChangeView,
  tier,
  onOpenUpgrade,
}: NavbarProps) {
  const navItems: Array<{
    id: WorkspaceView;
    labelAr: string;
    labelEn: string;
    Icon: typeof Store;
  }> = [
    { id: 'builder', labelAr: 'منشئ المتاجر', labelEn: 'Store Builder', Icon: Store },
    { id: 'qr', labelAr: 'بطاقات QR للطباعة', labelEn: 'QR Print Studio', Icon: QrCode },
    { id: 'invoice', labelAr: 'الفواتير والتفقيط', labelEn: 'Invoice & Tafqeet', Icon: FileText },
    { id: 'agency', labelAr: 'إدارة المشاريع والربح', labelEn: 'Agency Hub', Icon: Briefcase },
  ];

  const schemeIcon =
    colorScheme === 'dark' ? (
      <Moon size={16} />
    ) : colorScheme === 'light' ? (
      <Sun size={16} />
    ) : (
      <Monitor size={16} />
    );

  const schemeLabel =
    colorScheme === 'dark'
      ? tBi(lang, 'داكن', 'Dark')
      : colorScheme === 'light'
        ? tBi(lang, 'فاتح', 'Light')
        : tBi(lang, 'تلقائي', 'System');

  return (
    <header className="top-nav no-print">
      <div className="container top-nav-inner">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <Sparkles size={20} />
          </div>
          <div>
            <span>{tBi(lang, 'متجر زيرو', 'MatjarZero')}</span>
            <span
              style={{
                display: 'block',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: 'var(--muted)',
              }}
            >
              {tBi(lang, 'بدون اشتراك شهري • 100% بالمتصفح', 'Zero-Fee Commerce Studio')}
            </span>
          </div>
        </div>

        <nav className="nav-links" aria-label={tBi(lang, 'أدوات المنصة', 'Workspace Studios')}>
          {navItems.map(({ id, labelAr, labelEn, Icon }) => (
            <button
              key={id}
              type="button"
              className="nav-pill"
              aria-current={activeView === id ? 'page' : undefined}
              onClick={() => onChangeView(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{tBi(lang, labelAr, labelEn)}</span>
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onCycleColorScheme}
            title={tBi(lang, 'تبديل المظهر (تلقائي / فاتح / داكن)', 'Cycle theme (System / Light / Dark)')}
            aria-label={tBi(lang, `المظهر الحالي: ${schemeLabel}`, `Current theme: ${schemeLabel}`)}
          >
            {schemeIcon}
            <span>{schemeLabel}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onToggleLang}
            aria-label={tBi(lang, 'تغيير اللغة للإنجليزية', 'Switch language to Arabic')}
          >
            <Globe size={15} aria-hidden="true" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          <button
            type="button"
            className={tier === 'FREE' ? 'btn btn-sm btn-gold' : 'btn btn-sm btn-primary'}
            onClick={onOpenUpgrade}
          >
            <Crown size={15} aria-hidden="true" />
            <span>
              {tier === 'FREE'
                ? tBi(lang, 'ترقية لـ Pro', 'Upgrade Pro')
                : tier === 'AGENCY'
                  ? tBi(lang, 'نسخة الوكالات ✓', 'AGENCY ✓')
                  : tBi(lang, 'نسخة Pro ✓', 'PRO ✓')}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
