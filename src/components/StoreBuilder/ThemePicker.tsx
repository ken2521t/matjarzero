import { Lock } from 'lucide-react';
import { tBi } from '../../lib/i18n';
import { STORE_THEME_LIST } from '../../lib/themes';
import type { ThemeId, UiLang } from '../../types/store';

interface ThemePickerProps {
  lang: UiLang;
  selectedTheme: ThemeId;
  isPro: boolean;
  onSelectTheme: (id: ThemeId) => void;
}

export function ThemePicker({
  lang,
  selectedTheme,
  isPro,
  onSelectTheme,
}: ThemePickerProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
        gap: '0.7rem',
      }}
    >
      {STORE_THEME_LIST.map((theme) => {
        const active = selectedTheme === theme.id;
        const locked = theme.isPro && !isPro;

        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onSelectTheme(theme.id)}
            style={{
              textAlign: 'start',
              padding: '0.8rem',
              borderRadius: '14px',
              cursor: 'pointer',
              background: theme.bg,
              color: theme.text,
              border: active
                ? `2px solid ${theme.accent}`
                : `1px solid ${theme.border}`,
              boxShadow: active ? `0 0 0 3px color-mix(in srgb, ${theme.accent} 25%, transparent)` : 'none',
              display: 'grid',
              gap: '0.45rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
              <span
                className="swatch-badge"
                style={{ '--swatch-bg': theme.accent } as React.CSSProperties}
              >
                {active ? tBi(lang, 'مختار', 'Active') : locked ? 'PRO' : tBi(lang, 'مجاني', 'Free')}
              </span>
              {locked && <Lock size={14} color={theme.accent} aria-label="Pro theme preview" />}
            </div>
            <strong style={{ fontSize: '0.9rem' }}>
              {tBi(lang, theme.nameAr, theme.nameEn)}
            </strong>
            <span style={{ fontSize: '0.74rem', color: theme.muted }}>
              {tBi(lang, theme.nicheAr, theme.nicheEn)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
