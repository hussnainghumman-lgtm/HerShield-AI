import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Clock, ExternalLink, MapPin, Navigation, ShieldAlert, Timer } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRegion } from "../context/RegionContext";
import ImmediateDangerCallout from "../components/ImmediateDangerCallout";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Pink pulsing pin that matches the app.
const livePin = L.divIcon({
  className: "",
  html: '<span class="hs-live-pin"><span></span></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";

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
  const [place, setPlace] = useState("");
  const [now, setNow] = useState(() => Date.now());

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

  const lat = snapshot?.lat;
  const lng = snapshot?.lng;
  const coordKey = Number.isFinite(lat) && Number.isFinite(lng) ? `${lat.toFixed(3)},${lng.toFixed(3)}` : "";

  // Street + city for the shared position.
  useEffect(() => {
    if (!coordKey) return undefined;
    const [la, ln] = coordKey.split(",");
    const ctrl = new AbortController();
    fetch(`/api/reverse-geocode?lat=${la}&lng=${ln}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPlace(d?.label || ""))
      .catch(() => {});
    return () => ctrl.abort();
  }, [coordKey]);

  // Refresh "x min ago" and the time left.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const isLive = Boolean(snapshot?.active) && !endedReason && snapshot?.expiresAt > now;
  const minsAgo = snapshot ? Math.max(0, Math.round((now - snapshot.updatedAt) / 60000)) : 0;
  const minsLeft = snapshot ? Math.max(0, Math.ceil((snapshot.expiresAt - now - 1000) / 60000)) : 0;
  const mapsUrl = snapshot ? `https://www.google.com/maps?q=${lat},${lng}` : "";
  const directionsUrl = snapshot
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`
    : "";

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-rose-50 via-violet-50/60 to-transparent dark:from-transparent dark:via-transparent">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5 text-navy-900 dark:text-white">
        {/* Header */}
        <div className={`${CARD} p-5 sm:p-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center shadow-lg shadow-pink-500/30 shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                {loading ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">…</span>
                ) : isLive ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 dark:bg-pink-500/15 text-pink-700 dark:text-pink-200 px-2.5 py-1 text-xs font-bold">
                    <span className="relative flex w-2.5 h-2.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75 motion-safe:animate-ping" />
                      <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-pink-500" />
                    </span>
                    {t?.trackLiveNow || "Sharing live now"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 px-2.5 py-1 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    {t?.trackEnded || "Sharing has ended"}
                  </span>
                )}
                <h1 className="mt-2 text-2xl font-bold tracking-tight">
                  {snapshot?.label || t?.trackDefaultTitle || "Shared Safety Check-In"}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-xl">
                  {t?.trackSharedWithYou ||
                    "Someone you know shared their live location with you through HerShield AI. The map updates by itself."}
                </p>
              </div>
            </div>
            {mapsUrl && (
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-sm font-bold shadow-md shadow-pink-500/25 transition"
                >
                  <Navigation className="w-4 h-4" />
                  {t?.trackDirections || "Directions"}
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-violet-50 dark:hover:bg-white/10 text-sm font-semibold transition"
                >
                  {t?.openGoogleMaps || "Open in Google Maps"}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>

        {loading && (
          <div className={`${CARD} h-80 flex items-center justify-center text-sm text-slate-500 dark:text-slate-300 animate-pulse`}>
            {t?.trackLoading || "Loading live location..."}
          </div>
        )}

        {!loading && error && (
          <div className={`${CARD} p-8 text-center space-y-4`}>
            <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
            <h2 className="text-lg font-bold">{error}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {t?.trackExpiredHelp ||
                "Live links stop after their time runs out or when the sender ends SOS. Ask them to send a new link if you still need it."}
            </p>
            <Link
              to="/"
              className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition"
            >
              {t?.trackReturnHome || "Return to HerShield AI"}
            </Link>
          </div>
        )}

        {!loading && snapshot && (
          <>
            {!isLive && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-400/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
                {endedReason === "stopped"
                  ? t?.trackStoppedNote || "The sender ended sharing. This is the last location we received."
                  : t?.trackExpiredNote || "The sharing time ran out. This is the last location we received."}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`${CARD} p-4`}>
                <p className="text-xs font-semibold text-pink-700 dark:text-pink-300 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {t?.trackNear || "Near"}
                </p>
                <p className="mt-1 font-bold leading-snug">{place || t?.trackCoordinates || "Coordinates"}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {lat.toFixed(5)}, {lng.toFixed(5)}
                </p>
              </div>
              <div className={`${CARD} p-4`}>
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {t?.trackLastUpdated || "Last Updated"}
                </p>
                <p className="mt-1 font-bold tabular-nums">{new Date(snapshot.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {minsAgo === 0 ? t?.trackJustNow || "Just now" : `${minsAgo} ${t?.trackMinAgo || "min ago"}`}
                </p>
              </div>
              <div className={`${CARD} p-4`}>
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5" />
                  {t?.trackSharingUntil || "Sharing until"}
                </p>
                <p className="mt-1 font-bold tabular-nums">{new Date(snapshot.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isLive ? `${minsLeft} ${t?.sosMinLeft || "min left"}` : t?.trackEnded || "Sharing has ended"}
                </p>
              </div>
            </div>

            <div className={`${CARD} overflow-hidden p-2 relative isolate z-0`}>
              <MapContainer
                center={[lat, lng]}
                zoom={16}
                style={{ height: "440px", width: "100%", borderRadius: "14px" }}
              >
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterMap lat={lat} lng={lng} />
                <Marker position={[lat, lng]} icon={livePin}>
                  <Popup>
                    <strong>{place || snapshot.label}</strong>
                    <br />
                    {new Date(snapshot.updatedAt).toLocaleTimeString()}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </>
        )}

        <ImmediateDangerCallout />
      </div>
    </div>
  );
}
