import React, { useMemo, useState } from "react";
import { Plus, Shield, Lock, HeartPulse, Users, PhoneCall, ShieldAlert } from "lucide-react";
import { useRegion } from "../context/RegionContext";
import { useAssistantChat } from "../context/ChatContext";
import { getRegionNumbers } from "../utils/chatUtils";
import { requestOpenSos } from "../components/GlobalSosLauncher";
import AssistantChatPanel from "../components/assistant/AssistantChatPanel";

// Full-page, immersive view of the assistant (always dark, like a focused "talk to AI" room).
// The conversation itself lives in ChatContext, so it is the same chat as the docked widget.
export default function AiAssistantPage() {
  const { t, currentRegion } = useRegion() || {};
  const { reset } = useAssistantChat();
  const [topic, setTopic] = useState("safety");
  const regionNumbers = useMemo(() => getRegionNumbers(currentRegion), [currentRegion]);

  const topics = [
    { id: "safety", label: t?.aiTopicSafety || "Personal Safety", icon: Shield },
    { id: "privacy", label: t?.aiTopicPrivacy || "Digital Privacy", icon: Lock },
    { id: "wellness", label: t?.aiTopicWellness || "Wellness Visit Prep", icon: HeartPulse },
    { id: "bystander", label: t?.aiTopicBystander || "Bystander & Reporting", icon: Users },
  ];

  return (
    <div className="dark">
      <section
        aria-label={t?.aiTitle || "HerShield AI Assistant"}
        className="relative overflow-hidden bg-navy-950 text-slate-100 h-[calc(100dvh-7.75rem)] sm:h-[calc(100dvh-6.75rem)] min-h-[560px]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(600px_420px_at_55%_20%,rgba(124,58,237,0.35),transparent_70%),radial-gradient(520px_420px_at_90%_95%,rgba(76,29,149,0.45),transparent_70%)]"
        />
        <div className="relative h-full max-w-7xl mx-auto flex">
          <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-5 px-5 py-6 border-e border-white/10">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-brand-300/35 bg-brand-500/15 hover:bg-brand-500/25 text-sm font-semibold text-brand-100 transition"
            >
              <Plus className="w-4 h-4" />
              {t?.aiNewChat || "New Chat"}
            </button>

            <div>
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t?.aiModes || "Topics"}
              </p>
              <div className="mt-2 flex flex-col gap-1">
                {topics.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTopic(id)}
                    aria-pressed={topic === id}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-start transition ${
                      topic === id
                        ? "bg-white/10 text-white font-semibold"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto rounded-2xl border border-red-400/35 bg-red-600/15 p-3.5">
              <p className="text-sm font-bold text-red-200">{t?.aiUrgentTitle || "Are you in danger right now?"}</p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {regionNumbers.slice(0, 2).map((number, i) => (
                  <a
                    key={number}
                    href={`tel:${number}`}
                    aria-label={`${t?.aiCall || "Call"} ${number}`}
                    className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold transition ${
                      i === 0
                        ? "bg-red-600 hover:bg-red-500 text-white"
                        : "border border-red-400/50 text-red-100 hover:bg-red-500/15"
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {number}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={requestOpenSos}
                  className="inline-flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold border border-red-400/50 text-red-100 hover:bg-red-500/15 transition"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  SOS
                </button>
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0 max-w-4xl mx-auto">
            <AssistantChatPanel variant="page" topic={topic} onTopicChange={setTopic} />
          </div>
        </div>
      </section>
    </div>
  );
}
