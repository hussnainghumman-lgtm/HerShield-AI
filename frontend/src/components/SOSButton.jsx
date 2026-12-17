import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  CheckCircle2,
  X,
  MapPin,
  Copy,
  Check,
  Share2,
  Mail,
  MessageSquare,
  Radio,
  RefreshCw,
  Mic,
  MicOff,
  PhoneCall,
  PhoneIncoming,
  LogIn,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { useVoiceDictation } from "../hooks/useVoiceDictation";
import { appendTranscript } from "../utils/voiceUtils";
import {
  extractDialablePhone,
  buildSmsHref,
  buildMailtoHref,
} from "../utils/phoneUtils";
import { contactsPillarImg } from "../assets/pillarImages";
import ModuleArtworkCard from "./ModuleArtworkCard";
import { loadLive, saveLive, clearLive } from "../utils/sosLiveStore";
import { loadCheckIn, clearCheckIn, CHECKIN_EVENT } from "../utils/checkInStore";
import ImmediateDangerCallout from "./ImmediateDangerCallout";
import FakeCallModal from "./FakeCallModal";
import { markFakeCallTried, FAKE_CALL_EVENT } from "../utils/setupStore";

const SOS_SMALL_BTN =
  "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 text-violet-800 dark:text-slate-100 hover:bg-violet-50 dark:hover:bg-white/10 text-[11px] font-semibold whitespace-nowrap transition disabled:opacity-50";
const SOS_SEND_BTN =
  "inline-flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg text-white text-xs font-bold whitespace-nowrap transition";

function SosStepTitle({ n, done = false, children }) {
  return (
    <p className="flex items-center gap-2 font-bold text-[13px] whitespace-nowrap">
      <span
        className={`w-6 h-6 rounded-full text-white text-[11px] flex items-center justify-center shrink-0 ${
          done ? "bg-emerald-600" : "bg-pink-600"
        }`}
      >
        {done ? <Check className="w-3.5 h-3.5" /> : n}
      </span>
      {children}
    </p>
  );
}

const initials = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "?";

const DEFAULT_SOS_TEXT =
  "SOS! I need help right now. Please check my location and contact me immediately.";

export default function SOSButton({
  defaultActive = false,
  inModal = false,
  onCloseModal,
}) {
  const { user, loading: authLoading } = useAuth();
  const { language, t } = useRegion() || {};

  // A live link that is still running (e.g. after closing the pop-up) keeps SOS on.
  const [active, setActive] = useState(() => Boolean(defaultActive) || Boolean(loadLive()));
  const [sosText, setSosText] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("urgent");
  const [localCoords, setLocalCoords] = useState(null);
  const [locStatus, setLocStatus] = useState("");
  const [capturingLoc, setCapturingLoc] = useState(false);

  const [contacts, setContacts] = useState([]);
  // Contacts ticked in "Send to"; empty means just the primary contact.
  const [pickedIds, setPickedIds] = useState([]);
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [activatedAt, setActivatedAt] = useState(() =>
    defaultActive ? new Date().toLocaleTimeString() : ""
  );

  const [liveSession, setLiveSession] = useState(() => loadLive());
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [checkInMissed, setCheckInMissed] = useState(() => Boolean(loadCheckIn()?.missed));
  const [extending, setExtending] = useState(false);
  const [, setCreatingLiveShare] = useState(false);
  const [liveError, setLiveError] = useState(false);
  const [placeLabel, setPlaceLabel] = useState("");
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [fakeCallOpen, setFakeCallOpen] = useState(false);
  const openFakeCall = useCallback(() => {
    setFakeCallOpen(true);
    markFakeCallTried();
  }, []);
  // "Try the fake call" from the homepage setup steps.
  useEffect(() => {
    if (inModal) return undefined;
    window.addEventListener(FAKE_CALL_EVENT, openFakeCall);
    return () => window.removeEventListener(FAKE_CALL_EVENT, openFakeCall);
  }, [inModal, openFakeCall]);

  const watchIdRef = useRef(null);
  const liveSessionRef = useRef(liveSession);
  const creatingLiveRef = useRef(false);
  const activeRef = useRef(active);

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const primaryContact = contacts[0] || null;
  const pickedContacts = contacts.filter((c) => pickedIds.includes(c.id));
  const activeRecipients = pickedContacts.length
    ? pickedContacts
    : primaryContact
    ? [primaryContact]
    : [];
  const selectedContact = activeRecipients[0] || null;
  const isAllMode = activeRecipients.length > 1;
  const allPicked = contacts.length > 0 && activeRecipients.length === contacts.length;
  const togglePick = (id) =>
    setPickedIds((prev) => {
      const base = prev.length ? prev : primaryContact ? [primaryContact.id] : [];
      const next = base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
      return next.length ? next : base;
    });
  const toggleAll = () =>
    setPickedIds(allPicked ? (primaryContact ? [primaryContact.id] : []) : contacts.map((c) => c.id));

  const defaultSosPrompt = t?.sosDefaultText || DEFAULT_SOS_TEXT;
  const presets = [
    {
      id: "walking",
      label: t?.sosPresetWalkingLabel || "Walking Home",
      text:
        t?.sosPresetWalkingText ||
        "I'm walking home now—sharing my live location so you can keep an eye on my route.",
    },
    {
      id: "checkin",
      label: t?.sosPresetCheckInLabel || "Check-In",
      text:
        t?.sosPresetCheckInText ||
        "Please call or check in with me when you see this. Here is my current location.",
    },
    {
      id: "urgent",
      label: t?.sosPresetUrgentLabel || "Urgent Help",
      text: defaultSosPrompt,
    },
  ];

  const {
    listening: voiceListening,
    interimText: voiceInterim,
    voiceError,
    clearVoiceError,
    stopListening: stopVoiceListening,
    toggleListening: toggleVoiceListening,
  } = useVoiceDictation({
    language: language || "en",
    onTranscript: (spoken) => {
      setSelectedPreset("custom");
      setSosText((prev) =>
        appendTranscript(prev, spoken, {
          replaceIfDefault: true,
          defaultText: defaultSosPrompt,
        })
      );
    },
  });

  const sosVoiceErrorText =
    voiceError === "unsupported"
      ? t?.voiceUnsupported ||
        "Voice dictation is not supported in this browser. Please type your message."
      : voiceError === "iframeBlocked"
      ? t?.voiceIframeBlocked ||
        "Microphone access is blocked by this preview frame even when enabled in settings. Open the app in a new tab to use voice input."
      : voiceError === "noMic"
      ? t?.voiceNoMic || "No working microphone was detected on this device."
      : voiceError === "permission"
      ? t?.voicePermissionDenied ||
        "Microphone permission is blocked. Allow microphone access in browser settings and try again."
      : voiceError === "noSpeech"
      ? t?.voiceNoSpeech ||
        "No speech detected. Speak clearly near your microphone and try again."
      : voiceError
      ? t?.voiceFailed ||
        "Voice recognition could not start. Please try again or type your message."
      : "";

  useEffect(() => {
    if (!user?.uid) {
      setContacts([]);
      setPickedIds([]);
      return;
    }

    let mounted = true;
    contactsService
      .getAll(user.uid)
      .then((list) => {
        if (!mounted || !Array.isArray(list)) return;
        const sorted = [...list].sort(
          (a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary))
        );
        setContacts(sorted);
        setPickedIds((prev) => prev.filter((id) => sorted.some((c) => c.id === id)));
      })
      .catch(() => {
        const snapshot = contactsService.getCachedSnapshot(user.uid);
        if (mounted && snapshot.contacts.length > 0) {
          const sorted = [...snapshot.contacts].sort(
            (a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary))
          );
          setContacts(sorted);
          setPickedIds((prev) => prev.filter((id) => sorted.some((c) => c.id === id)));
        }
      });

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  // Stops GPS updates only; the live link keeps its last position.
  const pauseTracking = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Ends sharing for good (End SOS or signing out).
  const stopTracking = useCallback(() => {
    pauseTracking();
    const currentLive = liveSessionRef.current;
    if (currentLive?.sessionId && currentLive?.hostToken) {
      fetch(`/api/live-share/${currentLive.sessionId}/stop`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-host-token": currentLive.hostToken,
        },
        body: JSON.stringify({ hostToken: currentLive.hostToken }),
      }).catch(() => {
        // Ignore cleanup failure
      });
    }
    liveSessionRef.current = null;
    creatingLiveRef.current = false;
    setLiveSession(null);
    clearLive();
  }, [pauseTracking]);

  // Show why SOS opened when a safety check-in was missed.
  useEffect(() => {
    const sync = () => setCheckInMissed(Boolean(loadCheckIn()?.missed));
    window.addEventListener(CHECKIN_EVENT, sync);
    return () => window.removeEventListener(CHECKIN_EVENT, sync);
  }, []);

  // Closing the pop-up or leaving the page only pauses GPS updates.
  useEffect(() => {
    return () => {
      pauseTracking();
    };
  }, [pauseTracking]);

  const createOrUpdateLiveShare = useCallback(async (latNum, lngNum) => {
    if (!activeRef.current) return;

    const currentLive = liveSessionRef.current;
    if (currentLive?.sessionId && currentLive?.hostToken) {
      fetch(`/api/live-share/${currentLive.sessionId}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-host-token": currentLive.hostToken,
        },
        body: JSON.stringify({
          lat: latNum,
          lng: lngNum,
          hostToken: currentLive.hostToken,
        }),
      }).catch(() => {
        // Ignore transient background GPS push errors
      });
      return;
    }

    if (creatingLiveRef.current) return;
    creatingLiveRef.current = true;
    setCreatingLiveShare(true);

    try {
      const response = await fetch("/api/live-share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: latNum,
          lng: lngNum,
          label: "Emergency SOS Alert",
          durationMinutes: 30,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (activeRef.current && response.ok && data.sharePath) {
        const sessionObj = {
          sessionId: data.sessionId,
          hostToken: data.hostToken,
          url: `${window.location.origin}${data.sharePath}`,
          endsAt: Date.now() + 30 * 60 * 1000,
        };
        liveSessionRef.current = sessionObj;
        setLiveSession(sessionObj);
        saveLive(sessionObj);
        setLiveError(false);
      } else if (activeRef.current) {
        setLiveError(true);
      }
    } catch {
      setLiveError(true);
      // Static Google Maps link still works even if live link fails
    } finally {
      creatingLiveRef.current = false;
      setCreatingLiveShare(false);
    }
  }, []);

  const startLocationTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setLocStatus("Geolocation is unavailable in this browser.");
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setCapturingLoc(true);
    setLocStatus("Detecting your current GPS location...");

    const handleCoords = (pos) => {
      const latNum = pos.coords.latitude;
      const lngNum = pos.coords.longitude;
      setLocalCoords({
        lat: latNum.toFixed(5),
        lng: lngNum.toFixed(5),
      });
      setLocStatus("Live location ready to send.");
      setCapturingLoc(false);
      createOrUpdateLiveShare(latNum, lngNum);
    };

    const handleFinalGeoError = (geoErr) => {
      if (geoErr?.code === 1) {
        setLocStatus(
          "Location permission is blocked by your browser or preview frame. Allow Location in the address bar (or open in a new tab), or send your SOS without coordinates."
        );
      } else {
        setLocStatus(
          "Could not read GPS on this device right now. Tap Retry GPS or send your SOS alert without coordinates."
        );
      }
      setCapturingLoc(false);
    };

    navigator.geolocation.getCurrentPosition(
      handleCoords,
      (firstErr) => {
        if (firstErr?.code === 1) {
          handleFinalGeoError(firstErr);
          return;
        }
        navigator.geolocation.getCurrentPosition(handleCoords, handleFinalGeoError, {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300000,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 6000,
        maximumAge: 15000,
      }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      handleCoords,
      () => {
        // Keep last valid fix if watch fails transiently
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, [createOrUpdateLiveShare]);

  useEffect(() => {
    if ((defaultActive || activeRef.current) && user?.uid) {
      startLocationTracking();
    }
  }, [defaultActive, user?.uid, startLocationTracking]);

  useEffect(() => {
    if (!user && active) {
      activeRef.current = false;
      setActive(false);
      stopVoiceListening();
      clearVoiceError();
      stopTracking();
    }
  }, [user, active, stopVoiceListening, clearVoiceError, stopTracking]);

  const handleActivateSos = () => {
    if (!user) return;
    setCopied(false);
    setShareFeedback("");
    setActivatedAt(new Date().toLocaleTimeString());
    activeRef.current = true;
    setActive(true);
    startLocationTracking();
  };

  const handleEndSos = () => {
    activeRef.current = false;
    setActive(false);
    setShareFeedback("");
    setCopied(false);
    setLocalCoords(null);
    setLocStatus("");
    stopVoiceListening();
    clearVoiceError();
    stopTracking();
    setConfirmEnd(false);
    onCloseModal?.();
  };

  // Closing the pop-up keeps sharing; reopening SOS continues the same link.
  const handleClosePopup = () => {
    stopVoiceListening();
    pauseTracking();
    onCloseModal?.();
  };


  const mapUrl = localCoords
    ? `https://www.google.com/maps?q=${localCoords.lat},${localCoords.lng}`
    : "";

  const recipientPrefix = isAllMode
    ? `${activeRecipients.map((c) => c.name).join(", ")} — `
    : selectedContact
    ? `Hi ${selectedContact.name}, `
    : "";

  const cleanBodyText = sosText.trim() || defaultSosPrompt;
  const compiledMessage = localCoords
    ? `${recipientPrefix}${cleanBodyText}\nMy location: ${placeLabel ? `near ${placeLabel} (${localCoords.lat}, ${localCoords.lng})` : `${localCoords.lat}, ${localCoords.lng}`}\nMap link: ${mapUrl}${
        liveSession?.url ? `\nLive tracking (30 min): ${liveSession.url}` : ""
      }`
    : `${recipientPrefix}${cleanBodyText}`;

  const primaryPhone = extractDialablePhone(primaryContact?.phoneNote);
  const selectedPhone = extractDialablePhone(selectedContact?.phoneNote);

  const recipientPhones = activeRecipients.map((c) => c.phoneNote);
  const recipientEmails = activeRecipients.map((c) => c.email);

  const contactPhone = selectedPhone;
  const whatsappDigits =
    !isAllMode && contactPhone ? contactPhone.replace(/\D/g, "") : "";

  const mailtoHref = buildMailtoHref(
    recipientEmails,
    "SOS! I Need Help",
    compiledMessage
  );
  const smsHref = buildSmsHref(recipientPhones, compiledMessage);
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(compiledMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(compiledMessage)}`;

  const canUseWebShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(compiledMessage);
      setCopied(true);
      setShareFeedback(
        isAllMode
          ? `SOS alert for ${activeRecipients.length} contacts copied to clipboard.`
          : "SOS alert and location copied to clipboard."
      );
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareFeedback("Clipboard is unavailable in this browser.");
    }
  };

  const handleNativeShare = async () => {
    if (!canUseWebShare) return;
    try {
      await navigator.share({
        title: "SOS! I Need Help",
        text: compiledMessage,
        ...(mapUrl ? { url: mapUrl } : {}),
      });
      setShareFeedback(
        isAllMode
          ? `Share sheet opened for ${activeRecipients.length} contacts.`
          : selectedContact
          ? `Share sheet opened for ${selectedContact.name}.`
          : "Share sheet opened."
      );
    } catch (err) {
      if (err?.name !== "AbortError") {
        setShareFeedback("Could not open device share sheet.");
      }
    }
  };

  // Street + city for the current position (looked up on the server).
  const coordKey = localCoords
    ? `${Number(localCoords.lat).toFixed(3)},${Number(localCoords.lng).toFixed(3)}`
    : "";
  useEffect(() => {
    if (!coordKey) return undefined;
    const [lat, lng] = coordKey.split(",");
    const ctrl = new AbortController();
    fetch(`/api/reverse-geocode?lat=${lat}&lng=${lng}&lang=${encodeURIComponent((language || "en").slice(0, 2))}`, {
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPlaceLabel(d?.label || ""))
      .catch(() => {});
    return () => ctrl.abort();
  }, [coordKey, language]);

  // Live-tracking countdown.
  useEffect(() => {
    if (!liveSession?.endsAt) return undefined;
    const id = window.setInterval(() => setNowTick(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, [liveSession?.endsAt]);
  const liveMinutesLeft = liveSession?.endsAt
    ? Math.max(0, Math.ceil((liveSession.endsAt - nowTick - 1000) / 60000))
    : 0;
  const liveEnded = Boolean(liveSession?.endsAt) && liveMinutesLeft === 0;
  const extendLive = async () => {
    const live = liveSessionRef.current;
    if (!live?.sessionId || extending) return;
    setExtending(true);
    try {
      const response = await fetch(`/api/live-share/${live.sessionId}/extend`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-host-token": live.hostToken },
        body: JSON.stringify({ hostToken: live.hostToken }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && typeof data.expiresAt === "number") {
        const next = { ...live, endsAt: data.expiresAt };
        liveSessionRef.current = next;
        setLiveSession(next);
        saveLive(next);
        setNowTick(Date.now());
      }
    } catch {
      // keep the current timer
    } finally {
      setExtending(false);
    }
  };
  const retryLiveShare = () => {
    if (liveEnded) {
      liveSessionRef.current = null;
      setLiveSession(null);
    }
    if (localCoords) {
      setLiveError(false);
      createOrUpdateLiveShare(Number(localCoords.lat), Number(localCoords.lng));
    }
  };

  const firstName = (name) => (name || "").trim().split(/\s+/)[0] || "Contact";

  // On the page (not the pop-up) the bar is light by day and dark at night.
  // Light by day and dark at night, on the page and in the pop-up;
  // on the page (not the pop-up) the panel is also bigger.
  const day = !inModal;
  const dk = (lightCls, darkOnly) => `${lightCls} ${darkOnly}`;

  return (
    <>
      <ModuleArtworkCard
        image={contactsPillarImg}
        imagePosition="object-center"
        scrimVariant="deep"
        lightInDay
        className={inModal ? "shadow-2xl rounded-b-none sm:rounded-2xl" : "my-4 border-red-400/30"}
      >
        {/* Main SOS Bar */}
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${day ? "px-6 py-6 sm:px-8 sm:py-7" : "px-5 py-4"}`}>
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`${day ? "w-11 h-11 sm:w-14 sm:h-14 rounded-2xl" : "w-11 h-11 rounded-xl"} text-white flex items-center justify-center shrink-0 shadow-lg border ${
                !authLoading && !user
                  ? "bg-brand-600/90 border-brand-300/40 shadow-brand-700/30"
                  : "bg-red-600 border-red-400/40 shadow-red-600/30"
              }`}
            >
              {!authLoading && !user ? (
                <ShieldCheck className={day ? "w-7 h-7" : "w-5 h-5"} />
              ) : (
                <ShieldAlert className={day ? "w-7 h-7" : "w-5 h-5"} />
              )}
            </div>
            <div>
              <h2 className={`${day ? "text-xl sm:text-2xl tracking-tight" : "text-base"} font-bold ${dk("text-navy-900", "dark:text-white")}`}>
                {t?.sosTitle || "Emergency SOS"}
              </h2>
              {!authLoading && !user ? (
                <>
                  <p className={`${day ? "text-sm mt-1" : "text-xs mt-0.5"} max-w-xl ${dk("text-slate-600", "dark:text-slate-200")}`}>
                    {t?.sosGuestFriendly ||
                      "You're not alone. In danger right now? Call the emergency number below. With a free account, one tap alerts the people you trust with your live location."}
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {[t?.sosChipAlert || "One-tap alert", t?.sosChipLive || "Live location", t?.sosChipFake || "Fake call"].map((label) => (
                      <li
                        key={label}
                        className="inline-flex items-center gap-1 rounded-full bg-white/80 dark:bg-white/10 ring-1 ring-violet-200 dark:ring-white/15 px-2.5 py-1 text-[11px] font-semibold text-violet-800 dark:text-violet-200"
                      >
                        <Check className="w-3 h-3" />
                        {label}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p className={`${day ? "text-sm mt-1" : "text-xs mt-0.5"} max-w-xl ${dk("text-slate-600", "dark:text-slate-200")}`}>
                    {day
                      ? t?.sosReadyMsg || "Your SOS is ready. It shares your location with the people you choose."
                      : t?.sosDesc ||
                        'Press SOS to immediately capture your GPS location and prepare an "I need help" alert to send or call a trusted contact.'}
                  </p>
                  {day && !active && user &&
                    (contacts.length > 0 ? (
                      <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="flex -space-x-1 rtl:space-x-reverse">
                          {contacts.slice(0, 4).map((c) => (
                            <span
                              key={c.id}
                              title={c.name}
                              className="w-8 h-8 rounded-full ring-2 ring-white dark:ring-slate-900 bg-pink-200 dark:bg-pink-500/30 text-pink-900 dark:text-pink-100 text-[10px] font-bold flex items-center justify-center"
                            >
                              {initials(c.name)}
                            </span>
                          ))}
                        </span>
                        <span>
                          {t?.sosReadyToAlert || "Ready to alert"}{" "}
                          <b className="font-semibold text-navy-900 dark:text-white">
                            {contacts.slice(0, 3).map((c) => firstName(c.name)).join(", ")}
                            {contacts.length > 3 ? ` +${contacts.length - 3}` : ""}
                          </b>
                        </span>
                      </div>
                    ) : (
                      <Link
                        to="/contacts"
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 ring-1 ring-amber-200 dark:ring-amber-400/30 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-100"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {t?.sosAddContactNudge || "Add a trusted contact so SOS can reach someone"}
                      </Link>
                    ))}
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user ? (
              <>
                {primaryPhone && primaryContact && (
                  <a
                    href={`tel:${primaryPhone}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/40 text-white text-xs font-bold whitespace-nowrap shadow-sm transition"
                    title={`Call ${primaryContact.name}`}
                  >
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                    {t?.sosCallLabel || "Call"} {firstName(primaryContact.name)}
                  </a>
                )}

                <button
                  type="button"
                  onClick={openFakeCall}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl backdrop-blur-md border text-xs font-semibold whitespace-nowrap transition ${dk("bg-white hover:bg-violet-50 border-violet-200 text-navy-900", "dark:bg-white/15 dark:hover:bg-white/25 dark:border-white/20 dark:text-white")}`}
                  title="Trigger a realistic simulated incoming phone call screen"
                >
                  <PhoneIncoming className={`w-3.5 h-3.5 shrink-0 ${dk("text-brand-600", "dark:text-brand-200")}`} />
                  {t?.sosFakeCallBtn || "Fake Call"}
                </button>

                {!active ? (
                  <button
                    type="button"
                    onClick={handleActivateSos}
                    className={`relative rounded-full bg-red-600 hover:bg-red-500 border border-red-400/40 text-white font-bold shadow-lg shadow-red-600/30 whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-red-400 ${day ? "px-8 py-4 text-base hover:scale-[1.03]" : "px-5 py-2.5 text-sm rounded-xl"}`}
                  >
                    {day && (
                      <span aria-hidden="true" className="absolute -inset-1 rounded-full border-2 border-red-400/70 motion-safe:animate-sos-ring pointer-events-none" />
                    )}
                    <span className="relative">{t?.sosBtnActivate || "SOS — I Need Help"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={inModal ? handleClosePopup : () => setConfirmEnd(true)}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition ${dk("bg-white hover:bg-rose-50 border-rose-200 text-navy-900", "dark:bg-white/15 dark:hover:bg-white/25 dark:border-white/25 dark:text-white")}`}
                  >
                    <X className="w-3.5 h-3.5 shrink-0" />
                    {inModal ? (
                      <span className="sr-only">{t?.contactsCancel || "Close"}</span>
                    ) : (
                      t?.sosBtnEnd || "End SOS"
                    )}
                  </button>
                )}
              </>
            ) : !authLoading ? (
              <div className="flex flex-col items-start lg:items-end gap-2">
                <button
                  type="button"
                  onClick={openFakeCall}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition ${dk("bg-white hover:bg-violet-50 border-violet-200 text-navy-900", "dark:bg-white/15 dark:hover:bg-white/25 dark:border-white/25 dark:text-white")} ${day ? "sm:px-5 sm:py-3 sm:text-sm" : ""}`}
                >
                  <PhoneIncoming className="w-4 h-4 text-brand-600 dark:text-brand-200" />
                  {t?.sosTryFakeCall || "Try Fake Call"}
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {t?.sosGuestUnlock || "Log in to unlock SOS alerts"}
                </Link>
              </div>
            ) : null}
          </div>
        </div>

        {/* Always-visible highlighted emergency call bar when drawer is closed or signed out */}
        {(!active || !user) && (
          <div className={`px-5 py-3 border-t backdrop-blur-md ${dk("border-rose-100 bg-white/60", "dark:border-white/15 dark:bg-navy-950/45")}`}>
            <ImmediateDangerCallout size={day ? "large" : "normal"} />
          </div>
        )}

        {/* Active SOS: 1 location, 2 message, 3 send to */}
        {user && active && (
          <div className="px-4 sm:px-5 pt-3 pb-5 border-t border-rose-100 dark:border-white/10 space-y-3.5 text-navy-900 dark:text-white bg-gradient-to-b from-rose-50/80 to-violet-50/80 dark:from-transparent dark:to-transparent">
            {checkInMissed && (
              <div role="alert" className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 ring-1 ring-amber-200 dark:ring-amber-400/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                <p className="flex-1 text-sm text-amber-900 dark:text-amber-100">
                  <b className="font-bold">{t?.checkMissedTitle || "You didn't check in"}.</b>{" "}
                  {t?.checkMissedSos || "Send your alert below, or tap I'm safe if you're OK."}
                </p>
                <button
                  type="button"
                  onClick={clearCheckIn}
                  className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t?.checkSafe || "I'm safe"}
                </button>
              </div>
            )}

            {/* On phones the emergency numbers come first */}
            <ImmediateDangerCallout className="sm:hidden" />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {t?.sosReadyAt || "SOS Ready at"} {activatedAt}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden lg:inline text-[11px] font-medium text-slate-500 dark:text-slate-300">
                  {t?.sosDispatchHint || "Tap Call, Share, WhatsApp, SMS, or Email below"}
                </span>
                {inModal && !confirmEnd && (
                  <button
                    type="button"
                    onClick={() => setConfirmEnd(true)}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-400/30 text-rose-700 dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-[11px] font-bold"
                  >
                    {t?.sosBtnEnd || "End SOS"}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.45fr)_minmax(0,1.15fr)] gap-4 text-xs">
              {/* 1 · Your location */}
              <div className="rounded-2xl bg-white dark:bg-slate-900/80 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] p-4 flex flex-col gap-2.5 transition-transform duration-300 hover:-translate-y-0.5">
                <SosStepTitle n={1} done={Boolean(localCoords)}>
                  {t?.sosYourLocation || "Your Location"}
                </SosStepTitle>
                {localCoords ? (
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-100 px-3 py-2.5">
                    <p className="font-bold text-[13px] leading-snug">
                      {placeLabel ? `${t?.sosNear || "Near"} ${placeLabel}` : t?.sosLocationFound || "Location found"}
                    </p>
                    <p className="mt-0.5 text-[11px] opacity-75 tabular-nums">
                      {Number(localCoords.lat).toFixed(5)}, {Number(localCoords.lng).toFixed(5)}
                    </p>
                    <p className="mt-1 text-[11px] opacity-80">
                      {t?.sosLocationAdded || "Added to your message automatically."}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {locStatus || t?.sosDetectingBrowser || "Detecting your browser location..."}
                  </p>
                )}

                {/* Live tracking status */}
                {localCoords && (
                  <div
                    className={`rounded-xl px-3 py-2 text-[11px] flex flex-wrap items-center gap-2 ${
                      liveSession?.url && !liveEnded
                        ? "bg-sky-50 dark:bg-sky-500/15 text-sky-900 dark:text-sky-100"
                        : liveError || liveEnded
                        ? "bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-100"
                        : "bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <span className="relative flex w-2.5 h-2.5 shrink-0">
                      {liveSession?.url && !liveEnded && (
                        <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 motion-safe:animate-ping" />
                      )}
                      <span
                        className={`relative inline-flex w-2.5 h-2.5 rounded-full ${
                          liveSession?.url && !liveEnded ? "bg-sky-500" : liveError || liveEnded ? "bg-amber-500" : "bg-slate-400"
                        }`}
                      />
                    </span>
                    {liveEnded ? (
                      <>
                        <span className="font-semibold">{t?.sosLiveEnded || "Live tracking ended"}</span>
                        <button type="button" onClick={retryLiveShare} className="ms-auto font-semibold underline">
                          {t?.sosLiveRestart || "Start a new link"}
                        </button>
                      </>
                    ) : liveSession?.url ? (
                      <>
                        <span className="font-semibold">
                          {t?.sosLiveOn || "Live tracking on"} · {liveMinutesLeft} {t?.sosMinLeft || "min left"}
                        </span>
                        <span className="ms-auto flex items-center gap-2">
                          <button
                            type="button"
                            onClick={extendLive}
                            disabled={extending || liveMinutesLeft >= 115}
                            title={t?.sosAddTimeHint || "Keep the same link running for 30 more minutes"}
                            className="rounded-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white px-2 py-0.5 font-bold"
                          >
                            {t?.sosAddTime || "+30 min"}
                          </button>
                          <a
                            href={liveSession.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                          >
                            {t?.sosViewLive || "View"}
                          </a>
                        </span>
                      </>
                    ) : liveError ? (
                      <>
                        <span className="font-semibold">{t?.sosLiveFailed || "Live tracking couldn't start"}</span>
                        <button type="button" onClick={retryLiveShare} className="ms-auto font-semibold underline">
                          {t?.sosRetry || "Retry"}
                        </button>
                      </>
                    ) : (
                      <span>{t?.sosCreatingLive || "Creating live link..."}</span>
                    )}
                  </div>
                )}
                <div className="mt-auto flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={startLocationTracking}
                    disabled={capturingLoc}
                    className={SOS_SMALL_BTN}
                  >
                    <RefreshCw className={`w-3 h-3 ${capturingLoc ? "animate-spin" : ""}`} />
                    {capturingLoc
                      ? t?.sosLocating || "Locating..."
                      : localCoords
                      ? t?.sosRefreshGps || "Refresh GPS"
                      : t?.sosRetryGps || "Retry GPS"}
                  </button>
                  {mapUrl && (
                    <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={SOS_SMALL_BTN}>
                      <MapPin className="w-3 h-3" />
                      {t?.sosOpenMapPin || "Open Map Pin"}
                    </a>
                  )}
                </div>
              </div>

              {/* 2 · Your message */}
              <div className="rounded-2xl bg-white dark:bg-slate-900/80 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] p-4 flex flex-col gap-2.5 transition-transform duration-300 hover:-translate-y-0.5">
                <SosStepTitle n={2}>{t?.sosMessageTitle || "SOS Message"}</SosStepTitle>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset.id);
                        setSosText(preset.text);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition ${
                        selectedPreset === preset.id
                          ? "bg-pink-600 text-white border-pink-600"
                          : "bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15 hover:border-pink-300"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={sosText || defaultSosPrompt}
                  onChange={(e) => {
                    setSelectedPreset("custom");
                    setSosText(e.target.value);
                  }}
                  aria-label="SOS message"
                  className="w-full flex-1 min-h-[84px] px-3 py-2 rounded-lg border border-violet-200 dark:border-white/15 bg-white dark:bg-navy-950/60 text-xs leading-relaxed text-navy-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-400 resize-y"
                />
                {(voiceListening || sosVoiceErrorText) && (
                  <div
                    className={`text-[11px] flex flex-wrap items-center gap-2 ${
                      sosVoiceErrorText ? "text-amber-700 dark:text-amber-300" : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    <span>
                      {sosVoiceErrorText ||
                        `${t?.voiceListening || "Listening..."}${voiceInterim ? ` ${voiceInterim}` : ""}`}
                    </span>
                    {voiceError === "iframeBlocked" && typeof window !== "undefined" && (
                      <a
                        href={window.location.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline"
                      >
                        {t?.openInNewTab || "Open in New Tab"}
                      </a>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={toggleVoiceListening}
                    aria-label={voiceListening ? t?.voiceStop || "Stop voice" : t?.voiceStart || "Voice input"}
                    className={`${SOS_SMALL_BTN} ${voiceListening ? "!text-rose-600 !border-rose-300 animate-pulse" : ""}`}
                  >
                    {voiceListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                    {voiceListening ? t?.voiceStop || "Stop voice" : t?.voiceStart || "Voice input"}
                  </button>
                  <button type="button" onClick={handleCopyMessage} className={SOS_SMALL_BTN}>
                    {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    {copied ? t?.copied || "Copied" : t?.copyAlert || "Copy Alert"}
                  </button>
                </div>
              </div>

              {/* 3 · Send to */}
              <div className="rounded-2xl bg-white dark:bg-slate-900/80 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] p-4 flex flex-col gap-2.5 transition-transform duration-300 hover:-translate-y-0.5">
                <SosStepTitle n={3}>{t?.sosSendTo || "Send to"}</SosStepTitle>
                {contacts.length > 0 ? (
                  <>
                    <ul className="space-y-1.5">
                      {contacts.map((c) => {
                        const picked = activeRecipients.some((r) => r.id === c.id);
                        const dial = extractDialablePhone(c.phoneNote);
                        return (
                          <li
                            key={c.id}
                            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 transition ${
                              picked
                                ? "border-pink-300 bg-pink-50 dark:border-pink-400/40 dark:bg-pink-500/15"
                                : "border-violet-100 bg-white dark:border-white/10 dark:bg-white/5"
                            }`}
                          >
                            <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={picked}
                                onChange={() => togglePick(c.id)}
                                className="w-4 h-4 rounded border-violet-300 accent-pink-600 focus:ring-pink-400"
                              />
                              <span className="w-6 h-6 rounded-full bg-pink-200 dark:bg-pink-500/30 text-pink-900 dark:text-pink-100 text-[10px] font-bold flex items-center justify-center shrink-0">
                                {initials(c.name)}
                              </span>
                              <span className="truncate font-semibold">{c.name}</span>
                              {c.id === primaryContact?.id && (
                                <span className="shrink-0 rounded-full bg-pink-100 dark:bg-pink-500/20 text-pink-800 dark:text-pink-200 text-[9px] font-bold px-1.5 py-0.5">
                                  {t?.contactsPrimaryBadge || "Primary"}
                                </span>
                              )}
                            </label>
                            {dial ? (
                              <a
                                href={`tel:${dial}`}
                                aria-label={`${t?.sosCallLabel || "Call"} ${c.name}`}
                                title={`${t?.sosCallLabel || "Call"} ${c.name}`}
                                className="w-7 h-7 rounded-lg border border-red-200 dark:border-red-400/40 bg-white dark:bg-white/5 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/15 flex items-center justify-center shrink-0 transition"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <Link
                                to="/contacts"
                                onClick={inModal ? onCloseModal : undefined}
                                title={t?.sosAddPhonePrompt || "Add phone numbers in Trusted Contacts for one-tap calling"}
                                className="text-[10px] text-slate-500 dark:text-slate-400 underline shrink-0"
                              >
                                + phone
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {contacts.length > 1 && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        <button
                          type="button"
                          onClick={toggleAll}
                          className="font-semibold text-pink-700 dark:text-pink-300 hover:underline"
                        >
                          {allPicked ? t?.sosClearAll || "Only primary" : t?.sosSelectAll || "Select all"}
                        </button>
                        {" · "}
                        {(t?.sosSelectedCount || "{n} selected").replace("{n}", activeRecipients.length)}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {t?.sosNoContactsSignedIn ||
                        "No trusted contacts saved yet. You can still send via WhatsApp, SMS, Share, or Copy."}
                    </p>
                    <Link
                      to="/contacts"
                      onClick={inModal ? onCloseModal : undefined}
                      className="inline-flex text-[11px] font-semibold text-pink-700 dark:text-pink-300 underline"
                    >
                      Add Trusted Contact
                    </Link>
                  </div>
                )}

                <div className="mt-auto grid grid-cols-2 gap-1.5">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${SOS_SEND_BTN} bg-emerald-700 hover:bg-emerald-600`}>
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t?.whatsapp || "WhatsApp"}
                  </a>
                  <a href={smsHref} className={`${SOS_SEND_BTN} bg-sky-700 hover:bg-sky-600`}>
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t?.sms || "SMS"}
                  </a>
                  {mailtoHref ? (
                    <a href={mailtoHref} className={`${SOS_SEND_BTN} bg-violet-600 hover:bg-violet-500`}>
                      <Mail className="w-3.5 h-3.5" />
                      {t?.emailLabel || "Email"}
                    </a>
                  ) : (
                    <span className={`${SOS_SEND_BTN} bg-violet-600/40 cursor-not-allowed`} title="No email saved for this contact">
                      <Mail className="w-3.5 h-3.5" />
                      {t?.emailLabel || "Email"}
                    </span>
                  )}
                  {canUseWebShare ? (
                    <button type="button" onClick={handleNativeShare} className={`${SOS_SEND_BTN} bg-slate-600 hover:bg-slate-500`}>
                      <Share2 className="w-3.5 h-3.5" />
                      {t?.shareNow || "Share Now"}
                    </button>
                  ) : (
                    <button type="button" onClick={handleCopyMessage} className={`${SOS_SEND_BTN} bg-slate-600 hover:bg-slate-500`}>
                      <Copy className="w-3.5 h-3.5" />
                      {copied ? t?.copied || "Copied" : t?.copyAlert || "Copy Alert"}
                    </button>
                  )}
                </div>
                {shareFeedback && (
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">{shareFeedback}</p>
                )}
              </div>
            </div>

            <ImmediateDangerCallout className="hidden sm:flex" size={day ? "large" : "normal"} />
          </div>
        )}
        {/* End SOS check: covers the screen so it cannot be missed */}
        {confirmEnd && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-navy-950/45 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setConfirmEnd(false);
            }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="sos-end-title"
              aria-describedby="sos-end-text"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setConfirmEnd(false);
                }
              }}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 text-navy-900 dark:text-white ring-1 ring-rose-200 dark:ring-rose-400/30 shadow-2xl p-6 text-center motion-safe:animate-badge-pop"
            >
              <div className="mx-auto w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h3 id="sos-end-title" className="mt-4 text-xl font-bold">
                {t?.sosEndConfirmTitle || "End SOS?"}
              </h3>
              <p id="sos-end-text" className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {t?.sosEndConfirmText || "Your contacts will stop seeing your live location."}
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmEnd(false)}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-md shadow-emerald-600/25 transition"
                >
                  {t?.sosKeepSharing || "Keep sharing"}
                </button>
                <button
                  type="button"
                  onClick={handleEndSos}
                  className="px-4 py-3 rounded-xl border-2 border-rose-300 dark:border-rose-400/50 text-rose-700 dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-sm font-bold transition"
                >
                  {t?.sosYesEnd || "Yes, end SOS"}
                </button>
              </div>
            </div>
          </div>
        )}
      </ModuleArtworkCard>

      {(
        <FakeCallModal
          open={fakeCallOpen}
          onClose={() => setFakeCallOpen(false)}
          defaultCallerName={primaryContact?.name || ""}
        />
      )}
    </>
  );
}
