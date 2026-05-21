/** Haversine distance between two lat/lng points (km). */
export function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Sort stations by distance; optional petrol-only filter. */
export function findNearestStations(stations, lat, lng, { limit = 3, petrolOnly = true } = {}) {
  const eligible = petrolOnly
    ? stations.filter((s) => s.stock?.petrol > 100)
    : stations;

  return eligible
    .map((station) => ({
      ...station,
      distance: distanceKm(lat, lng, station.lat, station.lng),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

export function googleMapsDirectionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
