import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  CheckCircle2,
  X,
  MapPin,
  Copy,
  Check,
  Users,
  Share2,
  Mail,
  MessageSquare,
  ExternalLink,
  Radio,
  Mic,
  MicOff,
  PhoneCall,
  PhoneIncoming,
  Lock,
  LogIn,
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
import ImmediateDangerCallout from "./ImmediateDangerCallout";
import FakeCallModal from "./FakeCallModal";

const DEFAULT_SOS_TEXT =
  "SOS! I need help right now. Please check my location and contact me immediately.";

export default function SOSButton({
  defaultActive = false,
  inModal = false,
  onCloseModal,
}) {
  const { user, loading: authLoading } = useAuth();
  const { language, t } = useRegion() || {};

  const [active, setActive] = useState(Boolean(defaultActive));
  const [sosText, setSosText] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("urgent");
  const [recipientMode, setRecipientMode] = useState("single"); // "single" | "all"
  const [localCoords, setLocalCoords] = useState(null);
  const [locStatus, setLocStatus] = useState("");
  const [capturingLoc, setCapturingLoc] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [activatedAt, setActivatedAt] = useState(() =>
    defaultActive ? new Date().toLocaleTimeString() : ""
  );

  const [liveSession, setLiveSession] = useState(null);
  const [creatingLiveShare, setCreatingLiveShare] = useState(false);
  const [fakeCallOpen, setFakeCallOpen] = useState(false);

  const watchIdRef = useRef(null);
  const liveSessionRef = useRef(null);
  const creatingLiveRef = useRef(false);
  const activeRef = useRef(Boolean(defaultActive));

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const primaryContact = contacts[0] || null;
  const selectedContact =
    contacts.find((c) => c.id === selectedContactId) || primaryContact || null;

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
      setSelectedContactId("");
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
        if (sorted.length > 0) {
          setSelectedContactId((prev) =>
            prev && sorted.some((c) => c.id === prev) ? prev : sorted[0].id
          );
        }
      })
      .catch(() => {
        const snapshot = contactsService.getCachedSnapshot(user.uid);
        if (mounted && snapshot.contacts.length > 0) {
          const sorted = [...snapshot.contacts].sort(
            (a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary))
          );
          setContacts(sorted);
          setSelectedContactId((prev) =>
            prev && sorted.some((c) => c.id === prev) ? prev : sorted[0].id
          );
        }
      });

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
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
  }, []);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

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
        };
        liveSessionRef.current = sessionObj;
        setLiveSession(sessionObj);
      }
    } catch {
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
          timeout: 10000,
          maximumAge: 60000,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0,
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
    if (defaultActive && user?.uid) {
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
    onCloseModal?.();
  };

  const isAllMode = recipientMode === "all" && contacts.length > 1;
  const activeRecipients = isAllMode
    ? contacts
    : selectedContact
    ? [selectedContact]
    : [];

  const mapUrl = localCoords
    ? `https://www.google.com/maps?q=${localCoords.lat},${localCoords.lng}`
    : "";

  const recipientPrefix = isAllMode
    ? `${contacts.map((c) => c.name).join(", ")} — `
    : selectedContact
    ? `Hi ${selectedContact.name}, `
    : "";

  const cleanBodyText = sosText.trim() || defaultSosPrompt;
  const compiledMessage = localCoords
    ? `${recipientPrefix}${cleanBodyText}\nMy location: ${localCoords.lat}, ${localCoords.lng}\nMap link: ${mapUrl}${
        liveSession?.url ? `\nLive tracking (30 min): ${liveSession.url}` : ""
      }`
    : `${recipientPrefix}${cleanBodyText}`;

  const primaryPhone = extractDialablePhone(primaryContact?.phoneNote);
  const selectedPhone = extractDialablePhone(selectedContact?.phoneNote);
  const callTarget = selectedPhone
    ? selectedContact
    : primaryPhone
    ? primaryContact
    : null;
  const callHref = callTarget
    ? `tel:${extractDialablePhone(callTarget.phoneNote)}`
    : "";

  const dialableContacts = contacts
    .map((c) => ({ ...c, dialPhone: extractDialablePhone(c.phoneNote) }))
    .filter((c) => Boolean(c.dialPhone));

  const recipientPhones = activeRecipients.map((c) => c.phoneNote);
  const recipientEmails = activeRecipients.map((c) => c.email);

  const contactEmail =
    typeof selectedContact?.email === "string" &&
    selectedContact.email.includes("@")
      ? selectedContact.email.trim()
      : "";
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
          ? `SOS alert for ${contacts.length} contacts copied to clipboard.`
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
          ? `Share sheet opened for ${contacts.length} contacts.`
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

  const firstName = (name) => (name || "").trim().split(/\s+/)[0] || "Contact";

  // On the page (not the pop-up) the bar is light by day and dark at night.
  const day = !inModal; // on the page: bigger and light by day
  const dk = (lightCls, darkOnly) => (day ? `${lightCls} ${darkOnly}` : darkOnly.replace(/dark:/g, ""));

  return (
    <>
      <ModuleArtworkCard
        image={contactsPillarImg}
        imagePosition="object-center"
        scrimVariant="deep"
        lightInDay={!inModal}
        className={inModal ? "border-brand-300/30 shadow-2xl" : "my-4 border-red-400/30"}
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
                <Lock className={day ? "w-7 h-7" : "w-5 h-5"} />
              ) : (
                <ShieldAlert className={day ? "w-7 h-7" : "w-5 h-5"} />
              )}
            </div>
            <div>
              <h2 className={`${day ? "text-xl sm:text-2xl tracking-tight" : "text-base"} font-bold ${dk("text-navy-900", "dark:text-white")}`}>
                {t?.sosTitle || "Emergency SOS"}
              </h2>
              <p className={`${day ? "text-sm mt-1" : "text-xs mt-0.5"} max-w-xl ${dk("text-slate-600", "dark:text-slate-200")}`}>
                {!authLoading && !user
                  ? t?.sosGuestLockedDesc ||
                    "Sign in or create a free account to unlock SOS alerts, one-tap trusted contact calling, Fake Call, and 30-minute live location sharing."
                  : t?.sosDesc ||
                    'Press SOS to immediately capture your GPS location and prepare an "I need help" alert to send or call a trusted contact.'}
              </p>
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
                  onClick={() => setFakeCallOpen(true)}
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
                    onClick={handleEndSos}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition ${dk("bg-white hover:bg-rose-50 border-rose-200 text-navy-900", "dark:bg-white/15 dark:hover:bg-white/25 dark:border-white/25 dark:text-white")}`}
                  >
                    <X className="w-3.5 h-3.5 shrink-0" />
                    {inModal ? t?.contactsCancel || "Close" : t?.sosBtnEnd || "End SOS"}
                  </button>
                )}
              </>
            ) : !authLoading ? (
              <>
                <Link
                  to="/login"
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl backdrop-blur-md border text-xs font-semibold whitespace-nowrap transition ${dk("bg-white hover:bg-violet-50 border-violet-200 text-navy-900", "dark:bg-white/15 dark:hover:bg-white/25 dark:border-white/25 dark:text-white")} ${day ? "sm:px-5 sm:py-3 sm:text-sm" : ""}`}
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  {t?.login || "Log In"}
                </Link>
                <Link
                  to="/register"
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 border border-brand-400/40 text-white text-xs font-bold whitespace-nowrap shadow-md transition ${day ? "sm:px-5 sm:py-3 sm:text-sm" : ""}`}
                >
                  {t?.createFreeAccount || "Create Free Account"}
                </Link>
              </>
            ) : null}
          </div>
        </div>

        {/* Always-visible highlighted emergency call bar when drawer is closed or signed out */}
        {(!active || !user) && (
          <div className={`px-5 py-3 border-t backdrop-blur-md ${dk("border-rose-100 bg-white/60", "dark:border-white/15 dark:bg-navy-950/45")}`}>
            <ImmediateDangerCallout size={day ? "large" : "normal"} />
          </div>
        )}

        {/* Active SOS Drawer */}
        {user && active && (
          <div className={`px-5 py-4 border-t border-white/15 backdrop-blur-md space-y-3 text-white ${day ? "bg-navy-950 dark:bg-navy-950/55" : "bg-navy-950/55"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>
                  {t?.sosReadyAt || "SOS Ready at"} {activatedAt}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-300">
                {t?.sosDispatchHint ||
                  "Tap Call, Share, WhatsApp, SMS, or Email below"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Step 1: Trusted Contact & Calling */}
              <div className="bg-white/[0.08] backdrop-blur-md rounded-xl border border-white/15 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-brand-200 shrink-0" />
                    {t?.sosTrustedContact || "Trusted Contact"}
                  </p>

                  {contacts.length > 1 && (
                    <div className="inline-flex items-center rounded-lg bg-navy-950/70 p-0.5 border border-white/15">
                      <button
                        type="button"
                        onClick={() => setRecipientMode("single")}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition ${
                          !isAllMode
                            ? "bg-brand-600 text-white"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {t?.sosSingleMode || "Single"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecipientMode("all")}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold tabular-nums transition ${
                          isAllMode
                            ? "bg-brand-600 text-white"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {t?.sosAllMode || "All"} ({contacts.length})
                      </button>
                    </div>
                  )}
                </div>

                {contacts.length > 0 ? (
                  isAllMode ? (
                    <div className="space-y-2">
                      <p className="text-[11px] text-slate-200">
                        Alerting all{" "}
                        <strong className="text-white tabular-nums">
                          {contacts.length}
                        </strong>{" "}
                        saved contacts via SMS, Email, or Copy/Share.
                      </p>

                      {dialableContacts.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {dialableContacts.slice(0, 3).map((c) => (
                            <a
                              key={c.id}
                              href={`tel:${c.dialPhone}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-[11px] font-semibold whitespace-nowrap transition"
                            >
                              <PhoneCall className="w-3 h-3 shrink-0" />
                              {t?.sosCallLabel || "Call"} {firstName(c.name)}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <Link
                          to="/contacts"
                          onClick={inModal ? onCloseModal : undefined}
                          className="inline-block text-[11px] font-semibold text-brand-200 hover:text-white underline"
                        >
                          {t?.sosAddPhonePrompt ||
                            "Add phone numbers in Trusted Contacts for one-tap calling"}
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        value={selectedContact?.id || ""}
                        onChange={(e) => setSelectedContactId(e.target.value)}
                        aria-label="Select trusted contact to alert"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-white/20 bg-navy-950/80 text-xs text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
                      >
                        {contacts.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.relationship})
                            {c.isPrimary ? ` ★ ${t?.contactsPrimaryBadge || "Primary"}` : ""}
                          </option>
                        ))}
                      </select>

                      {contactPhone ? (
                        <a
                          href={`tel:${contactPhone}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
                        >
                          <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                          {t?.sosCallLabel || "Call"} {selectedContact.name} ({contactPhone})
                        </a>
                      ) : (
                        <p className="text-[11px] text-amber-200 leading-snug">
                          No phone saved for {selectedContact?.name}.{" "}
                          <Link
                            to="/contacts"
                            onClick={inModal ? onCloseModal : undefined}
                            className="underline font-semibold text-white hover:text-brand-200"
                          >
                            Add phone number
                          </Link>
                        </p>
                      )}

                      {(contactEmail || contactPhone) && (
                        <p className="text-[11px] text-slate-300 truncate">
                          {[contactPhone, contactEmail].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    <p className="text-slate-200 leading-relaxed">
                      {user
                        ? t?.sosNoContactsSignedIn ||
                          "No trusted contacts saved yet. You can still send via WhatsApp, SMS, Share, or Copy."
                        : t?.sosNoContactsGuest ||
                          "Sign in to call or pre-fill your trusted contacts, or send directly via Share, WhatsApp, or SMS."}
                    </p>
                    <Link
                      to={user ? "/contacts" : "/login"}
                      onClick={inModal ? onCloseModal : undefined}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-200 hover:text-white underline"
                    >
                      {user ? "Add Trusted Contact" : "Log in to access saved contacts"}
                    </Link>
                  </div>
                )}
              </div>

              {/* Step 2: Live Location */}
              <div className="bg-white/[0.08] backdrop-blur-md rounded-xl border border-white/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                    {t?.sosYourLocation || "Your Location"}
                  </p>
                  <button
                    type="button"
                    onClick={startLocationTracking}
                    disabled={capturingLoc}
                    className="text-[11px] font-semibold text-brand-200 hover:text-white hover:underline disabled:opacity-50"
                  >
                    {capturingLoc
                      ? t?.sosLocating || "Locating..."
                      : localCoords
                      ? t?.sosRefreshGps || "Refresh GPS"
                      : t?.sosRetryGps || "Retry GPS"}
                  </button>
                </div>
                {localCoords ? (
                  <div className="space-y-1.5">
                    <p className="text-white font-semibold tabular-nums">
                      {localCoords.lat}, {localCoords.lng}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-200 hover:text-white hover:underline"
                      >
                        {t?.sosOpenMapPin || "Open Map Pin"}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {creatingLiveShare ? (
                        <span className="text-[11px] text-slate-300">
                          {t?.sosCreatingLive || "Creating live link..."}
                        </span>
                      ) : liveSession?.url ? (
                        <a
                          href={liveSession.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 hover:underline"
                        >
                          <Radio className="w-3 h-3" />
                          {t?.sosLiveTrackActive || "Live Track Active"}
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-200 leading-relaxed">
                    {locStatus || t?.sosDetectingBrowser || "Detecting your browser location..."}
                  </p>
                )}
              </div>

              {/* Step 3: SOS Message Presets & Send Options */}
              <div className="bg-white/[0.08] backdrop-blur-md rounded-xl border border-white/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white">
                    {t?.sosMessageTitle || "SOS Message"}
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={toggleVoiceListening}
                      aria-label={
                        voiceListening
                          ? t?.voiceStop || "Stop voice"
                          : t?.voiceStart || "Voice input"
                      }
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold transition ${
                        voiceListening
                          ? "text-rose-300 animate-pulse"
                          : "text-brand-200 hover:text-white hover:underline"
                      }`}
                    >
                      {voiceListening ? (
                        <>
                          <MicOff className="w-3 h-3" />
                          {t?.voiceStop || "Stop voice"}
                        </>
                      ) : (
                        <>
                          <Mic className="w-3 h-3" />
                          {t?.voiceStart || "Voice input"}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-200 hover:text-white hover:underline"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-300" />
                          {t?.copied || "Copied"}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          {t?.copyAlert || "Copy Alert"}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Preset Quick Messages */}
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset.id);
                        setSosText(preset.text);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap transition ${
                        selectedPreset === preset.id
                          ? "bg-brand-600 text-white border-brand-300/40"
                          : "bg-white/10 text-slate-200 border-white/15 hover:bg-white/20"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={sosText || defaultSosPrompt}
                  onChange={(e) => {
                    setSelectedPreset("custom");
                    setSosText(e.target.value);
                  }}
                  aria-label="SOS message"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-white/20 bg-navy-950/80 text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                />

                {(voiceListening || sosVoiceErrorText) && (
                  <div
                    className={`text-[11px] flex flex-wrap items-center gap-2 ${
                      sosVoiceErrorText ? "text-amber-300" : "text-rose-300"
                    }`}
                  >
                    <span>
                      {sosVoiceErrorText ||
                        `${t?.voiceListening || "Listening..."}${
                          voiceInterim ? ` ${voiceInterim}` : ""
                        }`}
                    </span>
                    {voiceError === "iframeBlocked" && typeof window !== "undefined" && (
                      <a
                        href={window.location.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline text-brand-200 hover:text-white"
                      >
                        {t?.openInNewTab || "Open in New Tab"}
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {callHref && (
                    <a
                      href={callHref}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold whitespace-nowrap transition"
                    >
                      <PhoneCall className="w-3 h-3 shrink-0" />
                      {t?.sosCallLabel || "Call"} {firstName(callTarget?.name)}
                    </a>
                  )}

                  {canUseWebShare && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold whitespace-nowrap transition"
                    >
                      <Share2 className="w-3 h-3 shrink-0" />
                      {t?.shareNow || "Share Now"}
                    </button>
                  )}

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap transition"
                  >
                    <MessageSquare className="w-3 h-3 shrink-0" />
                    {t?.whatsapp || "WhatsApp"}
                  </a>

                  <a
                    href={smsHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-semibold whitespace-nowrap transition"
                  >
                    <MessageSquare className="w-3 h-3 shrink-0" />
                    {isAllMode ? `${t?.sms || "SMS"} (${t?.sosAllMode || "All"})` : t?.sms || "SMS"}
                  </a>

                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-[11px] font-semibold whitespace-nowrap transition"
                    >
                      <Mail className="w-3 h-3 shrink-0" />
                      {t?.emailLabel || "Email"}
                    </a>
                  )}
                </div>

                {shareFeedback && (
                  <p className="text-[11px] font-medium text-emerald-300">
                    {shareFeedback}
                  </p>
                )}
              </div>
            </div>

            <ImmediateDangerCallout
              className="mt-1"
              rightAction={
                <button
                  type="button"
                  onClick={handleEndSos}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition"
                >
                  {inModal ? t?.contactsCancel || "Close" : t?.sosBtnEnd || "End SOS"}
                </button>
              }
            />
          </div>
        )}
      </ModuleArtworkCard>

      {user && (
        <FakeCallModal
          open={fakeCallOpen}
          onClose={() => setFakeCallOpen(false)}
          defaultCallerName={primaryContact?.name || ""}
        />
      )}
    </>
  );
}
