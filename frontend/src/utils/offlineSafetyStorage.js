const CONTACTS_CACHE_PREFIX = "hershield_cached_contacts_";
const SAVED_PLACES_PREFIX = "hershield_saved_places_";

function getContactsStorageKey(userId) {
  return `${CONTACTS_CACHE_PREFIX}${userId || "guest"}`;
}

function getSavedPlacesStorageKey(scopeKey) {
  return `${SAVED_PLACES_PREFIX}${scopeKey || "guest"}`;
}

function sanitizeContact(contact) {
  return {
    id: String(contact?.id || ""),
    name: String(contact?.name || ""),
    relationship: String(contact?.relationship || ""),
    phoneNote: String(contact?.phoneNote || ""),
    email: String(contact?.email || ""),
    isPrimary: Boolean(contact?.isPrimary),
  };
}

export function saveCachedContacts(userId, contacts = []) {
  if (!userId || !Array.isArray(contacts)) return;
  try {
    const payload = {
      updatedAt: new Date().toISOString(),
      contacts: contacts.map(sanitizeContact),
    };
    localStorage.setItem(getContactsStorageKey(userId), JSON.stringify(payload));
  } catch {
    // Ignore storage quota / availability errors
  }
}

export function loadCachedContacts(userId) {
  if (!userId) return { updatedAt: null, contacts: [] };
  try {
    const raw = localStorage.getItem(getContactsStorageKey(userId));
    if (!raw) return { updatedAt: null, contacts: [] };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.contacts)
      ? parsed.contacts.map(sanitizeContact)
      : [];
    return {
      updatedAt: typeof parsed?.updatedAt === "string" ? parsed.updatedAt : null,
      contacts: list,
    };
  } catch {
    return { updatedAt: null, contacts: [] };
  }
}

function sanitizePlace(place) {
  return {
    id: String(place?.id || `${place?.name || "place"}-${place?.lat}-${place?.lng}`),
    name: String(place?.name || "Saved Location"),
    type: String(place?.type || "other"),
    ...(place?.stayScope ? { stayScope: String(place.stayScope) } : {}),
    lat: Number(place?.lat),
    lng: Number(place?.lng),
    phone: String(place?.phone || ""),
    website: String(place?.website || ""),
    address: String(place?.address || ""),
    savedAt: typeof place?.savedAt === "string" ? place.savedAt : new Date().toISOString(),
  };
}

export function loadSavedPlaces(scopeKey = "guest") {
  try {
    const raw = localStorage.getItem(getSavedPlacesStorageKey(scopeKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizePlace)
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  } catch {
    return [];
  }
}

export function saveSavedPlaces(scopeKey = "guest", places = []) {
  try {
    const normalized = Array.isArray(places) ? places.map(sanitizePlace) : [];
    localStorage.setItem(
      getSavedPlacesStorageKey(scopeKey),
      JSON.stringify(normalized)
    );
    return normalized;
  } catch {
    return Array.isArray(places) ? places : [];
  }
}

export function toggleSavedPlace(scopeKey = "guest", place) {
  const existing = loadSavedPlaces(scopeKey);
  const targetId = String(place?.id || "");
  if (!targetId) {
    return { saved: false, places: existing };
  }
  const alreadySaved = existing.some((item) => item.id === targetId);
  if (alreadySaved) {
    const next = saveSavedPlaces(
      scopeKey,
      existing.filter((item) => item.id !== targetId)
    );
    return { saved: false, places: next };
  }

  const next = saveSavedPlaces(scopeKey, [
    sanitizePlace({ ...place, savedAt: new Date().toISOString() }),
    ...existing,
  ]);
  return { saved: true, places: next };
}

export function removeSavedPlace(scopeKey = "guest", placeId) {
  const existing = loadSavedPlaces(scopeKey);
  return saveSavedPlaces(
    scopeKey,
    existing.filter((item) => item.id !== String(placeId))
  );
}
