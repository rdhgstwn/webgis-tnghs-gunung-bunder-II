/**
 * GeoJSON fetching, caching, and spatial helper utilities.
 */

const cache = new Map();

export async function fetchGeoJSON(url) {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat ${url} (HTTP ${res.status})`);
  }
  const data = await res.json();
  cache.set(url, data);
  return data;
}

export function escapeHTML(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineMeters(a, b) {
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

export function multiLineLengthMeters(coordsArrays) {
  let total = 0;
  for (const line of coordsArrays) {
    for (let i = 0; i < line.length - 1; i++) {
      total += haversineMeters(line[i], line[i + 1]);
    }
  }
  return total;
}

export function formatNumberID(num, maxFractionDigits = 0) {
  return Number(num).toLocaleString('id-ID', {
    maximumFractionDigits: maxFractionDigits
  });
}

export function googleMapsUrl(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}
