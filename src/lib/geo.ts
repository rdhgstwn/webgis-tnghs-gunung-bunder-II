export type PoiType = "wisata" | "penginapan" | "titik";

export type LayerKey =
  | "wisata"
  | "penginapan"
  | "titik"
  | "track"
  | "jalan"
  | "sungai"
  | "kontur"
  | "zonasi"
  | "batas"
  | "pemukiman";

export type BasemapId = "minimal" | "terrain" | "satellite" | "dark";

export interface PoiProperties {
  id: string;
  nama: string;
  gambar: string;
  lat: number;
  lng: number;
  kategori?: string;
  htm_masuk?: string;
  htm_motor?: string;
  htm_mobil?: string;
  fasilitas?: string;
  deskripsi?: string;
  desa?: string;
  alamat?: string;
  harga_weekday?: string;
  harga_weekend?: string;
  jalur?: string;
  urutan?: number;
  jarak_tempuh?: string;
  waktu_tempuh?: string;
  keterangan?: string;
}

export interface PoiItem {
  id: string;
  type: PoiType;
  layerKey: PoiType;
  lat: number;
  lng: number;
  props: PoiProperties;
}

export interface GeoJSONFeature<P = Record<string, unknown>> {
  type: "Feature";
  properties: P;
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

export interface GeoJSONCollection<P = Record<string, unknown>> {
  type: "FeatureCollection";
  features: GeoJSONFeature<P>[];
}

export interface ZonasiProperties {
  zona: string;
  luas_ha: number;
  kawasan: string;
  provinsi: string;
  pengelola: string;
  sk_penetapan: string;
}

export interface SpatialDatasets {
  wisata: GeoJSONCollection<PoiProperties>;
  penginapan: GeoJSONCollection<PoiProperties>;
  titik: GeoJSONCollection<PoiProperties>;
  track: GeoJSONCollection<Record<string, unknown>>;
  jalan: GeoJSONCollection<{ nama: string }>;
  sungai: GeoJSONCollection<{ nama: string }>;
  pemukiman: GeoJSONCollection<{ nama: string; keterangan: string }>;
  batas: GeoJSONCollection<{ nama: string }>;
  zonasi: GeoJSONCollection<ZonasiProperties> | null;
  kontur: GeoJSONCollection<{ elevasi: number | string }> | null;
}

const cache = new Map<string, unknown>();

export async function fetchGeoJSON<T>(url: string): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const data = (await res.json()) as T;
  cache.set(url, data);
  return data;
}

export function extractPoiItems(
  type: PoiType,
  collection: GeoJSONCollection<PoiProperties>
): PoiItem[] {
  return collection.features.map((ft) => {
    const coords = ft.geometry.coordinates as [number, number];
    return {
      id: ft.properties.id,
      type,
      layerKey: type,
      lng: coords[0],
      lat: coords[1],
      props: {
        ...ft.properties,
        gambar: ft.properties.gambar.startsWith("/")
          ? ft.properties.gambar
          : `/${ft.properties.gambar}`,
      },
    };
  });
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function multiLineLengthMeters(coordsArrays: unknown): number {
  if (!Array.isArray(coordsArrays)) return 0;
  let total = 0;
  for (const line of coordsArrays) {
    if (!Array.isArray(line)) continue;
    for (let i = 0; i < line.length - 1; i++) {
      total += haversineMeters(
        line[i] as [number, number],
        line[i + 1] as [number, number]
      );
    }
  }
  return total;
}

export function formatNumberID(num: number, maxFractionDigits = 0): string {
  return Number(num).toLocaleString("id-ID", {
    maximumFractionDigits: maxFractionDigits,
  });
}

export function googleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function escapeHTML(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
