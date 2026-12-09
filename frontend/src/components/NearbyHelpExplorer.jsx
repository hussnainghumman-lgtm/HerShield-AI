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
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Footprints,
  MapPin,
  MessageSquare,
  Navigation,
  Radio,
  Search,
  Share2,
  Square,
  X,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useRegion } from "../context/RegionContext";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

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
    default:
      return t?.typeOther || "Nearby Service";
  }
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
  const { currentRegion, t } = useRegion() || {};
  const categoryList = [
    { id: "all", label: t?.catAllServices || "All Services" },
    { id: "police", label: t?.catPolice || "Police Stations" },
    { id: "hospital", label: t?.catHospital || "Hospitals" },
    { id: "pharmacy", label: t?.catPharmacy || "Pharmacies" },
    { id: "women_support", label: t?.catWomenSupport || "Women's Support" },
  ];
  const [expanded, setExpanded] = useState(!compact);
  const [location, setLocation] = useState(null);
  const [locationMode, setLocationMode] = useState(null);
  const [areaLabel, setAreaLabel] = useState("");
  const [placesAnchor, setPlacesAnchor] = useState(null);
  const [places, setPlaces] = useState([]);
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
            className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-navy-800 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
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
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={searchingArea}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-navy-900 whitespace-nowrap transition"
          >
            <Search className="w-3.5 h-3.5 text-brand-700" />
            {searchingArea
              ? t?.searchingAreaBtn || "Searching..."
              : t?.searchAreaBtn || "Search Area"}
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900">
          {error}
        </div>
      )}
      {liveShareError && <p className="text-red-600 text-sm">{liveShareError}</p>}

      {liveSession && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-brand-800 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {t?.liveWalkActive || "Live Walk Link Active"} (
              {new Date(liveSession.expiresAt).toLocaleTimeString()})
            </p>
            <p className="text-xs text-navy-900 font-mono truncate mt-1">
              {liveSession.shareUrl}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-brand-200 text-xs font-semibold text-brand-800 hover:bg-brand-100 transition"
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
            <p className="text-brand-800 text-sm font-semibold tabular-nums">
              {t?.showingAreaPrefix || "Showing area:"}{" "}
              {areaLabel || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}{" "}
              {t?.showingAreaSuffix || "— click \"Refresh Location\" to switch to live GPS."}
            </p>
          ) : (
            <p className="text-emerald-700 text-sm font-semibold tabular-nums">
              {t?.liveGpsActivePrefix || "Live GPS active"} ({location.lat.toFixed(4)},{" "}
              {location.lng.toFixed(4)}){" "}
              {t?.liveGpsActiveSuffix || "— marker updates automatically as you move."}
            </p>
          )}

          {loadingPlaces && (
            <p className="text-brand-700 text-sm">
              {t?.searchingServices || "Searching for nearby services..."}
            </p>
          )}
          {placesError && <p className="text-red-600 text-sm">{placesError}</p>}
          {routeError && <p className="text-red-600 text-sm">{routeError}</p>}

          {activeRoute && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-emerald-900">
                <Footprints className="w-4 h-4 text-emerald-700 shrink-0" />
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
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                {t?.clearRoute || "Clear Route"}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {categoryList.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  selectedCategory === category.id
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-navy-800 border-slate-300 hover:border-rose-500"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-2">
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

              <Marker position={[location.lat, location.lng]}>
                <Popup>
                  {locationMode === "manual"
                    ? areaLabel || "Selected search area"
                    : "Your live location"}
                </Popup>
              </Marker>

              {filteredPlaces.map((place) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                return (
                  <Marker key={place.id} position={[place.lat, place.lng]}>
                    <Popup>
                      <strong>{getPlaceLabel(place.type, t)}</strong>
                      <br />
                      {place.name}
                      {typeof place.distanceKm === "number" && (
                        <p className="font-medium tabular-nums">
                          {place.distanceKm} {t?.kmAway || "km away"}
                        </p>
                      )}
                      {place.address && <p>{place.address}</p>}
                      {place.phone && <p>{place.phone}</p>}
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
            <h3 className="text-lg font-bold text-navy-900 mb-3">
              {t?.nearbyServicesTitle || "Nearby Services"}
            </h3>

            {!loadingPlaces &&
              !placesError &&
              filteredPlaces.length === 0 && (
                <p className="text-slate-600 text-sm">
                  {t?.noServicesCategory ||
                    "No services found in this category in the available OpenStreetMap data."}
                </p>
              )}

            <div className="grid gap-3">
              {filteredPlaces.map((place) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                const isSelectedRoute = activeRoute?.place?.id === place.id;
                return (
                  <div
                    key={place.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-navy-900 text-sm">
                          {getPlaceLabel(place.type, t)}
                        </h4>
                        {typeof place.distanceKm === "number" && (
                          <span className="text-xs font-semibold text-brand-700 tabular-nums">
                            · {place.distanceKm} {t?.kmAway || "km away"}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-medium text-navy-800 mt-0.5">
                        {place.name}
                      </p>

                      {place.address && (
                        <p className="text-xs text-slate-600 mt-0.5">{place.address}</p>
                      )}
                      {place.phone && (
                        <p className="text-xs text-slate-600">{place.phone}</p>
                      )}
                      {safeWebsite && (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-700 underline text-xs inline-block mt-1"
                        >
                          {t?.visitWebsite || "Visit website"}
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLoadWalkingRoute(place)}
                      disabled={routeLoadingId === place.id}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition ${
                        isSelectedRoute
                          ? "bg-brand-700 text-white border-brand-700"
                          : "bg-white text-navy-800 border-slate-300 hover:border-brand-500 hover:bg-brand-50"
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
                );
              })}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500">
        {t?.locPrivacyNote ||
          "Your live coordinates stay temporary and are never saved permanently to your account. Nearby service and walking route data comes from OpenStreetMap / OSRM and may be incomplete."}
      </p>

      <p className="text-xs sm:text-sm text-red-700 font-medium">
        {t?.sosDangerPrefix || "If you are in immediate danger"}
        {currentRegion ? ` (${currentRegion.label})` : ""},{" "}
        {t?.sosCallDirectly || "call"}{" "}
        {currentRegion ? currentRegion.summary : "112 (Emergency) / 110 (Police)"}.{" "}
        {t?.locDangerSuffix || "Do not rely on this map for emergency response."}
      </p>
    </div>
  );

  if (!compact) {
    return explorerBody;
  }

  return (
    <div className="my-4 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-rose-50/70 via-white to-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900">
              {t?.locCardTitle || "Location & Nearby Help"}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {t?.locCardDesc ||
                "Find nearby police stations, hospitals, pharmacies, and shelters with live walking routes and 30-minute Live Share links."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!location && (
            <button
              type="button"
              onClick={getMyLocation}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap transition"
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-navy-800 whitespace-nowrap transition"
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
            className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold text-brand-700 hover:bg-brand-50 whitespace-nowrap transition"
          >
            {t?.fullView || "Full View"}
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="px-5 py-5 border-t border-slate-200 bg-slate-50/40">
          {explorerBody}
        </div>
      )}
    </div>
  );
}
