import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchDrugs, getPopularDrugs, type DrugSearchResult } from '../api/client';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { TRANSLATIONS } from '../App';
import type { Language } from '../App';

interface SearchBarProps {
  onSelectDrug: (drug: DrugSearchResult) => void;
  disabled?: boolean;
  lang?: Language;
}

export function SearchBar({ onSelectDrug, disabled, lang = 'fr' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { listening, supported, error: voiceError, start, stop } = useSpeechRecognition();
  
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: suggestions = [], isFetching } = useQuery({
    queryKey: ['drug-search', debounced],
    queryFn: () => searchDrugs(debounced),
    enabled: debounced.length >= 2,
    staleTime: 30_000,
  });

  const { data: popularMeds = [] } = useQuery({
    queryKey: ['popular-drugs'],
    queryFn: () => getPopularDrugs(5),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 2,
  });

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (drug: DrugSearchResult) => {
    setQuery(drug.designation);
    setOpen(false);
    onSelectDrug(drug);
  };

  const handleVoice = () => {
    if (listening) {
      stop();
      return;
    }
    start((transcript) => {
      setQuery(transcript);
      setOpen(true);
      if (transcript.length >= 2) {
        searchDrugs(transcript).then((results) => {
          if (results[0]) handleSelect(results[0]);
        });
      }
    });
  };

  const handlePopularClick = (name: string) => {
    setQuery(name);
    setOpen(true);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* High-Fidelity Highlighted Search Input Wrapper */}
      <div className="flex items-center overflow-hidden rounded-2xl bg-white border-2 border-slate-200/90 shadow-xl shadow-sky-500/5 transition-all duration-300 hover:border-sky-400/50 hover:shadow-2xl hover:shadow-sky-500/8 focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-500/10">
        <div className="flex pl-6 pr-3.5 text-sky-600 select-none">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          disabled={disabled}
          placeholder={t.searchPlaceholder}
          className="w-full bg-transparent py-5 pr-4 text-base font-semibold text-slate-900 outline-hidden placeholder:text-slate-400 disabled:opacity-50"
          aria-label="Search medicine"
          autoComplete="off"
        />
        
        {supported && (
          <button
            type="button"
            onClick={handleVoice}
            disabled={disabled}
            title={listening ? 'Stop listening' : 'Search by voice'}
            className={`flex h-14 items-center justify-center border-l border-slate-200/60 px-5 transition-all duration-300 shrink-0 cursor-pointer ${
              listening
                ? 'bg-linear-to-r from-red-500 to-rose-600 text-white shadow-inner'
                : 'text-slate-500 hover:bg-slate-50 hover:text-sky-600'
            }`}
            aria-pressed={listening}
          >
            {listening ? (
              // Bouncing Soundwave / Voice Equalizer
              <div className="soundwave-container" aria-label="Listening active">
                <span className="soundwave-bar"></span>
                <span className="soundwave-bar"></span>
                <span className="soundwave-bar"></span>
                <span className="soundwave-bar"></span>
                <span className="soundwave-bar"></span>
              </div>
            ) : (
              <MicIcon />
            )}
          </button>
        )}
      </div>

      {voiceError && (
        <p className="mt-2 text-xs font-bold text-rose-600 px-1">⚠️ {voiceError}</p>
      )}

      {/* Popular quick-pill suggestions */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2 px-1">
        <span className="text-xs font-semibold text-slate-500">{t.popularSearches}</span>
        {popularMeds.map((med) => (
          <button
            key={med}
            type="button"
            onClick={() => handlePopularClick(med)}
            className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-medium text-slate-600 shadow-sm transition-all duration-300 hover:border-sky-400 hover:bg-sky-50/20 hover:text-sky-600 cursor-pointer"
          >
            {med}
          </button>
        ))}
      </div>

      {/* Suggestion Dropdown List */}
      {open && debounced.length >= 2 && (
        <ul
          className="glass absolute z-50 mt-2 max-h-72 w-full overflow-auto rounded-2xl py-1.5 shadow-xl border border-slate-200/80 animate-in fade-in slide-in-from-top-1 duration-200"
          role="listbox"
        >
          {isFetching && (
            <li className="flex items-center gap-2.5 px-6 py-4 text-sm font-semibold text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sky-500"></span>
              {lang === 'fr' ? 'Recherche en cours...' : 'Searching medications...'}
            </li>
          )}
          {!isFetching && suggestions.length === 0 && (
            <li className="px-6 py-4 text-sm font-medium text-slate-500">
              ❌ {lang === 'fr' ? 'Aucun médicament trouvé' : 'No medicines found'}
            </li>
          )}
          {suggestions.map((drug) => (
            <li key={drug.id}>
              <button
                type="button"
                role="option"
                className="w-full px-6 py-3.5 text-left transition-colors hover:bg-slate-50 flex items-center justify-between gap-4 cursor-pointer"
                onClick={() => handleSelect(drug)}
              >
                <div>
                  <span className="block font-bold text-slate-900 leading-tight">
                    {drug.designation}
                  </span>
                  <span className="mt-0.5 inline-block text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                    {drug.source}
                  </span>
                </div>
                {drug.prix_cfa != null && (
                  <span className="shrink-0 text-sm font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl shadow-xs">
                    {formatCfa(drug.prix_cfa)}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatCfa(n: number) {
  return `${Math.round(n).toLocaleString('fr-FR')} CFA`;
}

function MicIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  );
}
