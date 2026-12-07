import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Radio, Clock, ExternalLink, ShieldAlert, ArrowLeft } from "lucide-react";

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
    map.setView([lat, lng]);
  }, [map, lat, lng]);
  return null;
}

export default function TrackLocationPage() {
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [snapshot, setSnapshot] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId || !token) {
      setStatusError("This live tracking link is missing a valid session token.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    const encodedId = encodeURIComponent(sessionId);
    const encodedToken = encodeURIComponent(token);

    fetch(`/api/live-location/${encodedId}?token=${encodedToken}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Live sharing link not found or has expired.");
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setSnapshot(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStatusError(err?.message || "Unable to load live session.");
          setLoading(false);
        }
      });

    const source = new EventSource(
      `/api/live-location/${encodedId}/stream?token=${encodedToken}`
    );

    const handleEvent = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setSnapshot(parsed);
        setStatusError("");
        setLoading(false);
      } catch {
        // Ignore malformed SSE event
      }
    };

    source.addEventListener("location:init", handleEvent);
    source.addEventListener("location:update", handleEvent);
    source.addEventListener("location:stopped", handleEvent);
    source.onerror = () => {
      // Allow browser EventSource automatic retry unless snapshot already ended
    };

    return () => {
      cancelled = true;
      source.removeEventListener("location:init", handleEvent);
      source.removeEventListener("location:update", handleEvent);
      source.removeEventListener("location:stopped", handleEvent);
      source.close();
    };
  }, [sessionId, token]);

  const coords = snapshot?.location || null;
  const isLive = Boolean(snapshot?.active);
  const googleMapsHref = coords
    ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}`
    : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to HerShield AI
          </Link>
          <h1 className="text-2xl font-bold text-navy-900">
            Trusted Contact Live Location Stream
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Ephemeral real-time location room shared via encrypted session token. Updates automatically when GPS changes.
          </p>
        </div>

        {snapshot && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
              isLive
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-slate-200 text-slate-700 border border-slate-300"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {isLive ? "LIVE STREAM ACTIVE" : "SESSION ENDED"}
          </span>
        )}
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">
          Connecting to live location stream...
        </div>
      )}

      {statusError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-800 space-y-2">
          <p className="font-bold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Unable to View Live Location
          </p>
          <p>{statusError}</p>
        </div>
      )}

      {snapshot && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="space-y-0.5">
              <p className="font-semibold text-navy-900 text-sm">
                {snapshot.label}
              </p>
              <p className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-700" />
                {snapshot.updatedAt
                  ? `Last updated ${new Date(snapshot.updatedAt).toLocaleTimeString()}`
                  : "Waiting for first GPS fix from sender"}
                {coords?.accuracy ? ` • Accuracy ~${coords.accuracy} m` : ""}
              </p>
            </div>

            {googleMapsHref && (
              <a
                href={googleMapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 font-semibold hover:bg-brand-100 transition"
              >
                Open Pin in Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {coords ? (
            <MapContainer
              center={[coords.lat, coords.lng]}
              zoom={15}
              style={{ height: "400px", width: "100%", borderRadius: "12px" }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap lat={coords.lat} lng={coords.lng} />
              <Marker position={[coords.lat, coords.lng]}>
                <Popup>
                  <strong>{snapshot.label}</strong>
                  <br />
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-56 rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-600">
              Live room is open. Waiting for sender GPS position...
            </div>
          )}

          <p className="text-[11px] text-slate-500">
            Sessions automatically expire after the sender&apos;s timer ends ({new Date(snapshot.expiresAt).toLocaleTimeString()}). In any emergency, contact local emergency services (112 / 999 / 911) directly.
          </p>
        </div>
      )}
    </div>
  );
}
