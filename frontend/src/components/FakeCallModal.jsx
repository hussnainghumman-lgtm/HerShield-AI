import React, { useEffect, useRef, useState } from "react";
import {
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
  Clock,
  Mic,
  User,
  X,
} from "lucide-react";

const CALLER_PRESETS = ["Mom", "Sister", "Sarah", "Home"];

export default function FakeCallModal({
  open,
  onClose,
  defaultCallerName = "",
}) {
  const initialName = defaultCallerName?.trim() || "Mom";
  const [callerName, setCallerName] = useState(initialName);
  const [phase, setPhase] = useState("ringing"); // "countdown" | "ringing" | "active"
  const [delaySeconds, setDelaySeconds] = useState(0);
  const [callSeconds, setCallSeconds] = useState(0);
  const [mutedRing, setMutedRing] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);

  const audioCtxRef = useRef(null);
  const ringIntervalRef = useRef(null);

  useEffect(() => {
    if (open) {
      setCallerName(defaultCallerName?.trim() || "Mom");
      setPhase("ringing");
      setDelaySeconds(0);
      setCallSeconds(0);
      setMutedRing(false);
      setSpeakerOn(false);
    }
  }, [open, defaultCallerName]);

  // Countdown timer if user arms a 5s delayed ring
  useEffect(() => {
    if (!open || phase !== "countdown") return undefined;
    if (delaySeconds <= 0) {
      setPhase("ringing");
      return undefined;
    }
    const timer = setTimeout(() => {
      setDelaySeconds((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [open, phase, delaySeconds]);

  // Active call duration timer
  useEffect(() => {
    if (!open || phase !== "active") return undefined;
    const timer = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, phase]);

  // Gentle Web Audio synthesized ringtone during ringing phase
  useEffect(() => {
    const stopAudio = () => {
      if (ringIntervalRef.current) {
        window.clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };

    if (!open || phase !== "ringing" || mutedRing) {
      stopAudio();
      return stopAudio;
    }

    const playRingBurst = () => {
      try {
        const AudioCtx =
          window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(440, now);
        osc2.frequency.setValueAtTime(480, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.05);
        gain.gain.setValueAtTime(0.06, now + 0.65);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.82);
        osc2.stop(now + 0.82);
      } catch {
        // Ignore audio restrictions in browsers without gesture or audio context
      }
    };

    playRingBurst();
    ringIntervalRef.current = window.setInterval(playRingBurst, 2200);

    return stopAudio;
  }, [open, phase, mutedRing]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
  const secs = String(callSeconds % 60).padStart(2, "0");

  const callerChoices = Array.from(
    new Set([defaultCallerName?.trim(), ...CALLER_PRESETS].filter(Boolean))
  ).slice(0, 4);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Simulated phone call screen"
      className="fixed inset-0 z-50 bg-gradient-to-b from-navy-950 via-slate-950 to-brand-950 text-white flex flex-col justify-between p-6 sm:p-10 print:hidden"
    >
      {/* Top Controls (caller switcher & 5s delay) */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {callerChoices.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCallerName(preset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                callerName === preset
                  ? "bg-white/20 text-white border border-white/30"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close fake call screen"
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Center Caller Display */}
      <div className="max-w-md w-full mx-auto text-center space-y-5 my-auto py-8">
        <div className="w-24 h-24 rounded-full bg-white/10 border border-white/20 mx-auto flex items-center justify-center shadow-lg">
          <User className="w-11 h-11 text-brand-200" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-200">
            {phase === "countdown"
              ? `Incoming call in ${delaySeconds}s`
              : phase === "ringing"
              ? "Incoming call..."
              : "Mobile · HD Voice"}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {callerName}
          </h2>
          {phase === "active" && (
            <p className="text-lg font-medium text-emerald-300 tabular-nums pt-1">
              {mins}:{secs}
            </p>
          )}
        </div>

        {phase === "active" && (
          <div className="rounded-2xl bg-white/[0.07] border border-white/15 px-4 py-3 text-xs text-slate-200 leading-relaxed max-w-xs mx-auto">
            “Hey, I just got your message—stay on the line with me, I am two minutes away.”
          </div>
        )}

        {phase === "ringing" && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMutedRing((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-slate-200 transition"
            >
              {mutedRing ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  Ringtone Muted
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  Mute Ringtone
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setDelaySeconds(5);
                setPhase("countdown");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-slate-200 transition"
            >
              <Clock className="w-3.5 h-3.5" />
              Delay 5s
            </button>
          </div>
        )}
      </div>

      {/* Bottom Call Controls */}
      <div className="max-w-sm w-full mx-auto pb-4">
        {phase === "countdown" ? (
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setPhase("ringing")}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
            >
              Ring Now
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
            >
              Cancel
            </button>
          </div>
        ) : phase === "ringing" ? (
          <div className="flex items-center justify-around">
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Decline call"
                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition"
              >
                <PhoneOff className="w-7 h-7" />
              </button>
              <span className="text-xs text-slate-300 font-medium">Decline</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCallSeconds(0);
                  setPhase("active");
                }}
                aria-label="Answer call"
                className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-lg transition"
              >
                <Phone className="w-7 h-7" />
              </button>
              <span className="text-xs text-slate-300 font-medium">Answer</span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 max-w-[220px] mx-auto">
              <button
                type="button"
                onClick={() => setMutedRing((m) => !m)}
                className={`py-3 rounded-2xl border text-xs font-medium flex flex-col items-center gap-1.5 transition ${
                  mutedRing
                    ? "bg-white text-navy-950 border-white"
                    : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                }`}
              >
                <Mic className="w-4 h-4" />
                Mute
              </button>
              <button
                type="button"
                onClick={() => setSpeakerOn((s) => !s)}
                className={`py-3 rounded-2xl border text-xs font-medium flex flex-col items-center gap-1.5 transition ${
                  speakerOn
                    ? "bg-white text-navy-950 border-white"
                    : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                }`}
              >
                <Volume2 className="w-4 h-4" />
                Speaker
              </button>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="End call"
                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition"
              >
                <PhoneOff className="w-7 h-7" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
