// Remembers the running SOS live link for this browser tab, so closing the
// SOS pop-up or changing page does not stop sharing. Only "End SOS" does.
const LIVE_KEY = "hershield_sos_live";
export const SOS_LIVE_EVENT = "hershield:sos-live-change";

const notify = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new window.Event(SOS_LIVE_EVENT));
  }
};

export function loadLive(now = Date.now()) {
  try {
    const raw = window.sessionStorage.getItem(LIVE_KEY);
    if (!raw) return null;
    const live = JSON.parse(raw);
    if (!live?.sessionId || !live?.hostToken || !live?.url) return null;
    if (typeof live.endsAt === "number" && live.endsAt <= now) return null;
    return live;
  } catch {
    return null;
  }
}

export function saveLive(live) {
  try {
    window.sessionStorage.setItem(LIVE_KEY, JSON.stringify(live));
  } catch {
    // Private mode or storage full: sharing still works while the page is open.
  }
  notify();
}

export function clearLive() {
  try {
    window.sessionStorage.removeItem(LIVE_KEY);
  } catch {
    // ignore
  }
  notify();
}
