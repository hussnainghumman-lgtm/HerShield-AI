const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const NOMINATIM_ENDPOINT = "https://nominatim.openstreetmap.org/search";

export function parseCoordinates(rawLat, rawLng) {
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export function createNearbyCache({ ttlMs = 180_000, maxEntries = 200 } = {}) {
  const cache = new Map();

  const makeKey = (lat, lng) => `${lat.toFixed(3)},${lng.toFixed(3)}`;

  return {
    get(lat, lng, now = Date.now()) {
      const key = makeKey(lat, lng);
      const entry = cache.get(key);
      if (!entry) return null;
      if (now - entry.createdAt > ttlMs) {
        cache.delete(key);
        return null;
      }
      return entry.value;
    },
    set(lat, lng, value, now = Date.now()) {
      if (cache.size >= maxEntries) {
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) cache.delete(firstKey);
      }
      cache.set(makeKey(lat, lng), { value, createdAt: now });
    },
  };
}

async function fetchWithTimeout(fetchImpl, url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export function sortPlacesByDistance(lat, lng, places) {
  return [...places]
    .map((place) => ({
      ...place,
      distanceKm: haversineDistanceKm(lat, lng, place.lat, place.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

const WOMEN_ACCOMMODATION_TOURISM_TYPES = new Set([
  "hotel",
  "hostel",
  "guest_house",
  "motel",
  "apartment",
]);

const WOMEN_STAY_NAME_REGEX =
  /\b(women(?:'s|s)?|woman(?:'s|s)?|ladies|female|frauen\w*|femmes?|dames|mujeres)\b/i;

export function classifyOsmPlace(tags = {}) {
  if (!tags || typeof tags !== "object") return null;

  if (
    tags.amenity === "police" ||
    tags.amenity === "hospital" ||
    tags.amenity === "pharmacy"
  ) {
    return { type: tags.amenity, stayScope: null };
  }

  if (
    (tags.social_facility === "shelter" || tags.amenity === "shelter") &&
    (tags.women === "yes" ||
      tags.women === "only" ||
      tags.female === "only" ||
      tags.female === "yes")
  ) {
    return { type: "women_support", stayScope: null };
  }

  if (WOMEN_ACCOMMODATION_TOURISM_TYPES.has(tags.tourism)) {
    const isStrictWomenOnly =
      tags.female === "only" ||
      tags.women === "only" ||
      tags.women === "yes" ||
      tags.gender === "female" ||
      (tags.female === "yes" && tags.male === "no") ||
      WOMEN_STAY_NAME_REGEX.test(tags.name || "") ||
      WOMEN_STAY_NAME_REGEX.test(tags.description || "");

    if (isStrictWomenOnly) {
      return { type: "women_accommodation", stayScope: "women_only" };
    }

    if (tags.female === "yes") {
      return { type: "women_accommodation", stayScope: "female_rooms" };
    }
  }

  return null;
}

export function mapOverpassElements(elements = []) {
  if (!Array.isArray(elements)) return [];
  const seenIds = new Set();
  const mapped = [];

  for (const place of elements) {
    const pLat = place?.lat ?? place?.center?.lat;
    const pLng = place?.lon ?? place?.center?.lon;
    if (pLat == null || pLng == null) continue;

    const id = `${place.type}-${place.id}`;
    if (seenIds.has(id)) continue;

    const classified = classifyOsmPlace(place.tags);
    if (!classified) continue;

    seenIds.add(id);
    mapped.push({
      id,
      name: place.tags?.name || "Name not listed",
      type: classified.type,
      ...(classified.stayScope ? { stayScope: classified.stayScope } : {}),
      lat: Number(pLat),
      lng: Number(pLng),
      phone: place.tags?.phone || place.tags?.["contact:phone"] || "",
      website: place.tags?.website || place.tags?.["contact:website"] || "",
      address: [
        place.tags?.["addr:street"],
        place.tags?.["addr:housenumber"],
        place.tags?.["addr:city"],
      ]
        .filter(Boolean)
        .join(", "),
    });
  }

  return mapped;
}

export function isMatchingWomenAccommodationNominatimRow(row) {
  if (!row || typeof row !== "object") return false;
  const isTourismLodging =
    row.category === "tourism" ||
    WOMEN_ACCOMMODATION_TOURISM_TYPES.has(row.type);
  const hasWomenHint =
    WOMEN_STAY_NAME_REGEX.test(row.name || "") ||
    WOMEN_STAY_NAME_REGEX.test(row.extratags?.description || "") ||
    row.extratags?.female === "only" ||
    row.extratags?.female === "yes" ||
    row.extratags?.women === "only" ||
    row.extratags?.women === "yes" ||
    row.extratags?.gender === "female";

  return isTourismLodging && hasWomenHint;
}

export async function fetchNearbyPlacesFromOSM(lat, lng, fetchImpl = fetch) {
  const overpassQuery = `
    [out:json][timeout:12];
    (
      nwr(around:5000,${lat},${lng})["amenity"~"^(police|hospital|pharmacy)$"];
      nwr(around:10000,${lat},${lng})["social_facility"="shelter"]["women"~"^(yes|only)$"];
      nwr(around:10000,${lat},${lng})["amenity"="shelter"]["women"~"^(yes|only)$"];
      nwr(around:10000,${lat},${lng})["tourism"~"^(hotel|hostel|guest_house|motel|apartment)$"]["female"~"^(only|yes)$"];
      nwr(around:10000,${lat},${lng})["tourism"~"^(hotel|hostel|guest_house|motel|apartment)$"]["women"~"^(only|yes)$"];
      nwr(around:10000,${lat},${lng})["tourism"~"^(hotel|hostel|guest_house|motel|apartment)$"]["gender"="female"];
      nwr(around:10000,${lat},${lng})["tourism"~"^(hotel|hostel|guest_house|motel|apartment)$"]["name"~"(women|woman|ladies|female|frauen|femme|femmes|mujeres|dames)",i];
    );
    out center tags;
  `;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetchWithTimeout(
        fetchImpl,
        `${endpoint}?data=${encodeURIComponent(overpassQuery)}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent": "HerShieldAI/1.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
          },
        },
        4000
      );
      if (!response.ok) continue;

      const data = await response.json();
      if (!Array.isArray(data?.elements)) continue;

      const mapped = mapOverpassElements(data.elements);

      return {
        source: "overpass",
        places: sortPlacesByDistance(lat, lng, mapped),
      };
    } catch {
      // Try next Overpass mirror or Nominatim fallback
    }
  }

  // Fallback to OpenStreetMap Nominatim bounded search
  const cosLat = Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
  const buildViewbox = (delta) => {
    const lngDelta = delta / cosLat;
    return [
      (lng - lngDelta).toFixed(5),
      (lat + delta).toFixed(5),
      (lng + lngDelta).toFixed(5),
      (lat - delta).toFixed(5),
    ].join(",");
  };

  const viewboxStandard = buildViewbox(0.045);
  const viewboxWide = buildViewbox(0.09);

  const searches = [
    { q: "police", type: "police", viewbox: viewboxStandard },
    { q: "hospital", type: "hospital", viewbox: viewboxStandard },
    { q: "pharmacy", type: "pharmacy", viewbox: viewboxStandard },
    { q: "women shelter", type: "women_support", viewbox: viewboxWide },
    { q: "women hotel", type: "women_accommodation", viewbox: viewboxWide },
    { q: "women hostel", type: "women_accommodation", viewbox: viewboxWide },
    { q: "frauenhotel", type: "women_accommodation", viewbox: viewboxWide },
  ];

  const collected = new Map();

  for (const item of searches) {
    try {
      const url =
        `${NOMINATIM_ENDPOINT}?format=jsonv2&addressdetails=1&extratags=1&bounded=1&limit=8` +
        `&viewbox=${item.viewbox}&q=${encodeURIComponent(item.q)}`;
      const response = await fetchWithTimeout(
        fetchImpl,
        url,
        {
          headers: {
            Accept: "application/json",
            "User-Agent": "HerShieldAI/1.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
          },
        },
        6000
      );
      if (!response.ok) continue;

      const rows = await response.json();
      if (!Array.isArray(rows)) continue;

      for (const row of rows) {
        if (row.category === "highway" || row.category === "waterway") continue;
        if (
          item.type === "women_accommodation" &&
          !isMatchingWomenAccommodationNominatimRow(row)
        ) {
          continue;
        }

        const pLat = Number(row.lat);
        const pLng = Number(row.lon);
        if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) continue;

        const id = `nominatim-${row.place_id}`;
        if (collected.has(id)) continue;

        const addr = row.address || {};
        const street = [addr.road, addr.house_number].filter(Boolean).join(" ");
        const city = addr.city || addr.town || addr.village || addr.suburb;

        const stayScope =
          item.type === "women_accommodation"
            ? WOMEN_STAY_NAME_REGEX.test(row.name || "") ||
              WOMEN_STAY_NAME_REGEX.test(row.extratags?.description || "") ||
              row.extratags?.female === "only" ||
              row.extratags?.women === "only" ||
              row.extratags?.women === "yes" ||
              row.extratags?.gender === "female"
              ? "women_only"
              : "female_rooms"
            : undefined;

        const placeName =
          row.name || row.display_name?.split(",")[0] || "Name not listed";
        const normalizedName = placeName.trim().toLowerCase();
        const duplicateEntry = Array.from(collected.values()).find(
          (existing) =>
            existing.type === item.type &&
            existing.name.trim().toLowerCase() === normalizedName &&
            haversineDistanceKm(existing.lat, existing.lng, pLat, pLng) <= 0.15
        );
        if (duplicateEntry) continue;

        collected.set(id, {
          id,
          name: placeName,
          type: item.type,
          ...(stayScope ? { stayScope } : {}),
          lat: pLat,
          lng: pLng,
          phone: row.extratags?.phone || row.extratags?.["contact:phone"] || "",
          website: row.extratags?.website || row.extratags?.["contact:website"] || "",
          address: [street, city].filter(Boolean).join(", "),
        });
      }
    } catch {
      // Continue remaining categories
    }
  }

  if (collected.size === 0) {
    throw new Error("Unable to retrieve nearby places from OpenStreetMap right now.");
  }

  return {
    source: "nominatim",
    places: sortPlacesByDistance(lat, lng, Array.from(collected.values())),
  };
}

export function createGeocodeCache({ ttlMs = 600_000, maxEntries = 200 } = {}) {
  const cache = new Map();

  const normalizeKey = (q) => String(q || "").trim().toLowerCase();

  return {
    get(query, now = Date.now()) {
      const key = normalizeKey(query);
      if (!key) return null;
      const entry = cache.get(key);
      if (!entry) return null;
      if (now - entry.createdAt > ttlMs) {
        cache.delete(key);
        return null;
      }
      return entry.value;
    },
    set(query, value, now = Date.now()) {
      const key = normalizeKey(query);
      if (!key) return;
      if (cache.size >= maxEntries) {
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) cache.delete(firstKey);
      }
      cache.set(key, { value, createdAt: now });
    },
  };
}

export async function geocodePlaceQuery(rawQuery, fetchImpl = fetch) {
  if (typeof rawQuery !== "string") return null;
  const query = rawQuery.trim();
  if (query.length < 2 || query.length > 120) return null;

  const url = `${NOMINATIM_ENDPOINT}?format=jsonv2&addressdetails=0&limit=1&q=${encodeURIComponent(
    query
  )}`;

  const response = await fetchWithTimeout(
    fetchImpl,
    url,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Accept-Language": "en",
        "User-Agent": "HerShieldAI/1.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
      },
    },
    5000
  );

  if (!response.ok) {
    throw new Error(`Geocoding service responded with ${response.status}`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }

  const top = rows[0];
  const coords = parseCoordinates(top?.lat, top?.lon);
  if (!coords) {
    return null;
  }

  return {
    lat: coords.lat,
    lng: coords.lng,
    displayName:
      typeof top?.display_name === "string" && top.display_name.trim()
        ? top.display_name.trim()
        : query,
  };
}


// Turns an OpenStreetMap address into a short label like
// "Hauptstraße 12, Heidelberg" for the SOS panel and message.
export function formatShortAddress(address = {}) {
  if (!address || typeof address !== "object") return "";
  const street = address.road || address.pedestrian || address.footway || address.path || "";
  const streetLine = street
    ? [street, address.house_number].filter(Boolean).join(" ")
    : address.neighbourhood || address.suburb || "";
  const place =
    address.city || address.town || address.village || address.municipality || address.county || "";
  return [streetLine, place].filter(Boolean).join(", ");
}

const NOMINATIM_REVERSE_ENDPOINT = "https://nominatim.openstreetmap.org/reverse";

export async function reverseGeocode(lat, lng, fetchImpl = fetch, language = "en") {
  const coords = parseCoordinates(lat, lng);
  if (!coords) return null;
  const url = `${NOMINATIM_REVERSE_ENDPOINT}?format=jsonv2&zoom=18&addressdetails=1&lat=${coords.lat}&lon=${coords.lng}`;
  const response = await fetchWithTimeout(
    fetchImpl,
    url,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Accept-Language": language,
        "User-Agent": "HerShieldAI/1.0 (https://github.com/hussnainghumman-lgtm/HerShield-AI)",
      },
    },
    5000
  );
  if (!response.ok) {
    throw new Error(`Reverse geocoding responded with ${response.status}`);
  }
  const row = await response.json();
  const label = formatShortAddress(row?.address);
  if (!label) return null;
  return { label };
}

export function isPrivateOrLoopbackIp(rawIp) {
  if (typeof rawIp !== "string") return true;
  let ip = rawIp.trim().toLowerCase();
  if (!ip) return true;
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  if (ip === "::1" || ip === "localhost" || ip === "anonymous") return true;
  if (ip.startsWith("fe80:") || ip.startsWith("fc") || ip.startsWith("fd")) return true;
  const parts = ip.split(".");
  if (parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p))) {
    const nums = parts.map(Number);
    if (nums.some((n) => n < 0 || n > 255)) return true;
    const [a, b] = nums;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  // Allow public IPv6 literals if well-formed hex+colon
  return !/^[0-9a-f:]+$/.test(ip) || !ip.includes(":");
}

export async function lookupApproxLocationByIp(rawIp, fetchImpl = fetch) {
  const cleanIp = typeof rawIp === "string" ? rawIp.trim().replace(/^::ffff:/i, "") : "";
  if (isPrivateOrLoopbackIp(cleanIp)) return null;

  const providers = [
    {
      url: `https://ipwho.is/${encodeURIComponent(cleanIp)}`,
      parse: (data) => {
        if (!data || data.success === false) return null;
        const coords = parseCoordinates(data.latitude, data.longitude);
        if (!coords) return null;
        const parts = [data.city, data.country].filter((s) => typeof s === "string" && s.trim());
        return {
          lat: coords.lat,
          lng: coords.lng,
          displayName: parts.join(", ") || "Approximate area",
        };
      },
    },
    {
      url: `https://get.geojs.io/v1/ip/geo/${encodeURIComponent(cleanIp)}.json`,
      parse: (data) => {
        if (!data) return null;
        const coords = parseCoordinates(data.latitude, data.longitude);
        if (!coords) return null;
        const parts = [data.city, data.country].filter((s) => typeof s === "string" && s.trim());
        return {
          lat: coords.lat,
          lng: coords.lng,
          displayName: parts.join(", ") || "Approximate area",
        };
      },
    },
  ];

  for (const provider of providers) {
    try {
      const response = await fetchWithTimeout(
        fetchImpl,
        provider.url,
        {
          method: "GET",
          headers: { Accept: "application/json" },
        },
        4000
      );
      if (!response.ok) continue;
      const data = await response.json();
      const parsed = provider.parse(data);
      if (parsed) return parsed;
    } catch {
      // Try next provider
    }
  }
  return null;
}
