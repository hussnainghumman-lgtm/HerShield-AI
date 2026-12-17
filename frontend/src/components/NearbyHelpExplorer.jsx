import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Footprints,
  MapPin,
  MessageSquare,
  Navigation,
  Radio,
  Search,
  Share2,
  Square,
  Trash2,
  X,
  Shield,
  Cross,
  Pill,
  HeartHandshake,
  Phone,
  LayoutGrid,
  BedDouble,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import ImmediateDangerCallout from "./ImmediateDangerCallout";
import {
  loadSavedPlaces,
  removeSavedPlace,
  toggleSavedPlace,
} from "../utils/offlineSafetyStorage";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const PIN_COLORS = {
  user: "#0F172A",
  police: "#1D4ED8",
  hospital: "#DC2626",
  pharmacy: "#059669",
  women_support: "#6D28D9",
  women_accommodation: "#BE185D",
  other: "#475569",
};

function createPinIcon(fillHex, glyph = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38"><path d="M14 1C6.8 1 1 6.8 1 14c0 9.6 13 23 13 23s13-13.4 13-23C27 6.8 21.2 1 14 1z" fill="${fillHex}" stroke="#ffffff" stroke-width="2"/><circle cx="14" cy="14" r="5.5" fill="#ffffff"/>${glyph}</svg>`;
  return L.icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34],
  });
}

const MARKER_ICONS = {
  user: createPinIcon(
    PIN_COLORS.user,
    '<circle cx="14" cy="14" r="2.6" fill="#0F172A"/>'
  ),
  police: createPinIcon(PIN_COLORS.police),
  hospital: createPinIcon(PIN_COLORS.hospital),
  pharmacy: createPinIcon(PIN_COLORS.pharmacy),
  women_support: createPinIcon(PIN_COLORS.women_support),
  women_accommodation: createPinIcon(
    PIN_COLORS.women_accommodation,
    '<rect x="11.5" y="11.5" width="5" height="5" rx="1" fill="#BE185D"/>'
  ),
  other: createPinIcon(PIN_COLORS.other),
};

// One look for every card in this panel (raised, like the SOS panel).
const LOC_CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";
const LOC_SOFT_BTN =
  "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-violet-50 dark:hover:bg-white/10 text-xs font-semibold transition";
const LOC_ACTION =
  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition";

// The original colours and icons for each kind of place.
const CAT_STYLES = {
  all: {
    icon: LayoutGrid,
    off: "text-slate-700 bg-slate-50 border-slate-200 hover:bg-slate-100 dark:text-slate-200 dark:bg-white/5 dark:border-white/15",
    on: "bg-slate-700 text-white border-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:border-slate-200",
    tile: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200",
  },
  police: {
    icon: Shield,
    off: "text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 dark:text-blue-200 dark:bg-blue-500/10 dark:border-blue-400/30",
    on: "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25",
    tile: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200",
  },
  hospital: {
    icon: Cross,
    off: "text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100 dark:text-rose-200 dark:bg-rose-500/10 dark:border-rose-400/30",
    on: "bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-500/25",
    tile: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200",
  },
  pharmacy: {
    icon: Pill,
    off: "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100 dark:text-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-400/30",
    on: "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/25",
    tile: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200",
  },
  women_support: {
    icon: HeartHandshake,
    off: "text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200 hover:bg-fuchsia-100 dark:text-fuchsia-200 dark:bg-fuchsia-500/10 dark:border-fuchsia-400/30",
    on: "bg-fuchsia-600 text-white border-fuchsia-600 shadow-md shadow-fuchsia-500/25",
    tile: "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-200",
  },
  women_accommodation: {
    icon: BedDouble,
    off: "text-pink-700 bg-pink-50 border-pink-200 hover:bg-pink-100 dark:text-pink-200 dark:bg-pink-500/10 dark:border-pink-400/30",
    on: "bg-pink-600 text-white border-pink-600 shadow-md shadow-pink-500/25",
    tile: "bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-200",
  },
};

// Moves the map to a place picked in the list.
function FocusPlace({ place }) {
  const map = useMap();
  useEffect(() => {
    if (place && Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
      map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
    }
  }, [place, map]);
  return null;
}

function getMarkerIcon(type) {
  return MARKER_ICONS[type] || MARKER_ICONS.other;
}

function getPlaceLabel(type, t) {
  switch (type) {
    case "police":
      return t?.typePolice || "Police Station";
    case "hospital":
      return t?.typeHospital || "Hospital";
    case "pharmacy":
      return t?.typePharmacy || "Pharmacy";
    case "women_support":
      return t?.typeWomenSupport || "Women's Support Centre";
    case "women_accommodation":
      return t?.typeWomenAccommodation || "Women-Only Hotel / Stay";
    default:
      return t?.typeOther || "Nearby Service";
  }
}

function getStayScopeNote(place, t) {
  if (place?.type !== "women_accommodation") return "";
  if (place.stayScope === "female_rooms") {
    return (
      t?.stayNoteFemaleRooms ||
      "Tagged with female rooms/access in OpenStreetMap — verify women-only policy before booking."
    );
  }
  return (
    t?.stayNoteWomenOnly ||
    "Tagged women-only in OpenStreetMap — confirm availability before arrival."
  );
}

function getSafeWebsiteUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

function FitRouteBounds({ routeKey, geometry }) {
  const map = useMap();
  const lastFittedKeyRef = useRef("");

  useEffect(() => {
    if (
      routeKey &&
      routeKey !== lastFittedKeyRef.current &&
      Array.isArray(geometry) &&
      geometry.length >= 2
    ) {
      lastFittedKeyRef.current = routeKey;
      map.fitBounds(geometry, { padding: [40, 40] });
    } else if (!routeKey) {
      lastFittedKeyRef.current = "";
    }
  }, [routeKey, geometry, map]);

  return null;
}

function RecenterMap({ anchor }) {
  const map = useMap();
  const lastAnchorRef = useRef("");

  useEffect(() => {
    if (!anchor) return;
    const key = `${anchor.lat.toFixed(5)},${anchor.lng.toFixed(5)}`;
    if (key !== lastAnchorRef.current) {
      lastAnchorRef.current = key;
      map.setView([anchor.lat, anchor.lng], Math.max(map.getZoom(), 14));
    }
  }, [anchor, map]);

  return null;
}

export default function NearbyHelpExplorer({ compact = false }) {
  const { user } = useAuth() || {};
  const { t } = useRegion() || {};
  const savedScopeKey = user?.uid || "guest";
  const categoryList = [
    { id: "all", label: t?.catAllServices || "All Services" },
    { id: "police", label: t?.catPolice || "Police Stations" },
    { id: "hospital", label: t?.catHospital || "Hospitals" },
    { id: "pharmacy", label: t?.catPharmacy || "Pharmacies" },
    { id: "women_support", label: t?.catWomenSupport || "Women's Support" },
    {
      id: "women_accommodation",
      label: t?.catWomenAccommodation || "Women-Only Stays",
    },
  ];
  const [expanded, setExpanded] = useState(!compact);
  const [tab, setTab] = useState("nearby");
  const [focusedId, setFocusedId] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [placeLabel, setPlaceLabel] = useState("");
  const [location, setLocation] = useState(null);
  const [locationMode, setLocationMode] = useState(null);
  const [areaLabel, setAreaLabel] = useState("");
  const [placesAnchor, setPlacesAnchor] = useState(null);
  const [places, setPlaces] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState(() =>
    loadSavedPlaces(savedScopeKey)
  );
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchingArea, setSearchingArea] = useState(false);

  const [error, setError] = useState("");
  const [placesError, setPlacesError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPlaces, setLoadingPlaces] = useState(false);

  const [activeRoute, setActiveRoute] = useState(null);
  const [routeLoadingId, setRouteLoadingId] = useState("");
  const [routeError, setRouteError] = useState("");

  const [liveSession, setLiveSession] = useState(null);
  const [liveShareBusy, setLiveShareBusy] = useState(false);
  const [liveShareError, setLiveShareError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setSavedPlaces(loadSavedPlaces(savedScopeKey));
  }, [savedScopeKey]);

  const isPlaceSaved = (placeId) =>
    savedPlaces.some((item) => item.id === String(placeId));

  const handleToggleSavePlace = (place) => {
    const result = toggleSavedPlace(savedScopeKey, place);
    setSavedPlaces(result.places);
  };

  const handleRemoveSavedPlace = (placeId) => {
    setSavedPlaces(removeSavedPlace(savedScopeKey, placeId));
  };

  const watchIdRef = useRef(null);
  const liveSessionRef = useRef(null);
  const placesOriginRef = useRef(null);
  const activePlaceRef = useRef(null);
  const routeOriginRef = useRef(null);
  const routeAbortRef = useRef(null);
  const lastRouteFetchMsRef = useRef(0);

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  useEffect(() => {
    activePlaceRef.current = activeRoute?.place || null;
  }, [activeRoute?.place]);

  const clearGeoWatch = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const stopLiveShare = useCallback(async () => {
    const active = liveSessionRef.current;
    setLiveSession(null);
    if (active?.sessionId && active?.hostToken) {
      try {
        await fetch(`/api/live-share/${encodeURIComponent(active.sessionId)}/stop`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Host-Token": active.hostToken,
          },
        });
      } catch {
        // Ignore network close errors
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      clearGeoWatch();
      routeAbortRef.current?.abort();
    };
  }, [clearGeoWatch]);

  const startContinuousWatch = useCallback(() => {
    if (!navigator.geolocation || watchIdRef.current !== null) return;
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        setLocation({ lat: nextLat, lng: nextLng });

        const prevAnchor = placesOriginRef.current;
        if (
          !prevAnchor ||
          Math.abs(nextLat - prevAnchor.lat) >= 0.002 ||
          Math.abs(nextLng - prevAnchor.lng) >= 0.002
        ) {
          placesOriginRef.current = { lat: nextLat, lng: nextLng };
          setPlacesAnchor({ lat: nextLat, lng: nextLng });
        }

        const active = liveSessionRef.current;
        if (active?.sessionId && active?.hostToken) {
          fetch(`/api/live-share/${encodeURIComponent(active.sessionId)}/update`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Host-Token": active.hostToken,
            },
            body: JSON.stringify({ lat: nextLat, lng: nextLng }),
          }).catch(() => {
            // Keep watching cleanly
          });
        }
      },
      () => {
        // Ignore transient watchPosition timeout
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
    );
  }, []);

  const tryApproxLocationFallback = async (messagePrefix) => {
    try {
      const res = await fetch("/api/approx-location");
      const data = await res.json().catch(() => ({}));
      if (res.ok && Number.isFinite(Number(data?.lat)) && Number.isFinite(Number(data?.lng))) {
        const coords = { lat: Number(data.lat), lng: Number(data.lng) };
        const areaName = typeof data.displayName === "string" && data.displayName.trim()
          ? data.displayName.trim()
          : "";
        placesOriginRef.current = coords;
        setLocationMode("manual");
        setAreaLabel(areaName ? `${areaName} (approximate)` : "Approximate area");
        setLocation(coords);
        setPlacesAnchor(coords);
        setShowSearch(true);
        setError(
          `${messagePrefix} — showing approximate area${areaName ? ` (${areaName})` : ""}. Search your exact city, street, or postcode above to refine.`
        );
        return true;
      }
    } catch {
      // Ignore fallback lookup errors
    }
    return false;
  };

  const getMyLocation = async () => {
    setExpanded(true);
    setError("");
    setPlacesError("");
    setRouteError("");
    setPlaces([]);
    setActiveRoute(null);
    placesOriginRef.current = null;
    routeOriginRef.current = null;

    if (!navigator.geolocation) {
      setLoading(true);
      const fellBack = await tryApproxLocationFallback("Browser GPS is unavailable");
      if (!fellBack) {
        setShowSearch(true);
        setError(
          "Your browser does not support GPS location access. Search your city, street, or postcode above instead."
        );
      }
      setLoading(false);
      return;
    }

    setLoading(true);

    const applyGpsCoords = (position) => {
      const coords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      placesOriginRef.current = coords;
      setLocationMode("gps");
      setAreaLabel("");
      setLocation(coords);
      setPlacesAnchor(coords);
      setLoading(false);
      startContinuousWatch();
    };

    const handleFinalGeoError = async (geoError) => {
      const inIframe = typeof window !== "undefined" && window.self !== window.top;
      const policyBlocked = /permissions policy/i.test(geoError?.message || "");
      const isPermissionDenied = geoError?.code === 1;

      if (!isPermissionDenied || inIframe || policyBlocked) {
        const prefix =
          inIframe || policyBlocked
            ? "Preview frame blocked device GPS"
            : "Could not detect your device GPS right now";
        const fellBack = await tryApproxLocationFallback(prefix);
        if (fellBack) {
          setLoading(false);
          return;
        }
      }

      setShowSearch(true);
      if (isPermissionDenied) {
        setError(
          inIframe || policyBlocked
            ? "Location access is blocked by this preview frame. Open the app in a new tab for exact GPS, or search your city, street, or postcode above."
            : "Location access is blocked by your browser. Click the lock/tune icon in the address bar to allow Location, or search your city, street, or postcode above."
        );
      } else {
        setError(
          "Could not detect your device GPS right now. Enter your city, street, or postcode in the search bar above to find nearby help."
        );
      }
      setLoading(false);
    };

    navigator.geolocation.getCurrentPosition(
      applyGpsCoords,
      (firstError) => {
        if (firstError?.code === 1) {
          handleFinalGeoError(firstError);
          return;
        }
        // Retry once with coarse/network-based accuracy (fixes desktop/laptop GPS timeouts)
        navigator.geolocation.getCurrentPosition(
          applyGpsCoords,
          handleFinalGeoError,
          {
            enableHighAccuracy: false,
            timeout: 8000,
            maximumAge: 300000,
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 6000,
        maximumAge: 15000,
      }
    );
  };

  const handleAreaSearch = async (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query.length < 2) {
      setError("Please enter at least 2 characters for a city, area, or postcode.");
      return;
    }

    setExpanded(true);
    setError("");
    setPlacesError("");
    setRouteError("");
    setSearchingArea(true);
    clearGeoWatch();
    routeAbortRef.current?.abort();
    setActiveRoute(null);
    routeOriginRef.current = null;

    try {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data?.error || "Could not find that area. Try a city name or postcode."
        );
      }

      const coords = { lat: Number(data.lat), lng: Number(data.lng) };
      placesOriginRef.current = coords;
      setPlaces([]);
      setLocationMode("manual");
      setAreaLabel(data.displayName || query);
      setLocation(coords);
      setPlacesAnchor(coords);
    } catch (err) {
      setError(
        err?.message || "Could not search that location right now. Please try again."
      );
    } finally {
      setSearchingArea(false);
    }
  };

  useEffect(() => {
    if (!placesAnchor) return;

    const controller = new AbortController();

    const findNearbyPlaces = async () => {
      setLoadingPlaces(true);
      setPlacesError("");

      try {
        const params = new URLSearchParams({
          lat: String(placesAnchor.lat),
          lng: String(placesAnchor.lng),
        });
        const response = await fetch(`/api/nearby-places?${params.toString()}`, {
          signal: controller.signal,
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(
            data?.error || "Could not load nearby places. Please try again later."
          );
        }

        if (!controller.signal.aborted) {
          setPlaces(Array.isArray(data?.places) ? data.places : []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setPlacesError(
            err?.message || "Could not load nearby places. Please try again later."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPlaces(false);
        }
      }
    };

    findNearbyPlaces();

    return () => controller.abort();
  }, [placesAnchor]);

  useEffect(() => {
    const targetPlace = activePlaceRef.current;
    if (!location || !targetPlace) return;

    const prevOrigin = routeOriginRef.current;
    const now = Date.now();
    const movedEnough =
      !prevOrigin ||
      Math.abs(location.lat - prevOrigin.lat) >= 0.00015 ||
      Math.abs(location.lng - prevOrigin.lng) >= 0.00015;

    if (!movedEnough || now - lastRouteFetchMsRef.current < 5000) {
      return;
    }

    routeAbortRef.current?.abort();
    const controller = new AbortController();
    routeAbortRef.current = controller;
    routeOriginRef.current = { lat: location.lat, lng: location.lng };
    lastRouteFetchMsRef.current = now;

    const params = new URLSearchParams({
      fromLat: String(location.lat),
      fromLng: String(location.lng),
      toLat: String(targetPlace.lat),
      toLng: String(targetPlace.lng),
    });

    fetch(`/api/route?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || controller.signal.aborted) return;
        setActiveRoute((prev) => {
          if (!prev || prev.place?.id !== targetPlace.id) return prev;
          return {
            ...prev,
            distanceKm: data.distanceKm,
            durationMin: data.durationMin,
            geometry: data.geometry,
            source: data.source,
          };
        });
      })
      .catch(() => {
        // Keep last valid route polyline on transient refresh error
      });
  }, [location]);

  const handleLoadWalkingRoute = async (place) => {
    if (!location) return;
    setRouteError("");
    setRouteLoadingId(place.id);
    try {
      const params = new URLSearchParams({
        fromLat: String(location.lat),
        fromLng: String(location.lng),
        toLat: String(place.lat),
        toLng: String(place.lng),
      });
      const response = await fetch(`/api/route?${params.toString()}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Unable to compute walking route.");
      }
      routeOriginRef.current = { lat: location.lat, lng: location.lng };
      lastRouteFetchMsRef.current = Date.now();
      setActiveRoute({
        place,
        distanceKm: data.distanceKm,
        durationMin: data.durationMin,
        geometry: data.geometry,
        source: data.source,
      });
      if (locationMode === "gps") {
        startContinuousWatch();
      }
    } catch (err) {
      setRouteError(err?.message || "Unable to compute walking route right now.");
    } finally {
      setRouteLoadingId("");
    }
  };

  const handleStartLiveShare = async () => {
    if (!location) return;
    setLiveShareBusy(true);
    setLiveShareError("");
    try {
      const response = await fetch("/api/live-share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: location.lat,
          lng: location.lng,
          label:
            locationMode === "manual" && areaLabel
              ? `Safety Area: ${areaLabel.split(",")[0]}`
              : "Live Safety Walk",
          durationMinutes: 30,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Could not start live sharing.");
      }
      const shareUrl = `${window.location.origin}${data.sharePath}`;
      setLiveSession({
        sessionId: data.sessionId,
        hostToken: data.hostToken,
        expiresAt: data.expiresAt,
        shareUrl,
      });
      if (locationMode === "gps") {
        startContinuousWatch();
      }
    } catch (err) {
      setLiveShareError(err?.message || "Could not start live sharing.");
    } finally {
      setLiveShareBusy(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!liveSession?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(liveSession.shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setLiveShareError("Clipboard is unavailable in this browser.");
    }
  };

  const handleNativeShareUrl = async () => {
    if (!liveSession?.shareUrl || typeof navigator.share !== "function") return;
    try {
      await navigator.share({
        title: "HerShield AI — Live Safety Location",
        text: "Follow my temporary live safety location link:",
        url: liveSession.shareUrl,
      });
    } catch {
      // Cancelled
    }
  };

  const handleStopLocation = () => {
    clearGeoWatch();
    routeAbortRef.current?.abort();
    stopLiveShare();
    setLocation(null);
    setLocationMode(null);
    setAreaLabel("");
    setPlacesAnchor(null);
    setPlaces([]);
    setActiveRoute(null);
    placesOriginRef.current = null;
    routeOriginRef.current = null;
    setSelectedCategory("all");
    setPlacesError("");
  };

  // Street + city for your GPS position.
  const coordKey =
    location && locationMode !== "manual"
      ? `${location.lat.toFixed(3)},${location.lng.toFixed(3)}`
      : "";
  useEffect(() => {
    if (!coordKey) return undefined;
    const [la, ln] = coordKey.split(",");
    const ctrl = new AbortController();
    fetch(`/api/reverse-geocode?lat=${la}&lng=${ln}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPlaceLabel(d?.label || ""))
      .catch(() => {});
    return () => ctrl.abort();
  }, [coordKey]);

  const filteredPlaces =
    selectedCategory === "all"
      ? places
      : places.filter((place) => place.type === selectedCategory);

  const staysQueryArea = areaLabel
    ? areaLabel.split(",")[0].trim()
    : searchQuery.trim();
  const googleMapsStaysQuery = staysQueryArea
    ? `women only hotel hostel ${staysQueryArea}`
    : location
    ? `women only hotel hostel near ${location.lat.toFixed(4)},${location.lng.toFixed(4)}`
    : "women only hotel hostel";
  const googleMapsStaysUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    googleMapsStaysQuery
  )}`;

  const walkMinutes = (km) => Math.max(1, Math.round((Number(km) || 0) * 12));
  const formatDistance = (km) =>
    typeof km === "number"
      ? km < 1
        ? `${Math.round(km * 1000)} m`
        : `${km.toFixed(1)} km`
      : "";
  const telHref = (phone) => `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
  const countFor = (id) => (id === "all" ? places.length : places.filter((p) => p.type === id).length);

  const tabs = [
    { id: "nearby", label: t?.locTabNearby || "Nearby", icon: MapPin },
    { id: "walk", label: t?.locTabLiveWalk || "Live walk", icon: Radio },
    { id: "saved", label: `${t?.locTabSaved || "Saved"} (${savedPlaces.length})`, icon: BookmarkCheck },
  ];

  const headerTitle = !location
    ? t?.locFindTitle || "Where are you?"
    : locationMode === "manual"
    ? areaLabel || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
    : placeLabel
    ? `${t?.sosNear || "Near"} ${placeLabel}`
    : t?.sosLocationFound || "Location found";

  const explorerBody = (
    <div className="space-y-4 text-navy-900 dark:text-white">
      {/* Where you are + controls */}
      <div className={`${LOC_CARD} p-4 sm:p-5 space-y-4`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-sky-500/25">
              <Navigation className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-base leading-snug line-clamp-2">{headerTitle}</p>
              {location ? (
                <p className="text-xs flex items-center gap-1.5">
                  {locationMode === "manual" ? (
                    <span className="text-violet-700 dark:text-violet-300 font-semibold">
                      {t?.locShowingArea || "Showing a searched area"}
                    </span>
                  ) : (
                    <>
                      <span className="relative flex w-2 h-2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                        <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        {t?.locLiveGpsOn || "Live GPS on"}
                      </span>
                      <span className="text-slate-400 tabular-nums">
                        · {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                      </span>
                    </>
                  )}
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t?.locFindHint || "Use your GPS or search a city to see help nearby."}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={getMyLocation}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-rose-500/25 transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              {loading
                ? t?.detectingShort || "Detecting..."
                : location && locationMode !== "manual"
                ? t?.refreshLocation || "Refresh Location"
                : t?.findMyLocation || "Find My Location"}
            </button>
            <button
              type="button"
              onClick={() => setShowSearch((v) => !v)}
              aria-expanded={showSearch}
              className={LOC_SOFT_BTN}
            >
              <Search className="w-3.5 h-3.5" />
              {t?.locOtherCity || "Other city"}
            </button>
            {location && (
              <button type="button" onClick={handleStopLocation} className={LOC_SOFT_BTN}>
                <Square className="w-3 h-3" />
                {t?.stopLocation || "Stop Location"}
              </button>
            )}
          </div>
        </div>

        {showSearch && (
          <form onSubmit={handleAreaSearch} className="flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t?.searchAreaPlaceholder || "Or search city / postcode (e.g. London)"}
              aria-label="Search city, street, or postcode"
              autoFocus
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-navy-950/60 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <button
              type="submit"
              disabled={searchingArea}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap transition"
            >
              <Search className="w-3.5 h-3.5" />
              {searchingArea ? t?.searchingAreaBtn || "Searching..." : t?.searchAreaBtn || "Search Area"}
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="tablist" className="flex w-full sm:w-auto sm:inline-flex rounded-full bg-violet-50 dark:bg-white/5 p-1 gap-1">
            {tabs.map(({ id, label, icon: TabIcon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  tab === id
                    ? "bg-white dark:bg-slate-800 shadow-sm text-navy-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                {label}
                {id === "walk" && liveSession && (
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 motion-safe:animate-pulse" />
                )}
              </button>
            ))}
          </div>
          {location && !liveSession && tab !== "walk" && (
            <button
              type="button"
              onClick={() => {
                setTab("walk");
                handleStartLiveShare();
              }}
              disabled={liveShareBusy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-violet-500/25 transition"
            >
              <Radio className="w-3.5 h-3.5" />
              {liveShareBusy ? t?.startingLiveWalk || "Starting Live Walk..." : t?.shareLiveWalk || "Share Live Walk (30m)"}
            </button>
          )}
        </div>

        {tab === "nearby" && (
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:thin]">
            {categoryList.map((category) => {
              const style = CAT_STYLES[category.id] || CAT_STYLES.all;
              const Icon = style.icon;
              const on = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category.id);
                    if (!location && !loading) getMyLocation();
                  }}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition hover:-translate-y-0.5 ${
                    on ? style.on : style.off
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category.label}
                  {location && (
                    <span className={`tabular-nums text-[11px] rounded-full px-1.5 ${on ? "bg-white/25" : "bg-black/5 dark:bg-white/10"}`}>
                      {countFor(category.id)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-400/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2">
          <span>{error}</span>
          {typeof window !== "undefined" &&
            window.self !== window.top &&
            /preview frame|new tab/i.test(error) && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline shrink-0"
              >
                {t?.openInNewTab || "Open in New Tab"}
              </a>
            )}
        </div>
      )}

      {/* NEARBY */}
      {tab === "nearby" &&
        (location ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
            <div className={`${LOC_CARD} p-2 relative isolate z-0`}>
              {activeRoute && (
                <div className="absolute z-[500] top-4 left-4 right-4 sm:right-auto rounded-xl bg-white/95 dark:bg-slate-900/95 shadow-lg ring-1 ring-emerald-200 dark:ring-emerald-400/30 px-3 py-2 flex items-center gap-3 text-xs">
                  <Footprints className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="min-w-0">
                    <b className="font-bold">{activeRoute.place.name}</b>
                    {activeRoute.distanceKm > 0.03 && (
                      <span className="tabular-nums text-slate-600 dark:text-slate-300">
                        {" "}· {formatDistance(activeRoute.distanceKm)} · ~{activeRoute.durationMin} min
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute(null);
                      routeOriginRef.current = null;
                    }}
                    className="ms-auto inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    {t?.clearRoute || "Clear Route"}
                  </button>
                </div>
              )}
              <MapContainer
                center={[location.lat, location.lng]}
                zoom={14}
                style={{ height: compact ? "380px" : "460px", width: "100%", borderRadius: "14px" }}
              >
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterMap anchor={placesAnchor} />
                <FocusPlace place={places.find((p) => p.id === focusedId) || null} />
                {activeRoute?.geometry && (
                  <>
                    <Polyline
                      positions={activeRoute.geometry}
                      pathOptions={{ color: "#DB2777", weight: 5, opacity: 0.85, dashArray: "8 8" }}
                    />
                    <FitRouteBounds routeKey={activeRoute.place?.id || ""} geometry={activeRoute.geometry} />
                  </>
                )}
                <Marker position={[location.lat, location.lng]} icon={MARKER_ICONS.user}>
                  <Popup>{locationMode === "manual" ? areaLabel || "Selected search area" : "Your live location"}</Popup>
                </Marker>
                {filteredPlaces.map((place) => (
                  <Marker
                    key={place.id}
                    position={[place.lat, place.lng]}
                    icon={getMarkerIcon(place.type)}
                    eventHandlers={{ click: () => setFocusedId(place.id) }}
                  >
                    <Popup>
                      <strong>{place.name}</strong>
                      <br />
                      {getPlaceLabel(place.type, t)} · {formatDistance(place.distanceKm)}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            <div className={`${LOC_CARD} p-3 flex flex-col min-h-0 ${compact ? "lg:max-h-[396px]" : "lg:max-h-[476px]"}`}>
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <h3 className="text-sm font-bold">
                  {selectedCategory === "all"
                    ? t?.nearbyServicesTitle || "Nearby Services"
                    : categoryList.find((c) => c.id === selectedCategory)?.label}
                  <span className="ms-1 text-slate-400 font-semibold tabular-nums">({filteredPlaces.length})</span>
                </h3>
                {loadingPlaces && (
                  <span className="text-[11px] text-sky-700 dark:text-sky-300">{t?.searchingServices || "Searching for nearby services..."}</span>
                )}
              </div>
              {placesError && <p className="px-1 pb-2 text-xs text-rose-600 dark:text-rose-300">{placesError}</p>}
              {routeError && <p className="px-1 pb-2 text-xs text-rose-600 dark:text-rose-300">{routeError}</p>}
              {selectedCategory === "women_accommodation" && (
                <a
                  href={googleMapsStaysUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-1 mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-pink-700 dark:text-pink-300 hover:underline"
                >
                  {t?.searchGoogleMapsStays || "Search Women-Only Stays on Google Maps"}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {!loadingPlaces && !placesError && filteredPlaces.length === 0 && (
                <div className="mx-1 rounded-xl bg-slate-50 dark:bg-white/5 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-2">
                  <p>
                    {selectedCategory === "women_accommodation"
                      ? t?.noWomenAccommodationNote ||
                        "No women-only hotels or hostels are tagged in OpenStreetMap within 10 km of this area. Try checking Women's Support for shelters or searching a nearby major city."
                      : t?.noServicesCategory || "No services found in this category in the available OpenStreetMap data."}
                  </p>
                  {selectedCategory === "women_accommodation" && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("women_support")}
                      className="font-semibold text-fuchsia-700 dark:text-fuchsia-300 underline"
                    >
                      {t?.catWomenSupport || "Women's Support"}
                    </button>
                  )}
                </div>
              )}

              <ul className="space-y-1.5 overflow-y-auto min-h-0 flex-1 pe-1 [scrollbar-width:thin]">
                {filteredPlaces.map((place) => {
                  const style = CAT_STYLES[place.type] || CAT_STYLES.all;
                  const Icon = style.icon;
                  const open = focusedId === place.id;
                  const safeWebsite = getSafeWebsiteUrl(place.website);
                  const stayNote = getStayScopeNote(place, t);
                  const isSaved = isPlaceSaved(place.id);
                  const isRoute = activeRoute?.place?.id === place.id;
                  return (
                    <li
                      key={place.id}
                      className={`rounded-xl border transition ${
                        open
                          ? "border-sky-300 bg-sky-50/70 dark:border-sky-400/40 dark:bg-sky-500/10"
                          : "border-transparent hover:bg-slate-50 dark:hover:bg-white/5"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setFocusedId(open ? null : place.id)}
                        aria-expanded={open}
                        className="w-full flex items-center gap-2.5 p-2 text-start"
                      >
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.tile}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold truncate">{place.name}</span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {getPlaceLabel(place.type, t)}
                            {typeof place.distanceKm === "number" &&
                              ` · ${formatDistance(place.distanceKm)} · ${walkMinutes(place.distanceKm)} ${t?.locMinWalk || "min walk"}`}
                          </span>
                        </span>
                        {isSaved && <BookmarkCheck className="w-4 h-4 text-emerald-600 shrink-0" />}
                        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && (
                        <div className="px-2 pb-2.5 ps-[3.25rem] space-y-2">
                          {stayNote && <p className="text-[11px] text-pink-700 dark:text-pink-300">{stayNote}</p>}
                          {place.address && <p className="text-[11px] text-slate-500 dark:text-slate-400">{place.address}</p>}
                          <div className="flex flex-wrap gap-1.5">
                            {place.phone && (
                              <a href={telHref(place.phone)} className={`${LOC_ACTION} bg-red-600 hover:bg-red-500 text-white border-red-600`}>
                                <Phone className="w-3.5 h-3.5" />
                                {t?.sosCallLabel || "Call"}
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleLoadWalkingRoute(place)}
                              disabled={routeLoadingId === place.id}
                              className={`${LOC_ACTION} bg-sky-600 hover:bg-sky-500 text-white border-sky-600 disabled:opacity-60`}
                            >
                              <Footprints className="w-3.5 h-3.5" />
                              {routeLoadingId === place.id
                                ? t?.routing || "Routing..."
                                : isRoute
                                ? t?.routeShown || "Route Shown"
                                : t?.walkingRoute || "Walking Route"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleSavePlace(place)}
                              className={`${LOC_ACTION} ${
                                isSaved
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30"
                                  : "bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15"
                              }`}
                            >
                              {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                              {isSaved ? t?.savedPlaceBtn || "Saved" : t?.savePlaceBtn || "Save"}
                            </button>
                            {safeWebsite && (
                              <a
                                href={safeWebsite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${LOC_ACTION} bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                {t?.visitWebsite || "Visit website"}
                              </a>
                            )}
                          </div>
                          {place.phone && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{place.phone}</p>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : (
          <div className={`${LOC_CARD} p-6 text-center space-y-3`}>
            <div className="mx-auto w-14 h-14 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 flex items-center justify-center">
              <MapPin className="w-7 h-7" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {t?.locEmptyHint ||
                "Tap Find My Location to see police, hospitals, pharmacies and women's support near you, or search another city."}
            </p>
          </div>
        ))}

      {/* LIVE WALK */}
      {tab === "walk" && (
        <div className={`${LOC_CARD} p-5 space-y-4`}>
          {liveSession ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <span className="relative flex w-3 h-3">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex w-3 h-3 rounded-full bg-violet-600" />
                </span>
                <p className="font-bold">
                  {t?.liveWalkActive || "Live Walk Link Active"}
                  {Number.isFinite(new Date(liveSession.expiresAt).getTime()) && (
                    <span className="ms-2 text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {t?.trackSharingUntil || "Sharing until"}{" "}
                      {new Date(liveSession.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </p>
              </div>
              <p className="rounded-xl bg-violet-50 dark:bg-white/5 px-3 py-2 text-xs font-mono truncate">{liveSession.shareUrl}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleCopyShareUrl} className={`${LOC_ACTION} bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15`}>
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? t?.copied || "Copied" : t?.copyLink || "Copy Link"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `I'm sharing my live walk location with you for the next 30 minutes: ${liveSession.shareUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${LOC_ACTION} bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-700`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {t?.whatsapp || "WhatsApp"}
                </a>
                <a
                  href={`sms:?body=${encodeURIComponent(
                    `I'm sharing my live walk location with you for the next 30 minutes: ${liveSession.shareUrl}`
                  )}`}
                  className={`${LOC_ACTION} bg-sky-700 hover:bg-sky-600 text-white border-sky-700`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {t?.sms || "SMS"}
                </a>
                {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
                  <button type="button" onClick={handleNativeShareUrl} className={`${LOC_ACTION} bg-slate-600 hover:bg-slate-500 text-white border-slate-600`}>
                    <Share2 className="w-3.5 h-3.5" />
                    {t?.shareBtn || "Share"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopLiveShare}
                  className={`${LOC_ACTION} ms-auto bg-white dark:bg-white/5 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-400/30`}
                >
                  <Square className="w-3 h-3" />
                  {t?.stopLiveWalk || "Stop Live Walk"}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-200 flex items-center justify-center shrink-0">
                <Footprints className="w-6 h-6" />
              </div>
              <p className="flex-1 text-sm text-slate-600 dark:text-slate-300">
                {t?.locWalkHint ||
                  "Walking home? Share a 30-minute live link so someone you trust can follow you on a map until you arrive."}
              </p>
              <button
                type="button"
                onClick={location ? handleStartLiveShare : getMyLocation}
                disabled={liveShareBusy || loading}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-violet-500/25 transition shrink-0"
              >
                <Radio className="w-4 h-4" />
                {!location
                  ? t?.findMyLocation || "Find My Location"
                  : liveShareBusy
                  ? t?.startingLiveWalk || "Starting Live Walk..."
                  : t?.shareLiveWalk || "Share Live Walk (30m)"}
              </button>
            </div>
          )}
          {liveShareError && <p className="text-sm text-rose-600 dark:text-rose-300">{liveShareError}</p>}
        </div>
      )}

      {/* SAVED */}
      {tab === "saved" && (
        <div className={`${LOC_CARD} p-4 space-y-3`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t?.locSavedHint || "Saved places stay on this device and work without internet."}
          </p>
          {savedPlaces.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t?.savedPlacesEmpty ||
                "Bookmark shelters, police stations, clinics, or women-only stays from search results to keep them available offline."}
            </p>
          ) : (
            <ul className="space-y-2">
              {savedPlaces.map((place) => {
                const style = CAT_STYLES[place.type] || CAT_STYLES.all;
                const Icon = style.icon;
                const stayNote = getStayScopeNote(place, t);
                const mapPinUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.lat},${place.lng}`)}`;
                return (
                  <li key={place.id} className="rounded-xl border border-violet-100 dark:border-white/10 p-3 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.tile}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{place.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {getPlaceLabel(place.type, t)}
                          {place.address ? ` · ${place.address}` : ""}
                        </p>
                        {stayNote && <p className="text-[11px] text-pink-700 dark:text-pink-300">{stayNote}</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                      {place.phone && (
                        <a href={telHref(place.phone)} className={`${LOC_ACTION} bg-red-600 hover:bg-red-500 text-white border-red-600`}>
                          <Phone className="w-3.5 h-3.5" />
                          {t?.sosCallLabel || "Call"}
                        </a>
                      )}
                      {location && (
                        <button
                          type="button"
                          onClick={() => {
                            setTab("nearby");
                            handleLoadWalkingRoute(place);
                          }}
                          className={`${LOC_ACTION} bg-sky-600 hover:bg-sky-500 text-white border-sky-600`}
                        >
                          <Footprints className="w-3.5 h-3.5" />
                          {t?.walkingRoute || "Walking Route"}
                        </button>
                      )}
                      <a
                        href={mapPinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${LOC_ACTION} bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {t?.sosOpenMapPin || "Open Map Pin"}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveSavedPlace(place.id)}
                        className={`${LOC_ACTION} bg-white dark:bg-white/5 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-400/30`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t?.removeSavedPlace || "Remove"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t?.locPrivacyNote ||
          "Your live coordinates stay temporary and are never saved permanently to your account. Nearby service and walking route data comes from OpenStreetMap / OSRM and may be incomplete."}
      </p>

      <ImmediateDangerCallout
        suffixText={`${t?.sosDirectlyWord || "directly."} ${
          t?.locDangerSuffix || "Do not rely on this map for emergency response."
        }`}
      />
    </div>
  );


  // Homepage quick buttons: pick a kind of place and search near you.
  const quickFind = (categoryId) => {
    setSelectedCategory(categoryId);
    setTab("nearby");
    if (location) {
      setExpanded(true);
    } else {
      getMyLocation();
    }
  };
  const quickCategories = [
    { id: "police", label: t?.catPolice || "Police Stations", icon: Shield, cls: "text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 dark:text-blue-200 dark:bg-blue-500/10 dark:border-blue-400/30 dark:hover:bg-blue-500/20" },
    { id: "hospital", label: t?.catHospital || "Hospitals", icon: Cross, cls: "text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100 dark:text-rose-200 dark:bg-rose-500/10 dark:border-rose-400/30 dark:hover:bg-rose-500/20" },
    { id: "pharmacy", label: t?.catPharmacy || "Pharmacies", icon: Pill, cls: "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100 dark:text-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-400/30 dark:hover:bg-emerald-500/20" },
    { id: "women_support", label: t?.catWomenSupport || "Women's Support", icon: HeartHandshake, cls: "text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200 hover:bg-fuchsia-100 dark:text-fuchsia-200 dark:bg-fuchsia-500/10 dark:border-fuchsia-400/30 dark:hover:bg-fuchsia-500/20" },
  ];

  if (!compact) {
    return explorerBody;
  }

  return (
    <div className="my-4 rounded-2xl border border-sky-200/80 dark:border-sky-400/25 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="relative overflow-hidden px-6 py-6 sm:px-8 sm:py-7 bg-gradient-to-br from-white via-sky-50/70 to-teal-50 text-navy-900 dark:from-slate-900 dark:via-navy-950 dark:to-sky-950/60 dark:text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-sky-600 text-white shadow-md shadow-sky-500/25 dark:shadow-sky-900/40 flex items-center justify-center shrink-0">
            <MapPin className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl tracking-tight font-bold text-navy-900 dark:text-white">
              {t?.locCardTitle || "Location & Nearby Help"}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-xl">
              {t?.locCardDesc ||
                "Find nearby police stations, hospitals, pharmacies, shelters, and women-only stays with live walking routes and 30-minute Live Share links."}
            </p>
            {!expanded && (
            <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              {quickCategories.map(({ id, label, icon: CatIcon, cls }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => quickFind(id)}
                  disabled={loading}
                  className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 sm:px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition hover:-translate-y-0.5 disabled:opacity-60 ${cls} ${
                    expanded && selectedCategory === id ? "ring-2 ring-offset-1 ring-sky-400 dark:ring-offset-navy-950" : ""
                  }`}
                >
                  <CatIcon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
            )}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          {!location && (
            <button
              type="button"
              onClick={getMyLocation}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-sm font-bold whitespace-nowrap shadow-md shadow-rose-500/25 transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              {loading
                ? t?.detectingShort || "Detecting..."
                : t?.findNearbyHelp || "Find Nearby Help"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 text-navy-900 dark:border-white/20 dark:bg-white/15 dark:backdrop-blur-md dark:hover:bg-white/25 text-xs font-semibold dark:text-white whitespace-nowrap transition"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                {t?.hideMapPanel || "Hide Map Panel"}
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                {t?.openMapPanel || "Open Map Panel"}
              </>
            )}
          </button>

          <Link
            to="/location"
            className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold text-sky-700 hover:bg-sky-100 dark:text-brand-200 dark:hover:bg-white/15 dark:hover:text-white whitespace-nowrap transition"
          >
            {t?.fullView || "Full View"}
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="px-4 sm:px-5 py-5 border-t border-sky-100 dark:border-white/10 bg-gradient-to-b from-sky-50/70 to-violet-50/60 dark:from-transparent dark:to-transparent">
          {explorerBody}
        </div>
      )}
    </div>
  );
}
