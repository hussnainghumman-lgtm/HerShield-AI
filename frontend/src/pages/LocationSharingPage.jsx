
import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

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
  { id: "police", label: "🚓 Police" },
  { id: "hospital", label: "🏥 Hospitals" },
  { id: "pharmacy", label: "💊 Pharmacies" },
  { id: "women_support", label: "💜 Women's Support" },
];

function getPlaceLabel(type) {
  switch (type) {
    case "police":
      return "🚓 Police Station";
    case "hospital":
      return "🏥 Hospital";
    case "pharmacy":
      return "💊 Pharmacy";
    case "women_support":
      return "💜 Women's Support Centre";
    default:
      return "Nearby Service";
  }
}

function LocationSharingPage() {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [error, setError] = useState("");
  const [placesError, setPlacesError] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingPlaces, setLoadingPlaces] = useState(false);

  // Get the user's location after permission
  const getMyLocation = () => {
    setError("");
    setPlacesError("");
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

  // Find nearby services using OpenStreetMap (Overpass with Nominatim fallback)
  useEffect(() => {
    if (!location) return;

    const controller = new AbortController();

    const fetchWithTimeout = async (url, options = {}, timeoutMs = 8000) => {
      const timeoutController = new AbortController();
      const onAbort = () => timeoutController.abort();
      controller.signal.addEventListener("abort", onAbort, { once: true });
      const timer = setTimeout(() => timeoutController.abort(), timeoutMs);
      try {
        return await fetch(url, {
          ...options,
          signal: timeoutController.signal,
        });
      } finally {
        clearTimeout(timer);
        controller.signal.removeEventListener("abort", onAbort);
      }
    };

    const fetchFromOverpass = async () => {
      const query = `
        [out:json][timeout:15];
        (
          nwr(around:5000,${location.lat},${location.lng})
            ["amenity"~"^(police|hospital|pharmacy)$"];

          nwr(around:5000,${location.lat},${location.lng})
            ["social_facility"="shelter"]
            ["women"="yes"];
        );
        out center tags;
      `;

      const endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetchWithTimeout(
            `${endpoint}?data=${encodeURIComponent(query)}`,
            {
              method: "GET",
              headers: { Accept: "application/json" },
            },
            4000
          );

          if (!response.ok) continue;

          const data = await response.json();
          if (!Array.isArray(data?.elements)) continue;

          return data.elements
            .map((place) => {
              const lat = place.lat ?? place.center?.lat;
              const lng = place.lon ?? place.center?.lon;

              if (lat == null || lng == null) return null;

              const type =
                place.tags?.amenity ||
                (place.tags?.social_facility === "shelter" &&
                place.tags?.women === "yes"
                  ? "women_support"
                  : "other");

              return {
                id: `${place.type}-${place.id}`,
                name: place.tags?.name || "Name not listed",
                type,
                lat,
                lng,
                phone:
                  place.tags?.phone ||
                  place.tags?.["contact:phone"],
                website:
                  place.tags?.website ||
                  place.tags?.["contact:website"],
                address: [
                  place.tags?.["addr:street"],
                  place.tags?.["addr:housenumber"],
                  place.tags?.["addr:city"],
                ]
                  .filter(Boolean)
                  .join(", "),
              };
            })
            .filter(Boolean);
        } catch (err) {
          if (controller.signal.aborted) throw err;
        }
      }

      throw new Error("Overpass endpoints unavailable.");
    };

    const fetchFromNominatim = async () => {
      const latDelta = 0.045;
      const lngDelta =
        0.045 / Math.max(Math.cos((location.lat * Math.PI) / 180), 0.2);
      const viewbox = [
        (location.lng - lngDelta).toFixed(5),
        (location.lat + latDelta).toFixed(5),
        (location.lng + lngDelta).toFixed(5),
        (location.lat - latDelta).toFixed(5),
      ].join(",");

      const searches = [
        { q: "police", type: "police" },
        { q: "hospital", type: "hospital" },
        { q: "pharmacy", type: "pharmacy" },
        { q: "women shelter", type: "women_support" },
      ];

      const collected = new Map();

      for (const item of searches) {
        if (controller.signal.aborted) break;
        try {
          const url =
            `https://nominatim.openstreetmap.org/search?format=jsonv2` +
            `&addressdetails=1&extratags=1&bounded=1&limit=8` +
            `&viewbox=${viewbox}&q=${encodeURIComponent(item.q)}`;

          const response = await fetchWithTimeout(
            url,
            { headers: { Accept: "application/json" } },
            8000
          );
          if (!response.ok) continue;

          const rows = await response.json();
          if (!Array.isArray(rows)) continue;

          for (const row of rows) {
            if (row.category === "highway" || row.category === "waterway") {
              continue;
            }
            const lat = Number(row.lat);
            const lng = Number(row.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

            const id = `nominatim-${row.place_id}`;
            if (collected.has(id)) continue;

            const addr = row.address || {};
            const street = [addr.road, addr.house_number]
              .filter(Boolean)
              .join(" ");
            const city = addr.city || addr.town || addr.village || addr.suburb;

            collected.set(id, {
              id,
              name:
                row.name ||
                row.display_name?.split(",")[0] ||
                "Name not listed",
              type: item.type,
              lat,
              lng,
              phone:
                row.extratags?.phone ||
                row.extratags?.["contact:phone"],
              website:
                row.extratags?.website ||
                row.extratags?.["contact:website"],
              address: [street, city].filter(Boolean).join(", "),
            });
          }
        } catch (err) {
          if (controller.signal.aborted) throw err;
        }
      }

      if (collected.size === 0) {
        throw new Error("No nearby services returned.");
      }

      return Array.from(collected.values());
    };

    const findNearbyPlaces = async () => {
      setLoadingPlaces(true);
      setPlacesError("");

      try {
        let nearbyPlaces;
        try {
          nearbyPlaces = await fetchFromOverpass();
        } catch (overpassErr) {
          if (controller.signal.aborted) return;
          nearbyPlaces = await fetchFromNominatim();
        }

        if (!controller.signal.aborted) {
          setPlaces(nearbyPlaces);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setPlacesError(
            "Could not load nearby places. Please try again later."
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
  }, [location]);

  // Apply category filter
  const filteredPlaces =
    selectedCategory === "all"
      ? places
      : places.filter(
          (place) => place.type === selectedCategory
        );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-3">
        My Location & Nearby Help
      </h1>

      <p className="text-gray-600 mb-5">
        Find your location and discover nearby police stations,
        hospitals, pharmacies and women's support services.
      </p>

      <button
        onClick={getMyLocation}
        disabled={loading}
        className="bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition"
      >
        {loading ? "Detecting Location..." : "📍 Find My Location"}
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

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() =>
                  setSelectedCategory(category.id)
                }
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

          {/* Interactive map */}
          <MapContainer
            key={`${location.lat}-${location.lng}`}
            center={[location.lat, location.lng]}
            zoom={13}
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

            {/* User location */}
            <Marker
              position={[location.lat, location.lng]}
            >
              <Popup>Your current location</Popup>
            </Marker>

            {/* Nearby service markers */}
            {filteredPlaces.map((place) => (
              <Marker
                key={place.id}
                position={[place.lat, place.lng]}
              >
                <Popup>
                  <strong>
                    {getPlaceLabel(place.type)}
                  </strong>

                  <br />

                  {place.name}

                  {place.address && (
                    <p>{place.address}</p>
                  )}

                  {place.phone && (
                    <p>Phone: {place.phone}</p>
                  )}

                  {place.website && (
                    <p>
                      <a
                        href={place.website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit website
                      </a>
                    </p>
                  )}
                </Popup>
              </Marker>
            ))}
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
              {filteredPlaces.map((place) => (
                <div
                  key={place.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
                >
                  <h3 className="font-semibold">
                    {getPlaceLabel(place.type)}
                  </h3>

                  <p>{place.name}</p>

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

                  {place.website && (
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-700 underline text-sm"
                    >
                      Visit website
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              setLocation(null);
              setPlaces([]);
              setSelectedCategory("all");
              setPlacesError("");
            }}
            className="mt-5 bg-gray-600 hover:bg-gray-700 text-white px-5 py-3 rounded-xl"
          >
            Stop Showing Location
          </button>
        </div>
      )}

      {/* Privacy and safety notice */}
      <p className="text-sm text-gray-500 mt-5">
        Your location is displayed in this browser and is not
        saved to Firebase or shared with trusted contacts.
        Nearby service information comes from OpenStreetMap
        and may be incomplete or outdated.
      </p>

      <p className="text-sm text-red-700 mt-3 font-medium">
        If you are in immediate danger in Germany, call 110
        for police or 112 for ambulance/fire services.
        Do not rely on this map for emergency response.
      </p>
    </div>
  );
}

export default LocationSharingPage;
