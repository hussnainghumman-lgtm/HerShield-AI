import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { requestOpenSos } from "./GlobalSosLauncher";
import { loadCheckIn, markCheckIn, CHECKIN_EVENT } from "../utils/checkInStore";

// Watches the safety check-in timer on every page. One minute before the end
// it sends a reminder; at the end (no "I'm safe") it opens the SOS pop-up.
// Renders nothing.
function showNotification(title, body) {
  try {
    if (typeof window.Notification === "function" && window.Notification.permission === "granted") {
      new window.Notification(title, { body, tag: "hershield-checkin" });
    }
  } catch {
    // Notifications not available: the in-page alert still shows.
  }
}

export default function CheckInWatcher() {
  const { user } = useAuth() || {};
  const { t } = useRegion() || {};
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return undefined;
    const check = () => {
      const c = loadCheckIn();
      if (!c || c.missed) return;
      const left = c.endsAt - Date.now();
      if (left <= 0) {
        markCheckIn({ missed: true });
        showNotification(
          t?.checkMissedTitle || "You didn't check in",
          t?.checkMissedText || "Your SOS is open and ready to send. Tap I'm safe if you're OK."
        );
        requestOpenSos();
      } else if (left <= 60_000 && !c.warned) {
        markCheckIn({ warned: true });
        showNotification(
          t?.checkTitle || "Safety check-in",
          t?.checkReminder || "One minute left. Are you safe? Open HerShield and tap I'm safe."
        );
      }
    };
    check();
    const id = window.setInterval(check, 5000);
    window.addEventListener(CHECKIN_EVENT, check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener(CHECKIN_EVENT, check);
    };
  }, [uid, t]);

  return null;
}
