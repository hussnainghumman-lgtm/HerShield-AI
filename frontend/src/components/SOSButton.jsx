import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  X,
  MapPin,
  Copy,
  Check,
  Users,
  RotateCcw,
  Share2,
  Mail,
  MessageSquare,
  ExternalLink,
  Timer,
  Radio,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";

const SCENARIOS = [
  {
    id: "commute",
    label: "Late Commute",
    message:
      "Safety Check-In: I am currently on my commute and sharing my location with you. Please check in with me shortly.",
  },
  {
    id: "unsafe",
    label: "Unsafe Space",
    message:
      "SOS Check-In (Practice): I feel unsafe in my current surroundings and am moving toward a staffed public location.",
  },
  {
    id: "medical",
    label: "Medical Aid",
    message:
      "Wellness Check-In: I need assistance getting medical support. Please reach out to me as soon as possible.",
  },
  {
    id: "silent",
    label: "Silent Check-In",
    message:
      "Discreet Check-In: Please call me with a casual excuse so I can step away from my current situation.",
  },
];

const CHECKIN_OPTIONS = [
  { id: "off", label: "Off", seconds: 0 },
  { id: "1m", label: "1m Demo", seconds: 60 },
  { id: "10m", label: "10m", seconds: 600 },
  { id: "20m", label: "20m", seconds: 1200 },
  { id: "30m", label: "30m", seconds: 1800 },
];

function formatTimerMMSS(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function extractDialablePhone(phoneNote) {
  if (typeof phoneNote !== "string") return "";
  const cleaned = phoneNote.replace(/[^\d+]/g, "");
  const digitsOnly = cleaned.replace(/\D/g, "");
  return digitsOnly.length >= 5 ? cleaned : "";
}

export default function SOSButton() {
  const { user } = useAuth();
  const { currentRegion } = useRegion() || {};
  const [scenarioId, setScenarioId] = useState("commute");
  const [useCountdown, setUseCountdown] = useState(true);
  const [includeLocation, setIncludeLocation] = useState(true);
  const [phase, setPhase] = useState("idle"); // idle | countdown | active
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [checkInPreset, setCheckInPreset] = useState("off");
  const [checkInSecondsLeft, setCheckInSecondsLeft] = useState(0);
  const [arrivedNote, setArrivedNote] = useState("");
  const [localCoords, setLocalCoords] = useState(null);
  const [locStatus, setLocStatus] = useState("");
  const [capturingLoc, setCapturingLoc] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [activatedAt, setActivatedAt] = useState("");

  // Ephemeral SSE live location sharing state
  const [liveSession, setLiveSession] = useState(null);
  const [startingLive, setStartingLive] = useState(false);
  const [liveError, setLiveError] = useState("");
  const watchIdRef = useRef(null);
  const liveSessionRef = useRef(null);

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];

  const selectedContact =
    contacts.find((c) => c.id === selectedContactId) || contacts[0] || null;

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
        // Ignore read error in widget
      });

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const stopLiveStream = useCallback(async () => {
    if (watchIdRef.current !== null && navigator.geolocation?.clearWatch) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    const current = liveSessionRef.current;
    setLiveSession(null);
    setLiveError("");
    if (current?.sessionId && current?.ownerToken) {
      try {
        await fetch(
          `/api/live-location/${encodeURIComponent(current.sessionId)}/stop`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-owner-token": current.ownerToken,
            },
            body: JSON.stringify({ ownerToken: current.ownerToken }),
          }
        );
      } catch {
        // Ignore network error during cleanup
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation?.clearWatch) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const captureBrowserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocStatus("Geolocation unavailable in this browser.");
      return;
    }
    setCapturingLoc(true);
    setLocStatus("Detecting your browser location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocalCoords({
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        });
        setLocStatus("Ready to share with your selected trusted contact.");
        setCapturingLoc(false);
      },
      () => {
        setLocStatus("Location permission denied or unavailable.");
        setCapturingLoc(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, []);

  const startLiveStream = async () => {
    if (startingLive) return;
    setStartingLive(true);
    setLiveError("");

    try {
      const response = await fetch("/api/live-location/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: `${activeScenario.label} Check-In`,
          ttlMinutes: 15,
          initialLat: localCoords?.lat,
          initialLng: localCoords?.lng,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.sessionId) {
        throw new Error(data?.error || "Could not start live sharing room.");
      }

      setLiveSession(data);
      setShareFeedback(
        "15-minute live location room active. Share the compiled link with your trusted contact."
      );

      if (navigator.geolocation?.watchPosition) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            setLocalCoords({
              lat: lat.toFixed(5),
              lng: lng.toFixed(5),
            });
            fetch(
              `/api/live-location/${encodeURIComponent(data.sessionId)}/update`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-owner-token": data.ownerToken,
                },
                body: JSON.stringify({
                  lat,
                  lng,
                  accuracy: pos.coords.accuracy,
                }),
              }
            ).catch(() => {
              // Ignore transient watch update errors
            });
          },
          () => {
            setLiveError("Continuous GPS updates paused by browser permissions.");
          },
          { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
        );
      }
    } catch (err) {
      setLiveError(err?.message || "Unable to start live location share.");
    } finally {
      setStartingLive(false);
    }
  };

  const activateAlert = useCallback(() => {
    setCheckInPreset("off");
    setCheckInSecondsLeft(0);
    setArrivedNote("");
    setActivatedAt(new Date().toLocaleTimeString());
    setShareFeedback("");
    setPhase("active");
    if (includeLocation) {
      captureBrowserLocation();
    }
  }, [includeLocation, captureBrowserLocation]);

  // 5-second SOS cancellation countdown
  useEffect(() => {
    if (phase !== "countdown") return;

    if (secondsLeft <= 0) {
      activateAlert();
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, secondsLeft, activateAlert]);

  // Safe Arrival Check-In countdown
  useEffect(() => {
    if (phase !== "idle" || checkInPreset === "off") return;

    if (checkInSecondsLeft <= 0) {
      activateAlert();
      return;
    }

    const timer = setTimeout(() => {
      setCheckInSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, checkInPreset, checkInSecondsLeft, activateAlert]);

  const handleSelectCheckIn = (option) => {
    setArrivedNote("");
    setCheckInPreset(option.id);
    setCheckInSecondsLeft(option.seconds);
  };

  const handleArrivedSafely = () => {
    setCheckInPreset("off");
    setCheckInSecondsLeft(0);
    stopLiveStream();
    setArrivedNote("Arrival confirmed. Your Safe Arrival timer has been cleared.");
  };

  const handleStart = () => {
    setCopied(false);
    setShareFeedback("");
    setArrivedNote("");
    if (useCountdown) {
      setSecondsLeft(5);
      setPhase("countdown");
    } else {
      activateAlert();
    }
  };

  const handleCancel = () => {
    setPhase("idle");
    setSecondsLeft(5);
    setShareFeedback("");
    stopLiveStream();
  };

  const mapUrl = localCoords
    ? `https://www.google.com/maps?q=${localCoords.lat},${localCoords.lng}`
    : "";

  const liveShareUrl =
    liveSession?.sharePath && typeof window !== "undefined"
      ? `${window.location.origin}${liveSession.sharePath}`
      : "";

  const recipientPrefix = selectedContact
    ? `Hi ${selectedContact.name}, `
    : "";

  const compiledMessage = [
    `${recipientPrefix}${activeScenario.message}`,
    localCoords
      ? `My current location: ${localCoords.lat}, ${localCoords.lng}\nMap link: ${mapUrl}`
      : "",
    liveShareUrl ? `Live tracking link (15m): ${liveShareUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const contactEmail =
    typeof selectedContact?.email === "string" &&
    selectedContact.email.includes("@")
      ? selectedContact.email.trim()
      : "";

  const contactPhone = extractDialablePhone(selectedContact?.phoneNote);

  const mailtoHref = contactEmail
    ? `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent(
        `HerShield AI Check-In (${activeScenario.label})`
      )}&body=${encodeURIComponent(compiledMessage)}`
    : "";

  const smsHref = contactPhone
    ? `sms:${contactPhone}?body=${encodeURIComponent(compiledMessage)}`
    : "";

  const canUseWebShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(compiledMessage);
      setCopied(true);
      setShareFeedback("SOS message and location copied to clipboard.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareFeedback("Clipboard is unavailable in this browser.");
    }
  };

  const handleNativeShare = async () => {
    if (!canUseWebShare) return;
    try {
      await navigator.share({
        title: `HerShield AI Check-In (${activeScenario.label})`,
        text: compiledMessage,
        ...(liveShareUrl ? { url: liveShareUrl } : mapUrl ? { url: mapUrl } : {}),
      });
      setShareFeedback(
        selectedContact
          ? `Share sheet opened for ${selectedContact.name}.`
          : "Share sheet opened."
      );
    } catch (err) {
      if (err?.name !== "AbortError") {
        setShareFeedback("Could not open device share sheet.");
      }
    }
  };

  return (
    <div className="my-4 rounded-2xl border border-red-200 bg-white shadow-sm overflow-hidden">
      {/* Compact Main Bar */}
      <div className="px-5 py-4 bg-gradient-to-r from-red-50 via-white to-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-navy-900">
                SOS Safety Simulator
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700">
                Demo Mode Only
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Prepare an SOS check-in or start an opt-in 15-minute live location room to share with a trusted contact. No automatic calls or alerts are dispatched.
            </p>
          </div>
        </div>

        {/* Compact Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scenarioId}
            onChange={(e) => setScenarioId(e.target.value)}
            disabled={phase !== "idle"}
            aria-label="Select SOS demo scenario"
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium text-navy-900 focus:outline-none focus:ring-2 focus:ring-red-400 disabled:opacity-60"
          >
            {SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>
                Scenario: {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIncludeLocation((prev) => !prev)}
            disabled={phase !== "idle"}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition disabled:opacity-60 ${
              includeLocation
                ? "bg-rose-50 text-rose-800 border-rose-300"
                : "bg-white text-navy-800 border-slate-300 hover:bg-slate-50"
            }`}
            title="Include your browser location link in the SOS alert"
          >
            <MapPin className="w-3.5 h-3.5" />
            {includeLocation ? "Location: On" : "Location: Off"}
          </button>

          <button
            type="button"
            onClick={() => setUseCountdown((prev) => !prev)}
            disabled={phase !== "idle"}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition disabled:opacity-60 ${
              useCountdown
                ? "bg-navy-900 text-white border-navy-900"
                : "bg-white text-navy-800 border-slate-300 hover:bg-slate-50"
            }`}
            title="Toggle 5-second safety cancellation countdown"
          >
            <Clock className="w-3.5 h-3.5" />
            {useCountdown ? "5s Countdown" : "Instant Demo"}
          </button>

          {phase === "idle" ? (
            <button
              type="button"
              onClick={handleStart}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              Test SOS
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition"
            >
              <X className="w-3.5 h-3.5" />
              {phase === "countdown" ? "Abort" : "Reset"}
            </button>
          )}
        </div>
      </div>

      {/* Safe Arrival Check-In Timer Bar */}
      {phase === "idle" && (
        <div className="px-5 py-2.5 border-t border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy-800">
              <Timer className="w-3.5 h-3.5 text-brand-700" />
              Safe Arrival Check-In:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1">
              {CHECKIN_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectCheckIn(option)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                    checkInPreset === option.id
                      ? "bg-brand-700 text-white border-brand-700"
                      : "bg-white text-navy-700 border-slate-200 hover:border-brand-400"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {checkInPreset !== "off" ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg tabular-nums">
                Check-in due in {formatTimerMMSS(checkInSecondsLeft)}
              </span>
              <button
                type="button"
                onClick={handleArrivedSafely}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                I Arrived Safely
              </button>
            </div>
          ) : arrivedNote ? (
            <span className="text-[11px] font-medium text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {arrivedNote}
            </span>
          ) : (
            <span className="text-[11px] text-slate-500">
              Prepares your SOS check-in automatically if the timer reaches 00:00.
            </span>
          )}
        </div>
      )}

      {/* Countdown State */}
      {phase === "countdown" && (
        <div className="px-5 py-3.5 bg-red-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-8 h-8 rounded-lg bg-white/20 font-extrabold flex items-center justify-center">
              {secondsLeft}
            </span>
            <div>
              <p className="font-bold">
                Activating &ldquo;{activeScenario.label}&rdquo; SOS check-in in {secondsLeft}s...
              </p>
              <p className="text-xs text-red-100">
                Grace window lets you cancel accidental triggers before preparing your alert.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={activateAlert}
              className="px-3.5 py-1.5 rounded-lg bg-white text-red-700 text-xs font-bold hover:bg-red-50 transition"
            >
              Trigger Now
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-3.5 py-1.5 rounded-lg bg-red-800 text-white text-xs font-semibold hover:bg-red-900 transition"
            >
              Cancel Demo
            </button>
          </div>
        </div>
      )}

      {/* Active Simulation Drawer */}
      {phase === "active" && (
        <div className="px-5 py-4 border-t border-red-100 bg-slate-50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              SOS Check-In Prepared at {activatedAt} ({activeScenario.label})
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Location stays in your browser unless you start Live Share or share manually
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Step 1: Choose Trusted Contact */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-700" />
                Trusted Contact
              </p>
              {contacts.length > 0 ? (
                <div className="space-y-1.5">
                  <select
                    value={selectedContact?.id || ""}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    aria-label="Select trusted contact to share with"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.relationship})
                        {c.isPrimary ? " ★ Primary" : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 truncate">
                    {contactEmail || contactPhone
                      ? [contactPhone, contactEmail].filter(Boolean).join(" • ")
                      : "No phone or email saved on this contact yet."}
                  </p>
                </div>
              ) : (
                <p className="text-slate-600">
                  {user
                    ? "No trusted contacts saved yet. Add one under Trusted Contacts or copy/share below."
                    : "Sign in to select your saved trusted contacts, or share directly below."}
                </p>
              )}
            </div>

            {/* Step 2: Live Browser Location + Opt-in Live Share */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-700" />
                  Location &amp; Live Share
                </p>
                <button
                  type="button"
                  onClick={captureBrowserLocation}
                  disabled={capturingLoc}
                  className="text-[11px] font-semibold text-brand-700 hover:underline disabled:opacity-50"
                >
                  {capturingLoc
                    ? "Locating..."
                    : localCoords
                    ? "Refresh GPS"
                    : "Include GPS"}
                </button>
              </div>
              {localCoords ? (
                <div className="space-y-1">
                  <p className="text-slate-700 font-medium tabular-nums">
                    {localCoords.lat}, {localCoords.lng}
                  </p>
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                  >
                    Preview Map Pin
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <p className="text-slate-600">
                  {locStatus || "Click Include GPS to attach a map link."}
                </p>
              )}

              <div className="pt-1 border-t border-slate-100">
                {!liveSession ? (
                  <button
                    type="button"
                    onClick={startLiveStream}
                    disabled={startingLive}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[11px] font-semibold transition"
                  >
                    <Radio className="w-3 h-3" />
                    {startingLive ? "Starting..." : "Live Share (15m)"}
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={liveSession.sharePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                    >
                      <Radio className="w-3 h-3" />
                      Live Stream Open
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={stopLiveStream}
                      className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 text-[10px] font-semibold"
                    >
                      Stop Live Share
                    </button>
                  </div>
                )}
                {liveError && (
                  <p className="text-[11px] text-amber-700 mt-1">{liveError}</p>
                )}
              </div>
            </div>

            {/* Step 3: Share Location & Message with Contact */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900">
                  Share With Contact
                </p>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <p className="text-slate-600 whitespace-pre-line line-clamp-3">
                {compiledMessage}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {canUseWebShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold transition"
                  >
                    <Share2 className="w-3 h-3" />
                    Share Location
                  </button>
                )}

                {smsHref && (
                  <a
                    href={smsHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-[11px] font-semibold transition"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Send SMS
                  </a>
                )}

                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-[11px] font-semibold transition"
                  >
                    <Mail className="w-3 h-3" />
                    Send Email
                  </a>
                )}
              </div>

              {shareFeedback && (
                <p className="text-[11px] font-medium text-emerald-700">
                  {shareFeedback}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
            <span>
              In a real emergency{currentRegion ? ` (${currentRegion.label})` : ""}, call{" "}
              {currentRegion ? currentRegion.summary : "112 (EU), 999 (UK), or 911 (US/CA)"} directly.
            </span>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1 font-semibold text-navy-800 hover:text-brand-700"
            >
              <RotateCcw className="w-3 h-3" />
              End Simulation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
