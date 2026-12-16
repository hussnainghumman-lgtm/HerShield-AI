import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { loadLive, clearLive, SOS_LIVE_EVENT } from "../utils/sosLiveStore";

// Keeps sending your position to a running SOS live link on every page,
// even when the SOS pop-up is closed, until "End SOS" is confirmed.
// Renders nothing.
const MIN_GAP_MS = 10_000;

export default function SosLiveKeeper() {
  const { user } = useAuth() || {};
  const uid = user?.uid;

  useEffect(() => {
    if (!uid || typeof navigator === "undefined" || !navigator.geolocation) return undefined;

    let watchId = null;
    let lastSent = 0;

    const stop = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
    };

    const send = (pos) => {
      const live = loadLive();
      if (!live) {
        stop();
        return;
      }
      const now = Date.now();
      if (now - lastSent < MIN_GAP_MS) return;
      lastSent = now;
      fetch(`/api/live-share/${live.sessionId}/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-host-token": live.hostToken },
        body: JSON.stringify({
          hostToken: live.hostToken,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      })
        .then((res) => {
          // The link was ended or has expired on the server.
          if (res.status === 404 || res.status === 410) {
            clearLive();
            stop();
          }
        })
        .catch(() => {
          // Offline for a moment: the next position will try again.
        });
    };

    const start = () => {
      if (watchId !== null || !loadLive()) return;
      watchId = navigator.geolocation.watchPosition(send, () => {}, {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      });
    };

    const sync = () => (loadLive() ? start() : stop());
    sync();
    window.addEventListener(SOS_LIVE_EVENT, sync);
    const timer = window.setInterval(sync, 60_000);

    return () => {
      stop();
      window.removeEventListener(SOS_LIVE_EVENT, sync);
      window.clearInterval(timer);
    };
  }, [uid]);

  return null;
}
