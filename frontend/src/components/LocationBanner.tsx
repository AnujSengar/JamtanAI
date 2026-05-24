import type { Language } from '../App';
import { TRANSLATIONS } from '../App';

interface LocationBannerProps {
  status: 'idle' | 'loading' | 'ready' | 'denied' | 'error';
  error: string | null;
  lat?: number;
  lon?: number;
  onRetry: () => void;
  lang?: Language;
}

export function LocationBanner({ status, error, lat, lon, onRetry, lang = 'fr' }: LocationBannerProps) {
  const t = TRANSLATIONS[lang];

  if (status === 'ready' && lat != null && lon != null) {
    return (
      <div className="glass-emerald flex items-center justify-between gap-2 rounded-xl p-2 shadow-xs backdrop-blur-xs transition-all duration-300">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <p className="text-xs font-semibold text-slate-700">
            {t.activeLoc}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <span className="inline-flex items-center rounded-md bg-slate-100 border border-slate-200/80 px-1.5 py-0 text-[9px] font-mono font-bold text-slate-600">
            {lat.toFixed(4)}°
          </span>
          <span className="inline-flex items-center rounded-md bg-slate-100 border border-slate-200/80 px-1.5 py-0 text-[9px] font-mono font-bold text-slate-600">
            {lon.toFixed(4)}°
          </span>
        </div>
      </div>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="glass flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl p-6 shadow-glow transition-all duration-300">
        <div className="flex items-center gap-4">
          {/* Circular Radar Scanner */}
          <div className="radar-container shrink-0">
            <div className="radar-sweep"></div>
            {/* Pulsing simulated satellite blips */}
            <div className="radar-blip" style={{ top: '25%', left: '60%' }}></div>
            <div className="radar-blip" style={{ top: '65%', left: '30%', animationDelay: '0.5s' }}></div>
          </div>
          <div>
            <h4 className="text-base font-extrabold text-slate-900 leading-tight">
              {lang === 'fr' ? 'Recherche GPS en cours' : 'Searching GPS Signal'}
            </h4>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {t.detectingLoc}
            </p>
          </div>
        </div>
        <div className="flex h-2 w-24 overflow-hidden rounded-full bg-slate-100 border border-slate-200/40">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-emerald-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs backdrop-blur-xs">
      <div className="flex items-start gap-3">
        <span className="text-xl leading-none">⚠️</span>
        <div>
          <p className="text-sm font-bold text-amber-900">{lang === 'fr' ? 'Localisation par défaut' : 'Default Location Mode'}</p>
          <p className="mt-0.5 text-xs text-amber-700 font-medium">
            {error ?? t.locError} {lang === 'fr' ? 'Affichage des résultats pour le centre de Niamey.' : 'Showing results for central Niamey.'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 shadow-sm transition-all hover:bg-amber-50 active:scale-95 cursor-pointer"
      >
        🔄 {t.retry}
      </button>
    </div>
  );
}
