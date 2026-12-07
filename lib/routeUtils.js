import { haversineDistanceKm, parseCoordinates } from "./nearbyPlacesUtils.js";

const OSRM_BASE_URL = "https://router.project-osrm.org/route/v1/foot";

export async function fetchWalkingRoute(
  rawFromLat,
  rawFromLng,
  rawToLat,
  rawToLng,
  fetchImpl = fetch
) {
  const from = parseCoordinates(rawFromLat, rawFromLng);
  const to = parseCoordinates(rawToLat, rawToLng);
  if (!from || !to) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const url =
      `${OSRM_BASE_URL}/${from.lng},${from.lat};${to.lng},${to.lat}` +
      `?overview=full&geometries=geojson&steps=true`;

    const response = await fetchImpl(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "HerShieldAI/2.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
      },
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();
      const route = data?.routes?.[0];
      const rawCoords = route?.geometry?.coordinates;
      if (route && Array.isArray(rawCoords) && rawCoords.length >= 2) {
        const coordinates = rawCoords.map(([lng, lat]) => [lat, lng]);
        const distanceMeters = Math.round(Number(route.distance) || 0);
        const durationMinutes = Math.max(
          1,
          Math.round((Number(route.duration) || distanceMeters / 1.35) / 60)
        );

        const steps = [];
        for (const leg of route.legs || []) {
          for (const step of leg.steps || []) {
            const name = step.name?.trim();
            const maneuver = step.maneuver?.type?.replace(/_/g, " ") || "Continue";
            const dist = Math.round(Number(step.distance) || 0);
            if (dist > 0 || name) {
              steps.push({
                instruction: name ? `${maneuver} onto ${name}` : maneuver,
                distanceMeters: dist,
              });
            }
          }
        }

        return {
          source: "osrm",
          mode: "walking",
          distanceMeters,
          durationMinutes,
          coordinates,
          steps: steps.slice(0, 12),
        };
      }
    }
  } catch {
    // Fall back to direct geodesic estimate when OSRM demo server is busy
  } finally {
    clearTimeout(timer);
  }

  const directKm = haversineDistanceKm(from.lat, from.lng, to.lat, to.lng);
  const distanceMeters = Math.max(10, Math.round(directKm * 1000));
  const durationMinutes = Math.max(1, Math.round(distanceMeters / 75));

  return {
    source: "direct-fallback",
    mode: "walking",
    distanceMeters,
    durationMinutes,
    coordinates: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
    steps: [
      {
        instruction: "Head directly toward destination (street routing temporarily busy)",
        distanceMeters,
      },
    ],
  };
}
