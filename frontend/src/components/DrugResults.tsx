import { useQuery } from '@tanstack/react-query';
import { getAvailability, type DrugSearchResult, type AvailabilityItem } from '../api/client';
import type { GeoPosition } from '../hooks/useGeolocation';
import { PharmacyCard } from './PharmacyCard';
import type { Language } from '../App';

interface DrugResultsProps {
  drug: DrugSearchResult | null;
  position: GeoPosition | null;
  locationReady: boolean;
  lang?: Language;
  stockOnly?: boolean;
  sortBy?: 'distance' | 'price';
  maxDistance?: number;
}

export function DrugResults({
  drug,
  position,
  locationReady,
  lang = 'fr',
  stockOnly = false,
  sortBy = 'distance',
  maxDistance = 30,
}: DrugResultsProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['availability', drug?.id, position?.lat, position?.lon],
    queryFn: () => getAvailability(drug!.id, position!.lat, position!.lon),
    enabled: !!drug && !!position && locationReady,
  });

  // Render a premium empty-state when no drug is selected yet
  if (!drug) {
    return (
      <div className="mt-16 flex flex-col items-center text-center max-w-md mx-auto animate-in fade-in duration-700">
        <div className="relative mb-6">
          {/* Animated pulsing glow backdrop */}
          <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-xl scale-125 animate-pulse"></div>
          <svg
            className="relative h-28 w-28 text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <h3 className="text-xl font-extrabold text-slate-800">
          {lang === 'fr' ? 'Recherchez un médicament' : 'Search for a medicine'}
        </h3>
        <p className="mt-2 text-sm font-medium text-slate-500 leading-relaxed">
          {lang === 'fr'
            ? 'Entrez le nom d’un produit ou utilisez la recherche vocale pour localiser instantanément les pharmacies en stock à Niamey.'
            : 'Enter a medication name or use voice search to instantly locate active pharmacies with available stock in Niamey.'}
        </p>
      </div>
    );
  }

  if (!locationReady || !position) {
    return (
      <section className="glass mt-8 rounded-2xl p-8 text-center shadow-glow border border-slate-200/80">
        <h3 className="font-extrabold text-xl text-slate-900 leading-snug">{drug.designation}</h3>
        <p className="mt-3 text-sm font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">
          {lang === 'fr'
            ? 'Veuillez activer la localisation pour obtenir les pharmacies les plus proches et calculer leurs distances.'
            : 'Please enable location permissions to retrieve nearby pharmacy stock and compute precise distances.'}
        </p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="mt-10 max-w-xl mx-auto text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-sky-500"></div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{drug.designation}</h3>
            <p className="mt-1 text-xs font-semibold text-slate-500 uppercase tracking-widest animate-pulse">
              {lang === 'fr' ? 'Chargement des pharmacies...' : 'Locating pharmacies...'}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs backdrop-blur-xs text-rose-800">
        <p className="font-extrabold text-sm flex items-center gap-2">
          ❌ {lang === 'fr' ? 'Erreur de chargement' : 'Could not load availability'}
        </p>
        <p className="mt-1 text-xs font-medium text-rose-600">{(error as Error).message}</p>
      </section>
    );
  }

  // Get active price value for sorting
  const getActivePrice = (item: AvailabilityItem): number => {
    return (
      item.inventory.public_price_ttc ??
      item.inventory.indicative_price_cfa ??
      item.inventory.reference_price ??
      Infinity
    );
  };

  // Client-side filtering & sorting
  let filteredResults = [...(data?.results || [])];

  // 1. Stock Filter
  if (stockOnly) {
    filteredResults = filteredResults.filter(
      (item) => item.inventory.stock_status === 'in_stock'
    );
  }

  // 2. Distance Filter
  if (maxDistance < 30) {
    filteredResults = filteredResults.filter(
      (item) => item.pharmacy.distance_km <= maxDistance
    );
  }

  // 3. Sorting
  filteredResults.sort((a, b) => {
    if (sortBy === 'price') {
      const priceA = getActivePrice(a);
      const priceB = getActivePrice(b);
      if (priceA !== priceB) return priceA - priceB;
    }
    // Default to distance ascending
    return a.pharmacy.distance_km - b.pharmacy.distance_km;
  });

  if (!filteredResults.length) {
    return (
      <section className="mt-8 text-center glass rounded-2xl p-8 border border-slate-200/80">
        <h3 className="font-extrabold text-xl text-slate-900">{data?.drug_designation}</h3>
        <p className="mt-3 text-sm font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">
          {lang === 'fr'
            ? 'Aucune pharmacie ne correspond à vos filtres sélectionnés pour ce médicament. Essayez d’ajuster la distance maximale.'
            : 'No pharmacies matched your current filters for this medicine. Try adjusting the maximum range or enabling out-of-stock items.'}
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 animate-in fade-in duration-300">
      <header className="mb-6 border-b border-slate-200 pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
            {lang === 'fr' ? 'Résultats trouvés' : 'Results Found'}
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-900">
            {data?.drug_designation}
          </h2>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            {filteredResults.length} {lang === 'fr' ? 'pharmacies correspondantes' : 'matching pharmacies'} · sorted by{' '}
            {sortBy === 'price'
              ? lang === 'fr'
                ? 'prix'
                : 'price'
              : lang === 'fr'
              ? 'distance'
              : 'distance'}
          </p>
        </div>
      </header>

      {/* Grid List of Pharmacies */}
      <ul className="grid gap-6 md:grid-cols-2">
        {filteredResults.map((item) => (
          <li key={item.pharmacy.id}>
            <PharmacyCard item={item} lang={lang} />
          </li>
        ))}
      </ul>
    </section>
  );
}
