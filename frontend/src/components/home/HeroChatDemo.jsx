import React, { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { DANGER_NUMBER } from "../../data/supportLines";

/** A short pretend chat that types itself, so the hero shows what the assistant does. */
export default function HeroChatDemo({ className = "" }) {
  const { t, regionId } = useRegion() || {};
  const number = regionId in DANGER_NUMBER ? DANGER_NUMBER[regionId] : "112";
  const question = t?.demoQuestion || "I think someone is following me. What should I do?";
  const answer = (
    t?.demoAnswer ||
    "Head to a busy, well-lit place like a shop or café. Call someone you trust or tap SOS to share your location. If you're in danger, call {number}."
  ).replace("{number}", number || "112");
  const words = answer.split(" ");
  const still =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [step, setStep] = useState(still ? 2 : 0); // 0 nothing, 1 question, 2 answer
  const [count, setCount] = useState(still ? words.length : 0);

  useEffect(() => {
    if (still) return undefined;
    const a = window.setTimeout(() => setStep(1), 600);
    const b = window.setTimeout(() => setStep(2), 1700);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [still]);

  useEffect(() => {
    if (step < 2 || count >= words.length) return undefined;
    const id = window.setTimeout(() => setCount((c) => c + 1), 70);
    return () => window.clearTimeout(id);
  }, [step, count, words.length]);

  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_20px_40px_-20px_rgba(76,29,149,0.45)] p-3 space-y-2 text-[13px] ${className}`}
    >
      <p className="flex items-center gap-1.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
        <Bot className="w-3.5 h-3.5" /> {t?.cardAiTitle || "AI Assistant"}
      </p>
      <p
        className={`ms-6 rounded-xl rounded-ee-sm bg-violet-600 text-white px-3 py-2 transition duration-500 ${
          step >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        {question}
      </p>
      {step >= 2 && (
        <p className="me-6 rounded-xl rounded-es-sm bg-violet-50 dark:bg-white/10 text-navy-900 dark:text-slate-100 px-3 py-2 min-h-[3rem]">
          {count === 0 ? (
            <span className="inline-flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 motion-safe:animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 motion-safe:animate-bounce [animation-delay:120ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 motion-safe:animate-bounce [animation-delay:240ms]" />
            </span>
          ) : (
            words.slice(0, count).join(" ")
          )}
        </p>
      )}
    </div>
  );
}
