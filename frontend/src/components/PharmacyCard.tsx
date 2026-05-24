import type { AvailabilityItem } from '../api/client';
import type { Language } from '../App';

interface PharmacyCardProps {
  item: AvailabilityItem;
  lang?: Language;
}

export function PharmacyCard({ item, lang = 'fr' }: PharmacyCardProps) {
  const { pharmacy, inventory, rank } = item;
  const status = inventory.stock_status;
  const hasCoordinates = pharmacy.latitude != null && pharmacy.longitude != null;

  // Formatting helper for currency
  const formatCfa = (n: number) => {
    return `${Math.round(n).toLocaleString('fr-FR')} CFA`;
  };

  // Helper to compute saving/difference if applicable
  const getPriceDifference = () => {
    if (inventory.public_price_ttc != null && inventory.reference_price != null) {
      const diff = inventory.public_price_ttc - inventory.reference_price;
      const pct = Math.round((diff / inventory.reference_price) * 100);
      if (diff < 0) {
        return {
          type: 'saving',
          text: lang === 'fr' ? `Économie de ${Math.abs(pct)}%` : `${Math.abs(pct)}% below reference`,
        };
      } else if (diff > 0) {
        return {
          type: 'markup',
          text: lang === 'fr' ? `Majoration de ${pct}%` : `${pct}% above reference`,
        };
      }
    }
    return null;
  };

  const diffInfo = getPriceDifference();

  return (
    <article className="glass group rounded-3xl p-6 shadow-glow shadow-glow-hover flex flex-col justify-between h-full border border-slate-200/80 transition-all duration-300">
      <div>
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/10 text-xs font-black text-sky-600 border border-sky-500/15">
              #{rank}
            </span>
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
              📍 {pharmacy.distance_km.toFixed(1)} km
            </span>
          </div>
          <StockBadge status={status} stock={inventory.current_stock} lang={lang} />
        </div>

        {/* Pharmacy Details */}
        <div className="mt-4">
          <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-sky-600 transition-colors duration-300">
            {pharmacy.name}
          </h3>
          {pharmacy.address && (
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500 flex items-start gap-2">
              <span className="text-slate-400 select-none">📍</span>
              {pharmacy.address}
            </p>
          )}
          {pharmacy.city && (
            <p className="mt-1 text-xs font-bold text-slate-400 uppercase tracking-widest px-6">
              {pharmacy.city}
            </p>
          )}
        </div>

        {/* Price Detail Grid */}
        <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50/80 border border-slate-200/40 p-4 sm:grid-cols-2">
          {inventory.public_price_ttc != null && (
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {lang === 'fr' ? 'Prix public' : 'Public price'}
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-lg font-black text-slate-900">
                  {formatCfa(inventory.public_price_ttc)}
                </span>
              </div>
              {diffInfo && (
                <span
                  className={`mt-1 inline-block text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm ${
                    diffInfo.type === 'saving'
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      : 'bg-amber-50 text-amber-600 border border-amber-100'
                  }`}
                >
                  {diffInfo.text}
                </span>
              )}
            </div>
          )}

          {inventory.reference_price != null && (
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {lang === 'fr' ? 'Prix de référence' : 'Reference price'}
              </span>
              <dd className="mt-0.5 text-base font-extrabold text-slate-500">
                {formatCfa(inventory.reference_price)}
              </dd>
            </div>
          )}

          {inventory.indicative_price_cfa != null && status === 'no_seed_data' && (
            <div className="col-span-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {lang === 'fr' ? 'Prix indicatif (Catalogue)' : 'Catalog price (Indicative)'}
              </span>
              <dd className="mt-0.5 text-base font-extrabold text-slate-500">
                {formatCfa(inventory.indicative_price_cfa)}
              </dd>
            </div>
          )}

          {inventory.expiry_date && (
            <div className="col-span-2 border-t border-slate-200/40 pt-2.5 mt-1.5 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {lang === 'fr' ? 'Date d’expiration' : 'Expiry date'}
              </span>
              <span className="text-xs font-bold text-slate-700">
                📅 {formatDate(inventory.expiry_date)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="mt-6 pt-4 border-t border-slate-200/50 flex flex-wrap gap-2.5">
        {pharmacy.phone && (
          <a
            href={`tel:${pharmacy.phone.replace(/\s/g, '')}`}
            className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-50 border border-sky-100 px-4 py-2.5 text-xs font-extrabold text-sky-600 transition-colors hover:bg-sky-100/50 cursor-pointer text-center"
          >
            📞 {pharmacy.phone}
          </a>
        )}

        {hasCoordinates && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${pharmacy.latitude},${pharmacy.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-900 px-4 py-2.5 text-xs font-extrabold text-white transition-all hover:bg-slate-800 cursor-pointer text-center"
          >
            🗺️ {lang === 'fr' ? 'Y aller (GPS)' : 'Navigate (GPS)'}
          </a>
        )}
      </div>

      {/* Warning/Alert Pill if no inventory seed */}
      {status === 'no_seed_data' && (
        <p className="mt-4 rounded-xl border border-amber-200/50 bg-amber-50/50 px-3.5 py-2 text-[10px] leading-relaxed font-semibold text-amber-700">
          ⚠️ {lang === 'fr' 
            ? 'Stock non mis à jour récemment. Veuillez appeler la pharmacie pour confirmer la disponibilité.'
            : 'Inventory not recently reported. Please confirm current availability by phone.'}
        </p>
      )}
    </article>
  );
}

function StockBadge({
  status,
  stock,
  lang,
}: {
  status: string;
  stock: number | null;
  lang: Language;
}) {
  if (status === 'in_stock') {
    return (
      <span className="rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-xs font-bold text-emerald-600 shadow-xs flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
        {lang === 'fr' ? 'En stock' : 'In stock'}
        {stock != null ? ` (${stock})` : ''}
      </span>
    );
  }
  if (status === 'out_of_stock') {
    return (
      <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-500 flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
        {lang === 'fr' ? 'En rupture' : 'Out of stock'}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-50 border border-amber-100 px-3 py-1 text-xs font-bold text-amber-600 flex items-center gap-1.5 animate-pulse">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
      {lang === 'fr' ? 'Non déclaré' : 'Not reported'}
    </span>
  );
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('fr-FR');
  } catch {
    return iso;
  }
}
