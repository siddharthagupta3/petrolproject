import { distanceKm } from './geo';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const RADIUS_METERS = 12000;
const MAX_RESULTS = 8;

function buildAddress(tags) {
  if (tags['addr:full']) return tags['addr:full'];
  const parts = [
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : 'See address on map';
}

function normalizeOsmElement(el) {
  const tags = el.tags || {};
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null || lng == null) return null;

  return {
    id: `osm-${el.type}-${el.id}`,
    name: tags.name || tags.brand || 'Petrol Pump',
    brand: tags.brand || tags.operator || 'Fuel Station',
    lat,
    lng,
    address: buildAddress(tags),
    prices: null,
    stock: null,
    source: 'osm',
  };
}

/** Fetch real petrol pumps near user's GPS from OpenStreetMap. */
export async function fetchNearbyPumpsFromOsm(lat, lng) {
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="fuel"](around:${RADIUS_METERS},${lat},${lng});
      way["amenity"="fuel"](around:${RADIUS_METERS},${lat},${lng});
    );
    out center ${MAX_RESULTS};
  `;

  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!res.ok) {
    throw new Error('Could not load nearby petrol stations. Check your internet and try again.');
  }

  const data = await res.json();
  const pumps = (data.elements || [])
    .map(normalizeOsmElement)
    .filter(Boolean)
    .map((p) => ({ ...p, distance: distanceKm(lat, lng, p.lat, p.lng) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_RESULTS);

  return pumps;
}

/** App demo stations only if user is within ~80 km (Mumbai seed data). */
export function mergeAppStations(appStations, lat, lng, limit = 3) {
  return appStations
    .filter((s) => s.stock?.petrol > 100)
    .map((s) => ({ ...s, distance: distanceKm(lat, lng, s.lat, s.lng), source: 'app' }))
    .filter((s) => s.distance <= 80)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

/** Combine OSM + nearby app stations; dedupe by proximity. */
export function mergePumpResults(osmPumps, appPumps, limit = 5) {
  const combined = [...osmPumps, ...appPumps].sort((a, b) => a.distance - b.distance);
  const picked = [];

  for (const pump of combined) {
    const tooClose = picked.some(
      (p) => distanceKm(p.lat, p.lng, pump.lat, pump.lng) < 0.15
    );
    if (!tooClose) picked.push(pump);
    if (picked.length >= limit) break;
  }

  return picked;
}
