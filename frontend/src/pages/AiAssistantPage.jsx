import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Shield,
  Lock,
  HeartPulse,
  Users,
  PhoneCall,
  ShieldAlert,
  ListChecks,
  X,
  Star,
  MessageSquare,
} from "lucide-react";
import { useRegion } from "../context/RegionContext";
import { useAssistantChat } from "../context/ChatContext";
import { getRegionNumbers, checklistProgress } from "../utils/chatUtils";
import { useSavedChecklists } from "../hooks/useSavedChecklists";
import ChecklistCard from "../components/checklists/ChecklistCard";
import { requestOpenSos } from "../components/GlobalSosLauncher";
import AssistantChatPanel from "../components/assistant/AssistantChatPanel";

// Full-page, immersive view of the assistant (always dark, like a focused "talk to AI" room).
// The conversation itself lives in ChatContext, so it is the same chat as the docked widget.
const TOUR_KEY = "hershield_ai_tour";

export default function AiAssistantPage() {
  const { t, currentRegion } = useRegion() || {};
  const { reset, starredChats, openStarredChat, removeStarred, conversationId, messages } =
    useAssistantChat();

  // First visit only: point at the topics once, then never again.
  const [showTour, setShowTour] = useState(() => {
    try {
      return localStorage.getItem(TOUR_KEY) !== "done";
    } catch {
      return false;
    }
  });
  const dismissTour = () => {
    setShowTour(false);
    try {
      localStorage.setItem(TOUR_KEY, "done");
    } catch {
      // ignore
    }
  };
  const tourVisible = showTour && messages.length === 0;
  // No topic is picked at first; its suggested questions show once one is chosen.
  const [topic, setTopic] = useState(null);
  const regionNumbers = useMemo(() => getRegionNumbers(currentRegion), [currentRegion]);
  const { checklists, update, remove } = useSavedChecklists();
  const [openChecklistId, setOpenChecklistId] = useState(null);
  const openChecklist = checklists.find((c) => c.id === openChecklistId) || null;

  useEffect(() => {
    if (!openChecklist) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpenChecklistId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openChecklist]);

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

            <div
              className={`relative transition ${
                tourVisible
                  ? "rounded-2xl p-2 -m-2 ring-2 ring-brand-400/70 shadow-[0_0_30px_rgba(139,92,246,0.35)] bg-brand-500/10"
                  : ""
              }`}
            >
              {tourVisible && (
                <div
                  role="note"
                  className="absolute start-full top-6 ms-4 z-20 w-60 rounded-2xl bg-brand-600 text-white p-3.5 shadow-xl shadow-brand-900/40 motion-safe:animate-msg-in"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -start-1.5 top-5 w-3 h-3 rotate-45 bg-brand-600"
                  />
                  <p className="text-sm font-bold">{t?.aiTourTitle || "New here?"}</p>
                  <p className="text-xs text-brand-100 mt-1 leading-relaxed">
                    {t?.aiTourText || "Pick a topic to see ideas you can ask about."}
                  </p>
                  <button
                    type="button"
                    onClick={dismissTour}
                    className="mt-2.5 px-3 py-1.5 rounded-lg bg-white text-brand-800 text-xs font-bold hover:bg-brand-50 transition"
                  >
                    {t?.aiTourGotIt || "Got it"}
                  </button>
                </div>
              )}
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t?.aiModes || "Topics"}
              </p>
              <div className="mt-2 flex flex-col gap-1">
                {topics.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTopic(topic === id ? null : id);
                      dismissTour();
                    }}
                    aria-pressed={topic === id}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-start transition ${
                      topic === id
                        ? "bg-brand-500/25 text-white font-semibold ring-1 ring-brand-400/50"
                        : `text-slate-300 hover:bg-white/5 hover:text-white ${
                            topic !== null ? "opacity-50 hover:opacity-100 focus-visible:opacity-100" : ""
                          }`
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-h-0 flex-1 flex flex-col gap-5 overflow-y-auto pe-1 -me-1">
             <div>
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Star className="w-3 h-3" />
                {t?.starredTitle || "Starred chats"}
              </p>
              {starredChats.length === 0 ? (
                <p className="mt-2 px-1 text-xs leading-relaxed text-slate-400">
                  {t?.starredEmpty || "Star a chat to keep it here."}
                </p>
              ) : (
                <div className="mt-2 flex flex-col gap-1">
                  {starredChats.map((chat) => (
                    <div
                      key={chat.id}
                      className={`group flex items-center rounded-xl transition ${
                        chat.id === conversationId ? "bg-white/10" : "hover:bg-white/5"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => openStarredChat(chat)}
                        className="flex-1 min-w-0 flex items-center gap-2.5 ps-3 py-2 text-sm text-start text-slate-300 group-hover:text-white"
                      >
                        <MessageSquare className="w-4 h-4 shrink-0 text-amber-300" />
                        <span dir="auto" className="truncate">
                          {chat.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStarred(chat.id)}
                        aria-label={`${t?.aiUnstar || "Remove star"}: ${chat.title}`}
                        title={t?.aiUnstar || "Remove star"}
                        className="p-2 me-1 rounded-lg text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
             </div>

             <div>
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ListChecks className="w-3 h-3" />
                {t?.checklistsTitle || "Saved checklists"}
              </p>
              {checklists.length === 0 ? (
                <p className="mt-2 px-1 text-xs leading-relaxed text-slate-400">
                  {t?.checklistsEmpty || "Checklists you save from the AI assistant appear here."}
                </p>
              ) : (
                <div className="mt-2 flex flex-col gap-1">
                  {checklists.map((checklist) => {
                    const { done, total } = checklistProgress(checklist);
                    return (
                      <button
                        key={checklist.id}
                        type="button"
                        onClick={() => setOpenChecklistId(checklist.id)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-start text-slate-300 hover:bg-white/5 hover:text-white transition"
                      >
                        <ListChecks className="w-4 h-4 shrink-0 text-brand-300" />
                        <span dir="auto" className="flex-1 min-w-0 truncate">
                          {checklist.title}
                        </span>
                        <span className="text-[11px] tabular-nums text-slate-400">
                          {done}/{total}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
             </div>
            </div>

            <div className="shrink-0 rounded-2xl border border-red-400/35 bg-red-600/15 p-3.5">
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
            <AssistantChatPanel
              variant="page"
              topic={topic}
              onTopicChange={setTopic}
              showSuggestions={topic !== null}
              onboarding={tourVisible}
              onDismissOnboarding={dismissTour}
            />
          </div>
        </div>

        {openChecklist && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-navy-950/75 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpenChecklistId(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={openChecklist.title}
              className="relative w-full max-w-lg max-h-full overflow-y-auto"
            >
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setOpenChecklistId(null)}
                  aria-label={t?.aiClose || "Close"}
                  className="p-2 rounded-full bg-white/10 text-slate-200 hover:text-white hover:bg-white/20 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ChecklistCard
                checklist={openChecklist}
                onChange={update}
                onDelete={() => {
                  remove(openChecklist.id);
                  setOpenChecklistId(null);
                }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
