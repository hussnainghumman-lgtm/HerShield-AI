import { haversineDistanceKm } from "./nearbyPlacesUtils.js";

const OSRM_FOOT_BASE = "https://router.project-osrm.org/route/v1/foot";

export function createRouteCache({ ttlMs = 300_000, maxEntries = 250 } = {}) {
  const cache = new Map();
  const makeKey = (fromLat, fromLng, toLat, toLng) =>
    `${fromLat.toFixed(4)},${fromLng.toFixed(4)}->${toLat.toFixed(4)},${toLng.toFixed(4)}`;

  return {
    get(fromLat, fromLng, toLat, toLng, now = Date.now()) {
      const key = makeKey(fromLat, fromLng, toLat, toLng);
      const entry = cache.get(key);
      if (!entry) return null;
      if (now - entry.createdAt > ttlMs) {
        cache.delete(key);
        return null;
      }
      return entry.value;
    },
    set(fromLat, fromLng, toLat, toLng, value, now = Date.now()) {
      if (cache.size >= maxEntries) {
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) cache.delete(firstKey);
      }
      cache.set(makeKey(fromLat, fromLng, toLat, toLng), {
        value,
        createdAt: now,
      });
    },
  };
}

export async function fetchWalkingRoute(
  { fromLat, fromLng, toLat, toLng },
  fetchImpl = fetch
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const url =
      `${OSRM_FOOT_BASE}/${fromLng},${fromLat};${toLng},${toLat}` +
      "?overview=full&geometries=geojson";

    const response = await fetchImpl(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "HerShieldAI/2.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
      },
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();
      const route = data?.routes?.[0];
      const coords = route?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length >= 2) {
        const geometry = coords
          .map(([lng, lat]) => [Number(lat), Number(lng)])
          .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
        if (geometry.length >= 2) {
          const distanceKm = Number(((route.distance || 0) / 1000).toFixed(2));
          const durationMin = Math.max(1, Math.round((route.duration || 0) / 60));
          return {
            source: "osrm",
            distanceKm,
            durationMin,
            geometry,
          };
        }
      }
    }
  } catch {
    // Fall back to direct geodesic estimate
  } finally {
    clearTimeout(timer);
  }

  const distanceKm = haversineDistanceKm(fromLat, fromLng, toLat, toLng);
  const durationMin = Math.max(1, Math.round((distanceKm / 4.8) * 60));
  return {
    source: "fallback",
    distanceKm,
    durationMin,
    geometry: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
  };
}
