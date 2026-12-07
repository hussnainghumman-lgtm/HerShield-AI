import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useRegion } from "../context/RegionContext";

// Fix default map marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const categories = [
  { id: "all", label: "All Services" },
  { id: "police", label: "Police Stations" },
  { id: "hospital", label: "Hospitals" },
  { id: "pharmacy", label: "Pharmacies" },
  { id: "women_support", label: "Women's Support" },
];

function getPlaceLabel(type) {
  switch (type) {
    case "police":
      return "Police Station";
    case "hospital":
      return "Hospital";
    case "pharmacy":
      return "Pharmacy";
    case "women_support":
      return "Women's Support Centre";
    default:
      return "Nearby Service";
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

function formatRouteDistance(meters) {
  if (!Number.isFinite(meters)) return "";
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

function LocationSharingPage() {
  const { currentRegion } = useRegion() || {};
  const regionId = currentRegion?.id || "eu-de";

  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeRoute, setActiveRoute] = useState(null);
  const [loadingRouteId, setLoadingRouteId] = useState("");
  const [routeError, setRouteError] = useState("");
  const [areaInsights, setAreaInsights] = useState(null);

  const [error, setError] = useState("");
  const [placesError, setPlacesError] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingPlaces, setLoadingPlaces] = useState(false);

  // Load regional 3NF safety metrics from SQLite analytics endpoint
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `/api/analytics/insights?regionId=${encodeURIComponent(regionId)}&hourBand=late_night`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && data) {
          setAreaInsights(data);
        }
      })
      .catch(() => {
        // Non-blocking insights load
      });

    return () => controller.abort();
  }, [regionId]);

  // Get the user's location after permission
  const getMyLocation = () => {
    setError("");
    setPlacesError("");
    setRouteError("");
    setActiveRoute(null);
    setPlaces([]);

    if (!navigator.geolocation) {
      setError("Your browser does not support location access.");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoading(false);
      },
      () => {
        setError(
          "Location access was denied or unavailable. Check your browser permissions."
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Fetch nearby services via cached server proxy (/api/nearby-places)
  useEffect(() => {
    if (!location) return;

    const controller = new AbortController();

    const findNearbyPlaces = async () => {
      setLoadingPlaces(true);
      setPlacesError("");

      try {
        const params = new URLSearchParams({
          lat: String(location.lat),
          lng: String(location.lng),
          regionId,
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
  }, [location, regionId]);

  const handleShowWalkingRoute = async (place) => {
    if (!location || !place) return;
    setLoadingRouteId(String(place.id));
    setRouteError("");

    try {
      const params = new URLSearchParams({
        fromLat: String(location.lat),
        fromLng: String(location.lng),
        toLat: String(place.lat),
        toLng: String(place.lng),
      });
      const response = await fetch(`/api/route?${params.toString()}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !Array.isArray(data?.coordinates)) {
        throw new Error(data?.error || "Could not compute walking route.");
      }
      setActiveRoute({
        place,
        ...data,
      });
    } catch (err) {
      setRouteError(err?.message || "Could not load walking route.");
    } finally {
      setLoadingRouteId("");
    }
  };

  // Apply category filter
  const filteredPlaces =
    selectedCategory === "all"
      ? places
      : places.filter((place) => place.type === selectedCategory);

  const primaryMetric = areaInsights?.metrics?.[0] || null;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-3">
        My Location &amp; Nearby Help
      </h1>

      <p className="text-gray-600 mb-5">
        Find your location, discover nearby police stations, hospitals, pharmacies,
        and women&apos;s support centres, and preview walking routes directly on the map.
      </p>

      {primaryMetric && (
        <div className="mb-5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Regional Late-Night Area Context ({primaryMetric.region_label})
            </p>
            <p className="text-sm font-semibold text-navy-900 mt-0.5">
              {primaryMetric.district_name} &bull; Emergency {primaryMetric.emergency_number}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold tabular-nums">
              Safety Index: {primaryMetric.safety_index}/100
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium tabular-nums">
              Lighting: {primaryMetric.lighting_score} &bull; Support Density: {primaryMetric.support_density_score}
            </span>
          </div>
        </div>
      )}

      <button
        onClick={getMyLocation}
        disabled={loading}
        className="bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition"
      >
        {loading ? "Detecting Location..." : "Find My Location"}
      </button>

      {error && (
        <p className="text-red-600 mt-4">{error}</p>
      )}

      {location && (
        <div className="mt-6">
          <p className="text-green-700 font-semibold mb-3">
            Your location has been detected.
          </p>

          {loadingPlaces && (
            <p className="text-blue-700 mb-3">
              Searching for nearby services...
            </p>
          )}

          {placesError && (
            <p className="text-red-600 mb-3">
              {placesError}
            </p>
          )}

          {routeError && (
            <p className="text-red-600 mb-3 text-sm">
              {routeError}
            </p>
          )}

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                  selectedCategory === category.id
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-rose-500"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          {/* Active Walking Route Banner */}
          {activeRoute && (
            <div className="mb-5 bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-rose-700">
                    Walking Route Active ({activeRoute.source === "osrm" ? "Street Routing" : "Direct Path"})
                  </p>
                  <h2 className="text-base font-bold text-navy-900">
                    {activeRoute.place.name} &bull; {activeRoute.durationMinutes} min walk ({formatRouteDistance(activeRoute.distanceMeters)})
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${location.lat},${location.lng}&destination=${activeRoute.place.lat},${activeRoute.place.lng}&travelmode=walking`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Open in Google Maps
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveRoute(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 transition"
                  >
                    Clear Route
                  </button>
                </div>
              </div>

              {Array.isArray(activeRoute.steps) && activeRoute.steps.length > 0 && (
                <ol className="text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-1.5 list-decimal list-inside">
                  {activeRoute.steps.slice(0, 6).map((step, idx) => (
                    <li key={idx} className="truncate">
                      <span className="capitalize">{step.instruction}</span>{" "}
                      <span className="text-slate-500 tabular-nums">({step.distanceMeters} m)</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* Interactive map */}
          <MapContainer
            key={`${location.lat}-${location.lng}`}
            center={[location.lat, location.lng]}
            zoom={14}
            style={{
              height: "450px",
              width: "100%",
              borderRadius: "12px",
            }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {activeRoute && Array.isArray(activeRoute.coordinates) && (
              <Polyline
                positions={activeRoute.coordinates}
                pathOptions={{ color: "#e11d48", weight: 5, opacity: 0.88 }}
              />
            )}

            {/* User location */}
            <Marker position={[location.lat, location.lng]}>
              <Popup>Your current location</Popup>
            </Marker>

            {/* Nearby service markers */}
            {filteredPlaces.map((place) => {
              const safeWebsite = getSafeWebsiteUrl(place.website);
              return (
                <Marker key={place.id} position={[place.lat, place.lng]}>
                  <Popup>
                    <strong>{getPlaceLabel(place.type)}</strong>
                    <br />
                    {place.name}
                    {typeof place.distanceKm === "number" && (
                      <p className="font-medium tabular-nums">
                        {place.distanceKm} km away
                      </p>
                    )}
                    {place.address && <p>{place.address}</p>}
                    {place.phone && <p>Phone: {place.phone}</p>}
                    <div className="mt-2 flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => handleShowWalkingRoute(place)}
                        className="text-left text-xs font-semibold text-rose-700 underline"
                      >
                        Show Walking Route
                      </button>
                      {safeWebsite && (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-700 underline"
                        >
                          Visit website
                        </a>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          {/* Nearby services list */}
          <div className="mt-5">
            <h2 className="text-xl font-bold mb-3">
              Nearby Services
            </h2>

            {!loadingPlaces &&
              !placesError &&
              filteredPlaces.length === 0 && (
                <p className="text-gray-600">
                  No services found in this category in the
                  available OpenStreetMap data.
                </p>
              )}

            <div className="grid gap-3">
              {filteredPlaces.map((place) => {
                const safeWebsite = getSafeWebsiteUrl(place.website);
                const isSelected = activeRoute?.place?.id === place.id;
                const isLoadingRoute = loadingRouteId === String(place.id);

                return (
                  <div
                    key={place.id}
                    className={`bg-white border rounded-xl p-4 shadow-sm transition ${
                      isSelected ? "border-rose-500 ring-1 ring-rose-300" : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        {getPlaceLabel(place.type)}
                      </h3>
                      {typeof place.distanceKm === "number" && (
                        <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                          {place.distanceKm} km away
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 font-medium text-navy-900">{place.name}</p>

                    {place.address && (
                      <p className="text-sm text-gray-600">
                        {place.address}
                      </p>
                    )}

                    {place.phone && (
                      <p className="text-sm text-gray-600">
                        Phone: {place.phone}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleShowWalkingRoute(place)}
                        disabled={isLoadingRoute}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold transition"
                      >
                        {isLoadingRoute
                          ? "Routing..."
                          : isSelected
                          ? "Route Displayed"
                          : "Show Walking Route"}
                      </button>

                      <a
                        href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${location.lat},${location.lng};${place.lat},${place.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-slate-600 hover:text-navy-900 underline"
                      >
                        OpenStreetMap Directions
                      </a>

                      {safeWebsite && (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-700 underline text-xs"
                        >
                          Visit website
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => {
              setLocation(null);
              setPlaces([]);
              setActiveRoute(null);
              setSelectedCategory("all");
              setPlacesError("");
              setRouteError("");
            }}
            className="mt-5 bg-gray-600 hover:bg-gray-700 text-white px-5 py-3 rounded-xl"
          >
            Stop Showing Location
          </button>
        </div>
      )}

      {/* Privacy and safety notice */}
      <p className="text-sm text-gray-500 mt-5">
        Your precise coordinates stay in your browser and are never saved to your profile.
        Coarse area lookups log only anonymized 2-decimal grid category counts to help evaluate support coverage.
      </p>

      <p className="text-sm text-red-700 mt-3 font-medium">
        If you are in immediate danger{currentRegion ? ` in ${currentRegion.label}` : ""}, call{" "}
        {currentRegion ? currentRegion.summary : "112 (Emergency) / 110 (Police)"}.
        Do not rely on this map for emergency response.
      </p>
    </div>
  );
}

export default LocationSharingPage;
