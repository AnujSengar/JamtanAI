const API_BASE = import.meta.env.VITE_API_URL ?? '';

export interface DrugSearchResult {
  id: string;
  designation: string;
  prix_cfa: number | null;
  source: string;
}

export interface PharmacyInfo {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  distance_km: number;
}

export interface InventoryInfo {
  current_stock: number | null;
  reference_price: number | null;
  margin_rate: number | null;
  pu_ht_plus_margin: number | null;
  tax_group: string | null;
  tva_rate: number | null;
  public_price_ttc: number | null;
  specific_tax_rate: number | null;
  indicative_price_cfa: number | null;
  expiry_date: string | null;
  last_updated: string | null;
  stock_status: 'in_stock' | 'out_of_stock' | 'no_seed_data';
}

export interface AvailabilityItem {
  rank: number;
  pharmacy: PharmacyInfo;
  inventory: InventoryInfo;
}

export interface AvailabilityResponse {
  drug_id: string;
  drug_designation: string;
  user_lat: number;
  user_lon: number;
  results: AvailabilityItem[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export function searchDrugs(query: string, limit = 15): Promise<DrugSearchResult[]> {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  return fetchJson(`/api/drugs/search?${params}`);
}

export function getPopularDrugs(limit = 5): Promise<string[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  return fetchJson(`/api/drugs/popular?${params}`);
}

export function getAvailability(
  drugId: string,
  lat: number,
  lon: number,
  limit = 20,
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    limit: String(limit),
  });
  return fetchJson(`/api/drugs/${encodeURIComponent(drugId)}/availability?${params}`);
}

export function checkHealth(): Promise<{ status: string; database: string }> {
  return fetchJson('/api/health');
}
