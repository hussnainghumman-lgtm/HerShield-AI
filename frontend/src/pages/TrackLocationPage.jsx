import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Clock, ExternalLink, MapPin, Radio, ShieldAlert } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRegion } from "../context/RegionContext";
import ImmediateDangerCallout from "../components/ImmediateDangerCallout";
import ModuleArtworkCard from "../components/ModuleArtworkCard";
import { locationPillarImg, CARD_POSITIONS } from "../assets/pillarImages";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

export default function TrackLocationPage() {
  const { sessionId } = useParams();
  const { t } = useRegion() || {};

  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [endedReason, setEndedReason] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setError("Invalid live tracking link.");
      setLoading(false);
      return undefined;
    }

    let active = true;
    let source = null;

    fetch(`/api/live-share/${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            data?.error || "This live location session has expired or ended."
          );
        }
        return data;
      })
      .then((initial) => {
        if (!active) return;
        setSnapshot(initial);
        setLoading(false);
        if (!initial.active) {
          setEndedReason("stopped");
          return;
        }

        source = new EventSource(
          `/api/live-share/${encodeURIComponent(sessionId)}/stream`
        );
        source.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.snapshot) {
              setSnapshot(payload.snapshot);
            }
            if (payload.type === "ended") {
              setEndedReason(payload.reason || "stopped");
              source?.close();
            }
          } catch {
            // Ignore malformed SSE event
          }
        };
        source.onerror = () => {
          // EventSource auto-retries transient blips unless closed
        };
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Unable to load live tracking session.");
        setLoading(false);
      });

    return () => {
      active = false;
      source?.close();
    };
  }, [sessionId]);

  const mapsUrl = snapshot
    ? `https://www.google.com/maps?q=${snapshot.lat},${snapshot.lng}`
    : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <ModuleArtworkCard
        image={locationPillarImg}
        imagePosition="object-center"
        scrimVariant="standard"
        className="p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
              {snapshot && snapshot.active && !endedReason ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <Radio className="w-4 h-4 animate-pulse shrink-0" />
                  {t?.trackLiveStream || "Live Ephemeral Location Stream"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-brand-200">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {t?.trackLiveShare || "Live Location Share"}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">
              {snapshot?.label || t?.trackDefaultTitle || "Shared Safety Check-In"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
              {t?.trackSubtitle ||
                "Coordinates remain temporary in memory only and expire automatically without permanent storage."}
            </p>
          </div>

          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600/95 hover:bg-brand-500 border border-brand-300/30 backdrop-blur-md text-white text-xs font-semibold whitespace-nowrap shrink-0 transition"
            >
              {t?.openGoogleMaps || "Open in Google Maps"}
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}
        </div>
      </ModuleArtworkCard>

      {loading && (
        <ModuleArtworkCard
          image={locationPillarImg}
          scrimVariant="deep"
          className="h-80 animate-pulse p-6"
        >
          <div className="h-full flex items-center justify-center text-sm text-slate-300">
            Loading live coordinates...
          </div>
        </ModuleArtworkCard>
      )}

      {!loading && error && (
        <ModuleArtworkCard
          image={locationPillarImg}
          imagePosition="object-top"
          scrimVariant="deep"
          className="p-8 text-center"
        >
          <div className="space-y-4">
            <ShieldAlert className="w-10 h-10 text-amber-300 mx-auto" />
            <h2 className="text-lg font-bold text-white">{error}</h2>
            <p className="text-sm text-slate-200 max-w-md mx-auto">
              {t?.trackSubtitle ||
                "Live share rooms expire automatically after their configured window or when the sender ends sharing."}
            </p>
            <Link
              to="/"
              className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 border border-brand-300/30 text-white text-sm font-semibold whitespace-nowrap transition"
            >
              {t?.trackReturnHome || "Return to HerShield AI"}
            </Link>
          </div>
        </ModuleArtworkCard>
      )}

      {!loading && snapshot && (
        <div className="space-y-4">
          {endedReason && (
            <div className="rounded-xl border border-amber-300/30 bg-amber-950/75 backdrop-blur-md px-4 py-3 text-sm text-amber-100">
              {endedReason === "expired"
                ? "This temporary sharing session reached its expiry time. Showing the last received location."
                : "The sender stopped live sharing. Showing the last received location."}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ModuleArtworkCard
              image={locationPillarImg}
              imagePosition={CARD_POSITIONS[0]}
              scrimVariant="standard"
              className="p-4"
            >
              <p className="text-xs font-medium text-brand-200">
                {t?.trackCoordinates || "Coordinates"}
              </p>
              <p className="text-sm font-bold text-white mt-1 tabular-nums">
                {snapshot.lat.toFixed(5)}, {snapshot.lng.toFixed(5)}
              </p>
            </ModuleArtworkCard>

            <ModuleArtworkCard
              image={locationPillarImg}
              imagePosition={CARD_POSITIONS[1]}
              scrimVariant="standard"
              className="p-4"
            >
              <p className="text-xs font-medium text-brand-200">
                {t?.trackLastUpdated || "Last Updated"}
              </p>
              <p className="text-sm font-bold text-white mt-1 tabular-nums inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-300 shrink-0" />
                {new Date(snapshot.updatedAt).toLocaleTimeString()}
              </p>
            </ModuleArtworkCard>

            <ModuleArtworkCard
              image={locationPillarImg}
              imagePosition={CARD_POSITIONS[2]}
              scrimVariant="standard"
              className="p-4"
            >
              <p className="text-xs font-medium text-brand-200">
                {t?.trackExpiresAt || "Expires At"}
              </p>
              <p className="text-sm font-bold text-white mt-1 tabular-nums">
                {new Date(snapshot.expiresAt).toLocaleTimeString()}
              </p>
            </ModuleArtworkCard>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden p-2">
            <MapContainer
              center={[snapshot.lat, snapshot.lng]}
              zoom={15}
              style={{ height: "420px", width: "100%", borderRadius: "12px" }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap lat={snapshot.lat} lng={snapshot.lng} />
              <Marker position={[snapshot.lat, snapshot.lng]}>
                <Popup>
                  <strong>{snapshot.label}</strong>
                  <br />
                  {new Date(snapshot.updatedAt).toLocaleTimeString()}
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}

      <ImmediateDangerCallout />
    </div>
  );
}
