import { useState } from 'react';
import type { DrugSearchResult } from './api/client';
import { DrugResults } from './components/DrugResults';
import { LocationBanner } from './components/LocationBanner';
import { SearchBar } from './components/SearchBar';
import { useGeolocation } from './hooks/useGeolocation';

export type Language = 'fr' | 'en';

export const TRANSLATIONS = {
  fr: {
    appName: "PharmFind",
    appSubtitle: "",
    tagline: "Découvrez les pharmacies à proximité avec les stocks et tarifs en temps réel à Niamey. Recherche textuelle ou vocale.",
    footerMsg: "✨ PharmFind — Votre localisateur de pharmacies de confiance à Niamey",
    footerSub: "Données issues du réseau de pharmacies partenaires · Tarifs en Franc CFA (XOF)",
    activeLoc: "Localisation active — pharmacies les plus proches",
    detectingLoc: "Détection de votre position en cours...",
    locError: "Géolocalisation indisponible.",
    retry: "Réessayer",
    searchPlaceholder: "Rechercher un médicament par son nom...",
    popularSearches: "Recherches fréquentes :",
    stockOnlyLabel: "En stock uniquement",
    sortByLabel: "Trier par :",
    sortByDistance: "Distance la plus proche",
    sortByPrice: "Prix le plus bas",
    filterTitle: "Filtres & Tri",
    maxDistance: "Distance max :",
    anyDistance: "Toutes distances",
  },
  en: {
    appName: "PharmFind",
    appSubtitle: "",
    tagline: "Discover nearby pharmacies with real-time stock and pricing in Niamey. Search by typing or voice commands.",
    footerMsg: "✨ PharmFind — Your trusted pharmacy locator in Niamey",
    footerSub: "Data sourced from verified pharmacy networks · Prices in CFA Franc (XOF)",
    activeLoc: "Location active — pharmacies nearest to you",
    detectingLoc: "Detecting your location...",
    locError: "Location unavailable.",
    retry: "Retry location",
    searchPlaceholder: "Search medicine by name...",
    popularSearches: "Popular searches:",
    stockOnlyLabel: "In stock only",
    sortByLabel: "Sort by:",
    sortByDistance: "Nearest distance",
    sortByPrice: "Lowest price",
    filterTitle: "Filters & Sorting",
    maxDistance: "Max distance:",
    anyDistance: "Any distance",
  }
};

function App() {
  const { status, position, error, request } = useGeolocation();
  const [selectedDrug, setSelectedDrug] = useState<DrugSearchResult | null>(null);
  const [lang, setLang] = useState<Language>('en'); // Default to English as requested
  
  // Advanced Filter/Sort State
  const [stockOnly, setStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'price'>('distance');
  const [maxDistance, setMaxDistance] = useState<number>(30); // in km

  const locationReady = status === 'ready' && position != null;
  const t = TRANSLATIONS[lang];

  const handleToggleLang = () => {
    setLang(prev => prev === 'fr' ? 'en' : 'fr');
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-slate-100 to-blue-50 text-slate-900 selection:bg-sky-500 selection:text-white">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-emerald-400 to-sky-500 text-lg font-bold shadow-md shadow-emerald-400/25 transition-transform duration-300 hover:scale-105">
              💊
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">{t.appName}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Toggle Button */}
            <button
              onClick={handleToggleLang}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-all duration-300 hover:bg-slate-50 active:scale-95 cursor-pointer"
              aria-label="Toggle language"
            >
              🌐 {lang === 'fr' ? 'EN' : 'FR'}
            </button>
          </div>
        </div>
      </header>

      {/* Ultra-Compact Dark Header Banner */}
      <section className="relative overflow-hidden bg-slate-950 py-9 text-white">
        {/* Ambient blurred graphics */}
        <div className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl"></div>
        <div className="absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"></div>
        
        <div className="relative mx-auto max-w-5xl px-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 select-none">
              <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse"></span>
              Niamey, Niger
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent leading-tight">
              {lang === 'fr' ? 'Trouvez vos médicaments' : 'Find your medicines'}
            </h1>
            <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-400 max-w-xl">
              {t.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="mx-auto max-w-5xl px-6 pb-12 relative">
        {/* Floating Search Hub Overlapping Hero */}
        <div className="relative -mt-6.5 z-40">
          <SearchBar onSelectDrug={setSelectedDrug} lang={lang} />
        </div>

        {/* Location GPS Sweep Card */}
        <div className="mt-6 z-10">
          <LocationBanner
            status={status}
            error={error}
            lat={position?.lat}
            lon={position?.lon}
            onRetry={request}
            lang={lang}
          />
        </div>

        {/* Filters and Sorting (Visible only when a drug is selected) */}
        {selectedDrug && (
          <div className="glass mt-6 rounded-2xl p-5 shadow-glow transition-all duration-300">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              ⚙️ {t.filterTitle}
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-6">
                {/* Stock Toggle */}
                <label className="relative flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={stockOnly}
                    onChange={(e) => setStockOnly(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="h-5 w-9 rounded-full bg-slate-200 after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-emerald-500 peer-checked:after:translate-x-full peer-focus:outline-hidden"></div>
                  <span className="text-sm font-semibold text-slate-700">{t.stockOnlyLabel}</span>
                </label>

                {/* Distance range selector */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-700">{t.maxDistance}</span>
                  <select
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(Number(e.target.value))}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none shadow-xs transition-all hover:bg-slate-50 cursor-pointer"
                  >
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                    <option value={20}>20 km</option>
                    <option value={30}>{t.anyDistance}</option>
                  </select>
                </div>
              </div>

              {/* Sorting selectors */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700">{t.sortByLabel}</span>
                <div className="flex rounded-xl bg-slate-100 p-0.5 border border-slate-200/50">
                  <button
                    onClick={() => setSortBy('distance')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      sortBy === 'distance'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    📍 {t.sortByDistance}
                  </button>
                  <button
                    onClick={() => setSortBy('price')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      sortBy === 'price'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    💵 {t.sortByPrice}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <DrugResults
          drug={selectedDrug}
          position={position}
          locationReady={locationReady}
          lang={lang}
          stockOnly={stockOnly}
          sortBy={sortBy}
          maxDistance={maxDistance}
        />
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 bg-white py-12 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-3xl px-6">
          <p className="font-bold text-slate-800 text-sm">{t.footerMsg}</p>
          <p className="mt-2 text-slate-500 font-medium">{t.footerSub}</p>
          <p className="mt-6 text-[10px] text-slate-400">© 2026 PharmFind · République du Niger</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
