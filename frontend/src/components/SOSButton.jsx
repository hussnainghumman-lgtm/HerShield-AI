import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { contactsService } from "../services/contactsService";

const SCENARIOS = [
  {
    id: "commute",
    label: "Late Commute",
    message:
      "Safety Check-In: I am currently on my commute and wanted to share my live status. Please check in with me shortly.",
  },
  {
    id: "unsafe",
    label: "Unsafe Space",
    message:
      "Safety Alert (Practice): I feel uncomfortable in my current surroundings and am moving toward a staffed public location.",
  },
  {
    id: "medical",
    label: "Medical Aid",
    message:
      "Wellness Check-In: I need assistance or support getting medical attention. Please reach out to me as soon as possible.",
  },
  {
    id: "silent",
    label: "Silent Check-In",
    message:
      "Discreet Check-In: Please call me with a casual excuse so I can step away from my current situation.",
  },
];

export default function SOSButton() {
  const { user } = useAuth();
  const [scenarioId, setScenarioId] = useState("commute");
  const [useCountdown, setUseCountdown] = useState(true);
  const [phase, setPhase] = useState("idle"); // idle | countdown | active
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [localCoords, setLocalCoords] = useState(null);
  const [locStatus, setLocStatus] = useState("");
  const [primaryContact, setPrimaryContact] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activatedAt, setActivatedAt] = useState("");

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];

  useEffect(() => {
    if (!user?.uid) {
      setPrimaryContact(null);
      return;
    }

    let mounted = true;
    contactsService
      .getAll(user.uid)
      .then((list) => {
        if (!mounted || !Array.isArray(list) || list.length === 0) return;
        const primary = list.find((c) => c.isPrimary) || list[0];
        setPrimaryContact(primary);
      })
      .catch(() => {
        // Ignore read error in demo widget
      });

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  useEffect(() => {
    if (phase !== "countdown") return;

    if (secondsLeft <= 0) {
      setActivatedAt(new Date().toLocaleTimeString());
      setPhase("active");
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, secondsLeft]);

  const handleStart = () => {
    setCopied(false);
    if (useCountdown) {
      setSecondsLeft(5);
      setPhase("countdown");
    } else {
      setActivatedAt(new Date().toLocaleTimeString());
      setPhase("active");
    }
  };

  const handleCancel = () => {
    setPhase("idle");
    setSecondsLeft(5);
  };

  const handleCaptureLocalPreview = () => {
    if (!navigator.geolocation) {
      setLocStatus("Geolocation unavailable in this browser.");
      return;
    }
    setLocStatus("Reading local coordinates...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocalCoords({
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
        });
        setLocStatus("Displayed locally only (not sent).");
      },
      () => {
        setLocStatus("Location permission denied or unavailable.");
      },
      { timeout: 6000 }
    );
  };

  const compiledMessage = localCoords
    ? `${activeScenario.message} [Local coordinates preview: ${localCoords.lat}, ${localCoords.lng}]`
    : activeScenario.message;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(compiledMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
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
              Practice an SOS countdown, scenario message, and local check-in flow. No real calls or alerts are sent.
            </p>
          </div>
        </div>

        {/* Compact Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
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

      {/* Countdown State */}
      {phase === "countdown" && (
        <div className="px-5 py-3.5 bg-red-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-8 h-8 rounded-lg bg-white/20 font-extrabold flex items-center justify-center">
              {secondsLeft}
            </span>
            <div>
              <p className="font-bold">
                Activating simulated &ldquo;{activeScenario.label}&rdquo; alert in {secondsLeft}s...
              </p>
              <p className="text-xs text-red-100">
                Grace window lets you cancel accidental triggers before activation.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActivatedAt(new Date().toLocaleTimeString());
                setPhase("active");
              }}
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
              Simulated Alert Prepared at {activatedAt} ({activeScenario.label})
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              No real emergency call, SMS, or external alert was sent
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Step 1: Contact Preview */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
              <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-700" />
                Recipient Preview (Local)
              </p>
              <p className="text-slate-600">
                {primaryContact
                  ? `${primaryContact.name} (${primaryContact.relationship})`
                  : "Sample Trusted Contact (Sign in to preview your primary contact)"}
              </p>
            </div>

            {/* Step 2: Optional Local Location Preview */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-700" />
                  Location Snippet
                </p>
                <button
                  type="button"
                  onClick={handleCaptureLocalPreview}
                  className="text-[11px] font-semibold text-brand-700 hover:underline"
                >
                  {localCoords ? "Refresh" : "Preview Local"}
                </button>
              </div>
              <p className="text-slate-600">
                {localCoords
                  ? `${localCoords.lat}, ${localCoords.lng} — ${locStatus}`
                  : locStatus || "Optional browser-only preview (not shared)."}
              </p>
            </div>

            {/* Step 3: Copyable Check-In Message */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900">
                  Check-In Message Draft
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
                      Copy Text
                    </>
                  )}
                </button>
              </div>
              <p className="text-slate-600 line-clamp-2">{compiledMessage}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
            <span>
              In a real emergency, call 112 (EU), 999 (UK), or 911 (US/CA) directly.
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
