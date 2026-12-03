import { useEffect, useState } from 'react';
import { AgencyHub } from './components/AgencyHub/AgencyHub';
import { HeroBanner } from './components/HeroBanner';
import { InvoiceStudio } from './components/InvoiceStudio/InvoiceStudio';
import { Navbar, type WorkspaceView } from './components/Navbar';
import { QRPrintStudio } from './components/QRPrintStudio/QRPrintStudio';
import { BuilderWorkspace } from './components/StoreBuilder/BuilderWorkspace';
import { UpgradeModal } from './components/UpgradeModal';
import { MONETIZATION } from './config/monetization';
import { getEffectiveTier, loadSavedLicense } from './lib/cryptoLicense';
import { tBi } from './lib/i18n';
import {
  createStoreFromPreset,
  loadActiveStoreId,
  loadStores,
  saveActiveStoreId,
  saveStores,
} from './lib/storage';
import type { ColorSchemePref, LicenseRecord, StoreProject, UiLang } from './types/store';

function readInitialColorScheme(): ColorSchemePref {
  try {
    const val = localStorage.getItem('mz_color_scheme');
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // ignore
  }
  return 'system';
}

function applyColorSchemeMeta(pref: ColorSchemePref) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = pref === 'system' ? 'light dark' : pref;
  }
  try {
    if (pref === 'system') localStorage.removeItem('mz_color_scheme');
    else localStorage.setItem('mz_color_scheme', pref);
  } catch {
    // ignore
  }
}

export function App() {
  const [lang, setLang] = useState<UiLang>(() => {
    try {
      return localStorage.getItem('mz_ui_lang') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [colorScheme, setColorScheme] = useState<ColorSchemePref>(readInitialColorScheme);
  const [activeView, setActiveView] = useState<WorkspaceView>('builder');
  const [stores, setStores] = useState<StoreProject[]>(() => loadStores());
  const [activeStoreId, setActiveStoreId] = useState<string>(() =>
    loadActiveStoreId(loadStores())
  );
  const [license, setLicense] = useState<LicenseRecord | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const tier = getEffectiveTier(license);
  const isPro = tier === 'PRO' || tier === 'AGENCY';

  const activeStore = stores.find((s) => s.id === activeStoreId) ?? stores[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('mz_ui_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    applyColorSchemeMeta(colorScheme);
  }, [colorScheme]);

  // Cross-tab color scheme sync per modern-web-guidance `dark-mode-toggle`
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'mz_color_scheme') {
        setColorScheme(
          e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system'
        );
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    void loadSavedLicense().then(setLicense);
  }, []);

  // Optional AdSense script loader (only runs when owner sets a real ca-pub-... ID)
  useEffect(() => {
    const pubId = MONETIZATION.adsenseClientId.trim();
    if (!/^ca-pub-\d+$/.test(pubId)) return;
    if (document.querySelector('script[data-mz-adsense]')) return;
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.setAttribute('data-mz-adsense', 'true');
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`;
    document.head.appendChild(s);
  }, []);

  function cycleColorScheme() {
    setColorScheme((prev) =>
      prev === 'system' ? 'light' : prev === 'light' ? 'dark' : 'system'
    );
  }

  function updateActiveStore(updated: StoreProject) {
    const next = stores.map((s) => (s.id === updated.id ? updated : s));
    setStores(next);
    saveStores(next);
  }

  function loadDemoIntoActive(preset: 'coffee' | 'oud' | 'digital') {
    const template = createStoreFromPreset(preset);
    const updated: StoreProject = { ...template, id: activeStore.id };
    updateActiveStore(updated);
    setActiveView('builder');
  }

  function handleCreateStore(nextStore: StoreProject) {
    const next = [...stores, nextStore];
    setStores(next);
    saveStores(next);
    setActiveStoreId(nextStore.id);
    saveActiveStoreId(nextStore.id);
    setActiveView('builder');
  }

  function handleDeleteStore(id: string) {
    if (stores.length <= 1) return;
    const next = stores.filter((s) => s.id !== id);
    setStores(next);
    saveStores(next);
    if (activeStoreId === id) {
      setActiveStoreId(next[0].id);
      saveActiveStoreId(next[0].id);
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        colorScheme={colorScheme}
        onCycleColorScheme={cycleColorScheme}
        activeView={activeView}
        onChangeView={setActiveView}
        tier={tier}
        onOpenUpgrade={() => setUpgradeOpen(true)}
      />

      <main className="container" style={{ flex: 1 }}>
        {activeView === 'builder' && (
          <HeroBanner
            lang={lang}
            tier={tier}
            onLoadPreset={loadDemoIntoActive}
            onOpenUpgrade={() => setUpgradeOpen(true)}
          />
        )}

        {activeView === 'builder' && activeStore && (
          <BuilderWorkspace
            lang={lang}
            store={activeStore}
            isPro={isPro}
            onUpdateStore={updateActiveStore}
            onOpenUpgrade={() => setUpgradeOpen(true)}
            onJumpToQr={() => setActiveView('qr')}
          />
        )}

        {activeView === 'qr' && activeStore && (
          <div style={{ paddingTop: '1.25rem' }}>
            <QRPrintStudio
              lang={lang}
              store={activeStore}
              isPro={isPro}
              onOpenUpgrade={() => setUpgradeOpen(true)}
            />
          </div>
        )}

        {activeView === 'invoice' && (
          <div style={{ paddingTop: '1.25rem' }}>
            <InvoiceStudio lang={lang} />
          </div>
        )}

        {activeView === 'agency' && (
          <div style={{ paddingTop: '1.25rem' }}>
            <AgencyHub
              lang={lang}
              stores={stores}
              activeStoreId={activeStore.id}
              isPro={isPro}
              onSelectStore={(id) => {
                setActiveStoreId(id);
                saveActiveStoreId(id);
                setActiveView('builder');
              }}
              onCreateStore={handleCreateStore}
              onDeleteStore={handleDeleteStore}
              onOpenUpgrade={() => setUpgradeOpen(true)}
            />
          </div>
        )}
      </main>

      <footer
        className="no-print"
        style={{
          borderTop: '1px solid var(--border)',
          padding: '1.1rem 1rem',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--muted)',
        }}
      >
        {tBi(
          lang,
          'MatjarZero (متجر زيرو) — جميع البيانات تُعالج محلياً داخل متصفحك بدون رفع أي ملفات أو رسوم شهرية.',
          'MatjarZero — 100% Client-Side Commerce Engine. Your files & store data never leave your browser.'
        )}
      </footer>

      <UpgradeModal
        open={upgradeOpen}
        lang={lang}
        license={license}
        onClose={() => setUpgradeOpen(false)}
        onLicenseChanged={setLicense}
      />
    </div>
  );
}
export default App;
