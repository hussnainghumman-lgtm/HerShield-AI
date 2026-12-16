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
import { locationPillarImg, CARD_POSITIONS } from "../assets/pillarImages";
import ModuleArtworkCard from "./ModuleArtworkCard";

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

  const getMyLocation = () => {
    setExpanded(true);
    setError("");
    setPlacesError("");
    setRouteError("");
    setPlaces([]);
    setActiveRoute(null);
    placesOriginRef.current = null;
    routeOriginRef.current = null;

    if (!navigator.geolocation) {
      setError(
        "Your browser does not support GPS location access. Search your city or postcode below instead."
      );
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

    const handleFinalGeoError = (geoError) => {
      if (geoError?.code === 1) {
        setError(
          "Location access is blocked by your browser or preview frame. Click the lock/tune icon in the address bar to allow Location (or open the app in a new tab), or search your city or postcode below."
        );
      } else {
        setError(
          "Could not detect your device GPS right now. You can search your city, street, or postcode below to find nearby help."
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
            timeout: 10000,
            maximumAge: 60000,
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0,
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

  const explorerBody = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={getMyLocation}
          disabled={loading}
          className="bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm inline-flex items-center gap-2 text-sm transition"
        >
          <Navigation className="w-4 h-4" />
          {loading
            ? t?.detectingLocation || "Detecting Location..."
            : location
            ? t?.refreshLocation || "Refresh Location"
            : t?.findMyLocation || "Find My Location"}
        </button>

        {location && !liveSession && (
          <button
            type="button"
            onClick={handleStartLiveShare}
            disabled={liveShareBusy}
            className="bg-brand-700 hover:bg-brand-800 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm inline-flex items-center gap-2 text-sm transition"
          >
            <Radio className="w-4 h-4" />
            {liveShareBusy
              ? t?.startingLiveWalk || "Starting Live Walk..."
              : t?.shareLiveWalk || "Share Live Walk (30m)"}
          </button>
        )}

        {liveSession && (
          <button
            type="button"
            onClick={stopLiveShare}
            className="bg-navy-900 hover:bg-navy-800 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm inline-flex items-center gap-2 text-sm transition"
          >
            <Square className="w-4 h-4" />
            {t?.stopLiveWalk || "Stop Live Walk"}
          </button>
        )}

        {location && (
          <button
            type="button"
            onClick={handleStopLocation}
            className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-navy-800 dark:text-slate-100 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
          >
            {t?.stopLocation || "Stop Location"}
          </button>
        )}

        <form
          onSubmit={handleAreaSearch}
          className="flex items-center gap-2 flex-1 min-w-[230px] sm:max-w-sm"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t?.searchAreaPlaceholder || "Or search city / postcode (e.g. London)"}
            aria-label="Search city, street, or postcode"
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-navy-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={searchingArea}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 text-xs font-semibold text-navy-900 dark:text-slate-100 whitespace-nowrap transition"
          >
            <Search className="w-3.5 h-3.5 text-brand-700 dark:text-brand-400" />
            {searchingArea
              ? t?.searchingAreaBtn || "Searching..."
              : t?.searchAreaBtn || "Search Area"}
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          {error}
        </div>
      )}
      {liveShareError && <p className="text-red-600 dark:text-red-400 text-sm">{liveShareError}</p>}

      {liveSession && (
        <div className="rounded-2xl border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-950/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-brand-800 dark:text-brand-200 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {t?.liveWalkActive || "Live Walk Link Active"} (
              {new Date(liveSession.expiresAt).toLocaleTimeString()})
            </p>
            <p className="text-xs text-navy-900 dark:text-slate-100 font-mono truncate mt-1">
              {liveSession.shareUrl}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-brand-200 dark:border-brand-700 text-xs font-semibold text-brand-800 dark:text-brand-200 hover:bg-brand-100 dark:hover:bg-slate-700 transition"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  {t?.copied || "Copied"}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {t?.copyLink || "Copy Link"}
                </>
              )}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `I'm sharing my live walk location with you for the next 30 minutes: ${liveSession.shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {t?.whatsapp || "WhatsApp"}
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(
                `I'm sharing my live walk location with you for the next 30 minutes: ${liveSession.shareUrl}`
              )}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {t?.sms || "SMS"}
            </a>
            {typeof navigator !== "undefined" &&
              typeof navigator.share === "function" && (
                <button
                  type="button"
                  onClick={handleNativeShareUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 transition"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {t?.shareBtn || "Share"}
                </button>
              )}
          </div>
        </div>
      )}

      {location && (
        <div className="space-y-4">
          {locationMode === "manual" ? (
            <p className="text-brand-800 dark:text-brand-300 text-sm font-semibold tabular-nums">
              {t?.showingAreaPrefix || "Showing area:"}{" "}
              {areaLabel || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}{" "}
              {t?.showingAreaSuffix || "— click \"Refresh Location\" to switch to live GPS."}
            </p>
          ) : (
            <p className="text-emerald-700 dark:text-emerald-400 text-sm font-semibold tabular-nums">
              {t?.liveGpsActivePrefix || "Live GPS active"} ({location.lat.toFixed(4)},{" "}
              {location.lng.toFixed(4)}){" "}
              {t?.liveGpsActiveSuffix || "— marker updates automatically as you move."}
            </p>
          )}

          {loadingPlaces && (
            <p className="text-brand-700 dark:text-brand-300 text-sm">
              {t?.searchingServices || "Searching for nearby services..."}
            </p>
          )}
          {placesError && <p className="text-red-600 dark:text-red-400 text-sm">{placesError}</p>}
          {routeError && <p className="text-red-600 dark:text-red-400 text-sm">{routeError}</p>}

          {activeRoute && (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200">
                <Footprints className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                <span>
                  {activeRoute.distanceKm <= 0.03 ? (
                    <>
                      <strong>{activeRoute.place.name}</strong> (~30 m)
                    </>
                  ) : (
                    <>
                      <strong>{activeRoute.place.name}</strong>:{" "}
                      <strong className="tabular-nums">{activeRoute.distanceKm} km</strong> ·{" "}
                      <strong className="tabular-nums">~{activeRoute.durationMin} min</strong>
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveRoute(null);
                  routeOriginRef.current = null;
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                {t?.clearRoute || "Clear Route"}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {categoryList.map((category) => {
              const count =
                category.id === "all"
                  ? places.length
                  : places.filter((p) => p.type === category.id).length;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition tabular-nums ${
                    selectedCategory === category.id
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-white dark:bg-slate-800 text-navy-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-rose-500"
                  }`}
                >
                  {category.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
            <MapContainer
              center={[location.lat, location.lng]}
              zoom={14}
              style={{
                height: compact ? "360px" : "450px",
                width: "100%",
                borderRadius: "12px",
              }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap anchor={placesAnchor} />

              {activeRoute?.geometry && (
                <>
                  <Polyline
                    positions={activeRoute.geometry}
                    pathOptions={{ color: "#6D28D9", weight: 5, opacity: 0.85 }}
                  />
                  <FitRouteBounds
                    routeKey={activeRoute.place?.id || ""}
                    geometry={activeRoute.geometry}
                  />
                </>
              )}

              <Marker
                position={[location.lat, location.lng]}
                icon={MARKER_ICONS.user}
              >
                <Popup>
                  {locationMode === "manual"
                    ? areaLabel || "Selected search area"
                    : "Your live location"}
                </Popup>
              </Marker>

              {filteredPlaces.map((place) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                const stayNote = getStayScopeNote(place, t);
                return (
                  <Marker
                    key={place.id}
                    position={[place.lat, place.lng]}
                    icon={getMarkerIcon(place.type)}
                  >
                    <Popup>
                      <strong>{getPlaceLabel(place.type, t)}</strong>
                      <br />
                      {place.name}
                      {typeof place.distanceKm === "number" && (
                        <p className="font-medium tabular-nums">
                          {place.distanceKm} {t?.kmAway || "km away"}
                        </p>
                      )}
                      {stayNote && (
                        <p className="text-xs text-slate-600 mt-1">{stayNote}</p>
                      )}
                      {place.address && <p>{place.address}</p>}
                      {place.phone && (
                        <p>
                          <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}>
                            {place.phone}
                          </a>
                        </p>
                      )}
                      {safeWebsite && (
                        <p>
                          <a
                            href={safeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {t?.visitWebsite || "Visit website"}
                          </a>
                        </p>
                      )}
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-lg font-bold text-navy-900 dark:text-slate-100">
                {t?.nearbyServicesTitle || "Nearby Services"}
              </h3>
              {selectedCategory === "women_accommodation" && (
                <a
                  href={googleMapsStaysUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline"
                >
                  {t?.searchGoogleMapsStays || "Search Women-Only Stays on Google Maps"}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {!loadingPlaces &&
              !placesError &&
              filteredPlaces.length === 0 && (
                <ModuleArtworkCard
                  image={locationPillarImg}
                  scrimVariant="deep"
                  className="p-4"
                >
                  <div className="text-slate-200 text-sm space-y-2.5">
                    <p>
                      {selectedCategory === "women_accommodation"
                        ? t?.noWomenAccommodationNote ||
                          "No women-only hotels or hostels are tagged in OpenStreetMap within 10 km of this area. Try checking Women's Support for shelters or searching a nearby major city."
                        : t?.noServicesCategory ||
                          "No services found in this category in the available OpenStreetMap data."}
                    </p>
                    {selectedCategory === "women_accommodation" && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCategory("women_support")}
                          className="inline-flex items-center px-3 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition"
                        >
                          {t?.catWomenSupport || "Women's Support"}
                        </button>
                        <a
                          href={googleMapsStaysUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition"
                        >
                          {t?.searchGoogleMapsStays || "Search Women-Only Stays on Google Maps"}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </ModuleArtworkCard>
              )}

            <div className="grid gap-3">
              {filteredPlaces.map((place, index) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                const stayNote = getStayScopeNote(place, t);
                const isSelectedRoute = activeRoute?.place?.id === place.id;
                const isSaved = isPlaceSaved(place.id);
                return (
                  <ModuleArtworkCard
                    key={place.id}
                    image={locationPillarImg}
                    imagePosition={CARD_POSITIONS[index % CARD_POSITIONS.length]}
                    scrimVariant="standard"
                    interactive
                    className="p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-white text-sm">
                            {getPlaceLabel(place.type, t)}
                          </h4>
                          {typeof place.distanceKm === "number" && (
                            <span className="text-xs font-semibold text-brand-200 tabular-nums">
                              · {place.distanceKm} {t?.kmAway || "km away"}
                            </span>
                          )}
                        </div>

                        <p className="text-sm font-medium text-slate-100 mt-0.5">
                          {place.name}
                        </p>

                        {stayNote && (
                          <p className="text-xs text-rose-300 mt-0.5">{stayNote}</p>
                        )}
                        {place.address && (
                          <p className="text-xs text-slate-300 mt-0.5">{place.address}</p>
                        )}
                        {place.phone && (
                          <p className="text-xs text-slate-300">
                            <a
                              href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}
                              className="hover:text-white hover:underline"
                            >
                              {place.phone}
                            </a>
                          </p>
                        )}
                        {safeWebsite && (
                          <a
                            href={safeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-200 hover:text-white underline text-xs inline-block mt-1 transition-colors"
                          >
                            {t?.visitWebsite || "Visit website"}
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSavePlace(place)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border backdrop-blur-md transition ${
                            isSaved
                              ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/50"
                              : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          {isSaved
                            ? t?.savedPlaceBtn || "Saved"
                            : t?.savePlaceBtn || "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleLoadWalkingRoute(place)}
                          disabled={routeLoadingId === place.id}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border backdrop-blur-md transition ${
                            isSelectedRoute
                              ? "bg-brand-600 text-white border-brand-400 shadow-sm"
                              : "bg-white/10 text-white border-white/20 hover:bg-brand-600/80 hover:border-brand-400"
                          }`}
                        >
                          <Footprints className="w-3.5 h-3.5" />
                          {routeLoadingId === place.id
                            ? t?.routing || "Routing..."
                            : isSelectedRoute
                            ? t?.routeShown || "Route Shown"
                            : t?.walkingRoute || "Walking Route"}
                        </button>
                      </div>
                    </div>
                  </ModuleArtworkCard>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Saved Safe Places (Offline Ready) */}
      <ModuleArtworkCard
        image={locationPillarImg}
        imagePosition="object-bottom"
        scrimVariant="deep"
        className="p-5"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 text-brand-200" />
              <h3 className="text-sm font-bold text-white tabular-nums">
                {t?.savedPlacesTitle || "Saved Safe Places (Offline Ready)"} ({savedPlaces.length})
              </h3>
            </div>
            {!location && (
              <a
                href={googleMapsStaysUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-200 hover:text-white hover:underline transition-colors"
              >
                {t?.searchGoogleMapsStays || "Search Women-Only Stays on Google Maps"}
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {savedPlaces.length === 0 ? (
            <p className="text-xs text-slate-300">
              {t?.savedPlacesEmpty ||
                "Bookmark shelters, police stations, clinics, or women-only stays from search results to keep them available offline."}
            </p>
          ) : (
            <div className="grid gap-2.5">
              {savedPlaces.map((place) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                const stayNote = getStayScopeNote(place, t);
                const mapPinUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${place.lat},${place.lng}`
                )}`;
                return (
                  <div
                    key={place.id}
                    className="rounded-xl border border-white/15 bg-white/[0.08] backdrop-blur-md p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-brand-200">
                          {getPlaceLabel(place.type, t)}
                        </span>
                        <span className="text-xs text-white/30">·</span>
                        <span className="text-xs font-semibold text-white truncate">
                          {place.name}
                        </span>
                      </div>
                      {stayNote && (
                        <p className="text-[11px] text-rose-300 mt-0.5">{stayNote}</p>
                      )}
                      {place.address && (
                        <p className="text-[11px] text-slate-300 mt-0.5">{place.address}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs">
                        {place.phone && (
                          <a
                            href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}
                            className="font-semibold text-brand-200 hover:text-white hover:underline"
                          >
                            {place.phone}
                          </a>
                        )}
                        <a
                          href={mapPinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-brand-200 hover:text-white hover:underline"
                        >
                          {t?.sosOpenMapPin || "Open Map Pin"}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {safeWebsite && (
                          <a
                            href={safeWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-200 hover:text-white underline"
                          >
                            {t?.visitWebsite || "Visit website"}
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {location && (
                        <button
                          type="button"
                          onClick={() => handleLoadWalkingRoute(place)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/10 text-xs font-semibold text-white hover:bg-white/20 transition"
                        >
                          <Footprints className="w-3 h-3" />
                          {t?.walkingRoute || "Walking Route"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveSavedPlace(place.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/10 text-xs font-medium text-slate-100 hover:border-rose-400/60 hover:bg-rose-500/25 hover:text-rose-200 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                        {t?.removeSavedPlace || "Remove"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ModuleArtworkCard>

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
        <img
          src={locationPillarImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80 hidden"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
        />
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
        <div className="px-5 py-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40">
          {explorerBody}
        </div>
      )}
    </div>
  );
}
