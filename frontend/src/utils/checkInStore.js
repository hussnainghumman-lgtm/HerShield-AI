// Safety check-in timer, saved in this browser so it keeps running while you
// move between pages. When time runs out without "I'm safe", the SOS pop-up
// opens, ready to send (it never sends anything by itself).
const KEY = "hershield_checkin";
export const CHECKIN_EVENT = "hershield:checkin-change";

const notify = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new window.Event(CHECKIN_EVENT));
};

export function loadCheckIn() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data?.endsAt !== "number") return null;
    return { endsAt: data.endsAt, missed: Boolean(data.missed), warned: Boolean(data.warned) };
  } catch {
    return null;
  }
}

function save(data) {
  try {
    if (data) window.localStorage.setItem(KEY, JSON.stringify(data));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the timer still works while this page is open.
  }
  notify();
}

export function startCheckIn(minutes, now = Date.now()) {
  save({ endsAt: now + minutes * 60_000, missed: false, warned: false });
}

export function addCheckInTime(minutes, now = Date.now()) {
  const current = loadCheckIn();
  const base = current && !current.missed ? Math.max(current.endsAt, now) : now;
  save({ endsAt: base + minutes * 60_000, missed: false, warned: false });
}

export function markCheckIn(patch) {
  const current = loadCheckIn();
  if (current) save({ ...current, ...patch });
}

export function clearCheckIn() {
  save(null);
}
