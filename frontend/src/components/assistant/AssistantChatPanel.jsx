import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Send,
  RotateCcw,
  Shield,
  Lock,
  HeartPulse,
  Users,
  AlertCircle,
  Copy,
  Check,
  Download,
  Mic,
  MicOff,
  Square,
  PhoneCall,
  ShieldAlert,
  CornerDownRight,
  X,
  Maximize2,
  ListChecks,
  Star,
} from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { useAssistantChat } from "../../context/ChatContext";
import { useVoiceDictation } from "../../hooks/useVoiceDictation";
import { appendTranscript } from "../../utils/voiceUtils";
import {
  getRegionNumbers,
  toChatHistory,
  wantsChecklist,
  extractChecklistItems,
  makeChecklistTitle,
} from "../../utils/chatUtils";
import { useSavedChecklists } from "../../hooks/useSavedChecklists";
import { aiPillarImg } from "../../assets/pillarImages";
import ChatMarkdown from "../ChatMarkdown";
import { requestOpenSos } from "../GlobalSosLauncher";

const MAX_INPUT_HEIGHT = 160;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-hidden="true">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 rounded-full bg-brand-500 dark:bg-brand-300 animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

const ORB_GRADIENT = "bg-[radial-gradient(circle_at_35%_30%,#EDE9FE,#8B5CF6_50%,#2E1065)]";

// The assistant is shown as a softly glowing orb instead of a robot icon.
function AssistantAvatar({ small = false, glow = false }) {
  return (
    <div
      className={`${small ? "w-7 h-7" : "w-10 h-10"} rounded-full shrink-0 ${ORB_GRADIENT} shadow-sm shadow-brand-700/40 ${
        glow ? "motion-safe:animate-orb-glow" : ""
      }`}
      aria-hidden="true"
    />
  );
}

// Full-page welcome: a large orb you tap to talk (voice input).
function OrbHero({ listening, onTalk, label }) {
  return (
    <button
      type="button"
      onClick={onTalk}
      aria-label={label}
      title={label}
      className="relative w-28 h-28 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full border-2 border-brand-300/50 motion-safe:animate-orb-ring"
      />
      <span
        aria-hidden="true"
        className={`w-20 h-20 rounded-full ${ORB_GRADIENT} shadow-[0_0_60px_rgba(139,92,246,0.7)] motion-safe:animate-orb-pulse ${
          listening ? "ring-4 ring-rose-400/70" : ""
        }`}
      />
    </button>
  );
}

// The team's glowing-shield artwork, with a gentle drift that follows the pointer.
function ArtworkBanner({ compact = false }) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch" || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--art-x", `${(-x * 16).toFixed(1)}px`);
    el.style.setProperty("--art-y", `${(-y * 10).toFixed(1)}px`);
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--art-x", "0px");
    el.style.setProperty("--art-y", "0px");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      className={`relative w-full overflow-hidden ${
        compact
          ? "h-36 rounded-b-[28px] bg-gradient-to-br from-navy-950 via-navy-900 to-brand-950 shadow-lg shadow-brand-900/20"
          : "h-40 sm:h-48 rounded-2xl bg-navy-950 border border-brand-300/20 shadow-lg shadow-brand-900/20"
      }`}
    >
      <div
        className="absolute -inset-4 transition-transform duration-500 ease-out"
        style={{ transform: "translate3d(var(--art-x, 0px), var(--art-y, 0px), 0)" }}
      >
        <img
          src={aiPillarImg}
          alt=""
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-[50%_40%] motion-safe:animate-breathe ${
            compact ? "[mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_80%)]" : ""
          }`}
        />
      </div>
      {!compact && (
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-navy-950/20" />
      )}
    </div>
  );
}

/**
 * The assistant conversation UI.
 * variant="page"   – full /assistant page (export + new chat in the header)
 * variant="widget" – floating chat (new chat, expand to full page, close)
 */
export default function AssistantChatPanel({
  variant = "page",
  onClose,
  onExpand,
  topic,
  onTopicChange,
  onboarding = false,
  onDismissOnboarding,
  // Full page: suggested questions only appear once a topic has been picked
  showSuggestions = true,
}) {
  const isWidget = variant === "widget";
  // The widget floats over pages that already have their own <h1>
  const TitleTag = isWidget ? "h2" : "h1";
  const WelcomeTag = isWidget ? "h3" : "h2";
  const { language, t, localizedContent, currentRegion } = useRegion() || {};
  const {
    messages,
    input,
    setInput,
    loading,
    pendingAssistantId,
    error,
    setError,
    send,
    stop,
    reset,
    setMessageCheck,
    isStarred,
    toggleStar,
  } = useAssistantChat();

  const topicPrompts = [
    {
      id: "safety",
      label: t?.aiTopicSafety || "Personal Safety",
      icon: Shield,
      prompts: localizedContent?.aiPrompts?.safety || [],
    },
    {
      id: "privacy",
      label: t?.aiTopicPrivacy || "Digital Privacy",
      icon: Lock,
      prompts: localizedContent?.aiPrompts?.privacy || [],
    },
    {
      id: "wellness",
      label: t?.aiTopicWellness || "Wellness Visit Prep",
      icon: HeartPulse,
      prompts: localizedContent?.aiPrompts?.wellness || [],
    },
    {
      id: "bystander",
      label: t?.aiTopicBystander || "Bystander & Reporting",
      icon: Users,
      prompts: localizedContent?.aiPrompts?.bystander || [],
    },
  ];

  // The full page can control the topic from its sidebar; the widget keeps its own.
  // No topic is picked at first: its questions appear once one is chosen.
  const [ownTopic, setOwnTopic] = useState(null);
  const selectedTopic = topic !== undefined ? topic : ownTopic;
  const setSelectedTopic = onTopicChange ?? setOwnTopic;
  const currentTopic =
    topicPrompts.find((topic) => topic.id === selectedTopic) || topicPrompts[0];

  const [copiedId, setCopiedId] = useState(null);
  const [savedMessageIds, setSavedMessageIds] = useState({});
  const { save: saveChecklist, isGuest } = useSavedChecklists();
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);

  const hasConversation = messages.length > 0;
  const suggestionsVisible = showSuggestions && selectedTopic != null;
  const regionNumbers = useMemo(() => getRegionNumbers(currentRegion), [currentRegion]);
  const callableNumbers = useMemo(() => {
    const list = regionNumbers.filter((n) => n.length >= 3);
    if (currentRegion?.id === "eu-de") list.push("116 016");
    if (currentRegion?.id === "in") list.push("181");
    return list;
  }, [regionNumbers, currentRegion]);

  const {
    listening,
    interimText,
    voiceError,
    clearVoiceError,
    stopListening,
    toggleListening,
  } = useVoiceDictation({
    language: language || "en",
    onTranscript: (spoken) => {
      setInput((prev) => appendTranscript(prev, spoken));
    },
  });

  const voiceErrorMessage =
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

  // Keep the newest message in view
  useEffect(() => {
    if (!hasConversation) return;
    const el = messagesContainerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [messages, loading, hasConversation]);

  // Grow the input with its content (up to a few lines)
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  }, [input]);

  // The widget opens ready to type (not on phones, where the keyboard would cover the welcome)
  useEffect(() => {
    if (isWidget && window.matchMedia?.("(min-width: 640px)").matches) {
      inputRef.current?.focus();
    }
  }, [isWidget]);

  const handleSend = (promptText) => {
    if (listening) stopListening();
    if (promptText !== undefined) {
      send(promptText);
    } else {
      send(input, { fromInput: true });
    }
  };

  const handleResetChat = () => {
    reset();
    inputRef.current?.focus();
  };

  const handleCopyReply = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportTranscript = () => {
    const lines = toChatHistory(messages).map(
      (m) =>
        `[${m.role === "user" ? "You" : t?.aiTitle || "HerShield AI Assistant"}]\n${m.text}\n`
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hershield-assistant-chat.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleInputKeyDown = (e) => {
    // Enter sends, Shift+Enter adds a line; never send while an IME is composing (Chinese, Hindi...)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  // The question each answer replied to (for checklist detection and saved-checklist titles)
  const questionFor = {};
  let lastQuestion = "";
  for (const m of messages) {
    if (m.role === "user") lastQuestion = m.text;
    else if (m.role === "assistant") questionFor[m.id] = lastQuestion;
  }

  const handleSaveChecklist = async (msg) => {
    // Keep whatever was already ticked in the chat
    const items = extractChecklistItems(msg.text).map((item, i) =>
      msg.checks && Object.prototype.hasOwnProperty.call(msg.checks, i)
        ? { ...item, done: Boolean(msg.checks[i]) }
        : item
    );
    if (items.length < 2) return;
    const now = Date.now();
    setSavedMessageIds((prev) => ({ ...prev, [msg.id]: "saving" }));
    const { synced } = await saveChecklist({
      id: `checklist-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: makeChecklistTitle(questionFor[msg.id]),
      items,
      createdAt: now,
      updatedAt: now,
    });
    setSavedMessageIds((prev) => ({ ...prev, [msg.id]: synced ? "synced" : "local" }));
  };
  const assistantBubbleShown = messages.some((m) => m.id === pendingAssistantId);
  const headerButtonClass = `inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 transition ${
    isWidget
      ? "text-white/80 hover:text-white hover:bg-white/10"
      : "text-slate-600 hover:text-navy-900 hover:bg-slate-900/5 dark:text-white/80 dark:hover:text-white dark:hover:bg-white/10"
  }`;

  const renderMessage = (msg) => {
    if (msg.role === "user") {
      return (
        <div key={msg.id} className="flex justify-end motion-safe:animate-msg-in">
          <div
            dir="auto"
            className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-ee-md bg-brand-600 text-white px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm"
          >
            {msg.text}
          </div>
        </div>
      );
    }

    if (msg.role === "alert") {
      return (
        <div
          key={msg.id}
          role="alert"
          className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 p-4 motion-safe:animate-msg-in"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-red-800 dark:text-red-200">
                {t?.aiUrgentTitle || "Are you in danger right now?"}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                {t?.aiUrgentText ||
                  "Call emergency services first. HerShield can't call for you."}
              </p>
            </div>
          </div>
          <div className={`mt-3 flex flex-wrap gap-2 ${isWidget ? "" : "ps-12"}`}>
            {regionNumbers.map((number, i) => (
              <a
                key={number}
                href={`tel:${number}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
                  i === 0
                    ? "bg-red-600 hover:bg-red-500 text-white shadow-sm"
                    : "bg-white dark:bg-transparent border border-red-300 dark:border-red-500/50 text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-500/10"
                }`}
              >
                <PhoneCall className="w-4 h-4" />
                {t?.aiCall || "Call"} {number}
              </a>
            ))}
            <button
              type="button"
              onClick={requestOpenSos}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-white dark:bg-transparent border border-red-300 dark:border-red-500/50 text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-500/10 transition"
            >
              <ShieldAlert className="w-4 h-4" />
              {t?.aiOpenSos || "Open SOS"}
            </button>
          </div>
        </div>
      );
    }

    const isPending = msg.id === pendingAssistantId;
    const showFollowUps =
      msg.id === lastAssistantId && !loading && msg.followUps?.length > 0;

    return (
      <div key={msg.id} className="space-y-2.5 motion-safe:animate-msg-in">
        <div className="flex items-start gap-2.5 group">
          <AssistantAvatar small />
          <div className={`min-w-0 ${isWidget ? "max-w-[90%]" : "max-w-[88%] sm:max-w-[80%]"}`}>
            <div className="rounded-2xl rounded-ss-md bg-white dark:bg-navy-800/80 border border-slate-200 dark:border-white/10 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200 shadow-sm">
              <ChatMarkdown
                text={msg.text}
                callableNumbers={callableNumbers}
                asChecklist={wantsChecklist(questionFor[msg.id])}
                checks={msg.checks}
                onCheck={(index, value) => setMessageCheck(msg.id, index, value)}
              />
            </div>
            {!isPending && (
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleCopyReply(msg.text, msg.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-brand-700 dark:hover:text-brand-300 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                >
                  {copiedId === msg.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      {t?.copied || "Copied"}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      {t?.aiCopy || "Copy"}
                    </>
                  )}
                </button>
                {extractChecklistItems(msg.text).length >= 2 &&
                  (savedMessageIds[msg.id] && savedMessageIds[msg.id] !== "saving" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3 h-3" />
                      {t?.aiSavedChecklist || "Saved"}
                      {(isGuest || savedMessageIds[msg.id] === "local") && (
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          · {t?.checklistLocalNote || "Saved on this device only. Log in to keep checklists on your dashboard."}
                        </span>
                      )}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSaveChecklist(msg)}
                      disabled={savedMessageIds[msg.id] === "saving"}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/10 hover:bg-brand-100 dark:hover:bg-brand-500/20 disabled:opacity-60 transition"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      {t?.aiSaveChecklist || "Save checklist"}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        {showFollowUps && (
          <div className="ps-10 sm:ps-[2.625rem]">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">
              {t?.aiAskNext || "Ask next"}
            </p>
            <div className="flex flex-wrap gap-2">
              {msg.followUps.map((question, i) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleSend(question)}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className="inline-flex items-center gap-1.5 text-start text-xs sm:text-[13px] px-3 py-1.5 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 text-brand-800 dark:text-brand-200 hover:bg-brand-100 dark:hover:bg-brand-500/20 hover:border-brand-300 hover:-translate-y-0.5 active:translate-y-0 transition motion-safe:animate-msg-in"
                >
                  <CornerDownRight className="w-3 h-3 shrink-0 rtl:-scale-x-100" />
                  <span dir="auto">{question}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <header
        className={`relative overflow-hidden flex items-center gap-3 px-4 sm:px-5 py-3 shrink-0 ${
          isWidget
            ? "text-white bg-gradient-to-br from-navy-950 via-navy-900 to-brand-950"
            : "text-navy-900 dark:text-white bg-transparent border-b border-slate-200/70 dark:border-white/10"
        }`}
      >
        {isWidget && hasConversation && (
        <img
          src={aiPillarImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-y-0 end-0 h-full w-1/2 object-cover object-[50%_40%] opacity-30 [mask-image:linear-gradient(to_left,black,transparent)] rtl:[mask-image:linear-gradient(to_right,black,transparent)] pointer-events-none"
        />
        )}
        <div className="relative">
          <AssistantAvatar glow />
          <span
            className={`absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ${isWidget ? "ring-navy-900" : "ring-white dark:ring-navy-900"}`}
            aria-hidden="true"
          />
        </div>
        <div className="relative min-w-0 flex-1">
          {/* The narrow panel shows just the brand name so its buttons fit */}
          <TitleTag className="text-base font-bold truncate">
            {isWidget ? "HerShield AI" : t?.aiTitle || "HerShield AI Assistant"}
          </TitleTag>
          {isWidget && (
            <p className="text-xs text-slate-300 truncate">{t?.aiLauncher || "Ask AI"}</p>
          )}
        </div>
        <div className="relative flex items-center gap-0.5 shrink-0">
          {isWidget && (
            <button
              type="button"
              onClick={requestOpenSos}
              aria-label={t?.aiOpenSos || "Open SOS"}
              title={t?.aiOpenSos || "Open SOS"}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 me-1 rounded-full bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              SOS
            </button>
          )}
          {hasConversation && (
            <button
              type="button"
              onClick={toggleStar}
              aria-pressed={isStarred}
              title={isStarred ? t?.aiUnstar || "Remove star" : t?.aiStar || "Star chat"}
              aria-label={isStarred ? t?.aiUnstar || "Remove star" : t?.aiStar || "Star chat"}
              className={headerButtonClass}
            >
              <Star
                className={`w-4 h-4 transition ${isStarred ? "fill-amber-300 text-amber-300" : ""}`}
              />
              {!isWidget && (
                <span className="hidden sm:inline">
                  {isStarred ? t?.aiUnstar || "Remove star" : t?.aiStar || "Star chat"}
                </span>
              )}
            </button>
          )}
          {hasConversation && !isWidget && (
            <button
              type="button"
              onClick={handleExportTranscript}
              title={t?.aiExport || "Export"}
              aria-label={t?.aiExport || "Export"}
              className={headerButtonClass}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">{t?.aiExport || "Export"}</span>
            </button>
          )}
          {hasConversation && (
            <button
              type="button"
              onClick={handleResetChat}
              title={t?.aiNewChat || "New Chat"}
              aria-label={t?.aiNewChat || "New Chat"}
              className={headerButtonClass}
            >
              <RotateCcw className="w-4 h-4" />
              {!isWidget && (
                <span className="hidden sm:inline">{t?.aiNewChat || "New Chat"}</span>
              )}
            </button>
          )}
          {isWidget && (
            <>
              <button
                type="button"
                onClick={onExpand}
                title={t?.aiExpand || "Open full page"}
                aria-label={t?.aiExpand || "Open full page"}
                className={`${headerButtonClass} hidden sm:inline-flex`}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title={t?.aiClose || "Close chat"}
                aria-label={t?.aiClose || "Close chat"}
                className={headerButtonClass}
              >
                <X className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Conversation */}
      <div
        ref={messagesContainerRef}
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
          isWidget
            ? "px-3 sm:px-4 py-4 bg-gradient-to-b from-brand-50/50 to-white dark:from-navy-950/40 dark:to-navy-900/20"
            : "px-3 sm:px-6 pt-5 pb-16 xl:pb-5"
        }`}
        aria-live="polite"
      >
        {!hasConversation ? (
          <div
            className={`min-h-full flex flex-col items-center text-center ${
              isWidget ? "justify-start" : "justify-center px-1 py-2"
            }`}
          >
            {isWidget ? (
              <div className="w-[calc(100%+1.5rem)] sm:w-[calc(100%+2rem)] -mx-3 sm:-mx-4 -mt-4">
                <ArtworkBanner compact />
              </div>
            ) : (
              <>
                <OrbHero
                  listening={listening}
                  onTalk={toggleListening}
                  label={t?.aiTapToTalk || "Tap the orb to talk, or type below"}
                />
                <p className="mt-2 text-xs text-brand-600 dark:text-brand-300" aria-live="polite">
                  {listening
                    ? t?.voiceListening || "Listening..."
                    : t?.aiTapToTalk || "Tap the orb to talk, or type below"}
                </p>
              </>
            )}
            <WelcomeTag
              className={`font-bold text-navy-950 dark:text-white ${
                isWidget ? "mt-3 text-lg" : "mt-5 text-xl sm:text-2xl"
              }`}
            >
              {t?.aiWelcomeTitle || "How can I help today?"}
            </WelcomeTag>
            <p
              className={`max-w-md leading-relaxed text-slate-500 dark:text-slate-400 ${
                isWidget ? "mt-1 px-2 text-xs" : "mt-2 text-sm"
              }`}
            >
              {t?.aiWelcomeText ||
                "Ask about staying safe, digital privacy, preparing for a doctor's visit, or helping someone else."}
            </p>

            {onboarding && !isWidget && (
              <p className="lg:hidden mt-5 text-xs font-semibold text-brand-700 dark:text-brand-200">
                {t?.aiTourTitle || "New here?"} {t?.aiTourText || "Pick a topic to see ideas you can ask about."}
              </p>
            )}
            <div
              role="tablist"
              className={`flex flex-wrap justify-center gap-2 ${isWidget ? "mt-4" : "mt-6 lg:hidden"} ${
                onboarding && !isWidget
                  ? "!mt-2 p-2 rounded-2xl ring-2 ring-brand-400/70 shadow-[0_0_30px_rgba(139,92,246,0.35)]"
                  : ""
              }`}
            >
              {topicPrompts.map(({ id, label, icon: Icon }) => {
                const active = selectedTopic === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedTopic(active ? null : id);
                      onDismissOnboarding?.();
                    }}
                    className={`inline-flex items-center gap-1.5 font-semibold rounded-full border transition ${
                      isWidget ? "text-[11px] px-2.5 py-1.5" : "text-xs sm:text-sm px-3 py-2"
                    } ${
                      active
                        ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-600/30"
                        : `bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-brand-300 hover:text-brand-700 dark:hover:text-brand-200 ${
                            selectedTopic != null ? "opacity-50 hover:opacity-100 focus-visible:opacity-100" : ""
                          }`
                    }`}
                  >
                    <Icon className={isWidget ? "w-3.5 h-3.5 shrink-0" : "w-4 h-4 shrink-0"} />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* On large screens the topic is picked in the sidebar; say which one these belong to */}
            {!isWidget && suggestionsVisible && (
              <p className="hidden lg:flex items-center gap-1.5 mt-6 text-xs font-semibold uppercase tracking-wide text-brand-300">
                {React.createElement(currentTopic.icon, { className: "w-3.5 h-3.5" })}
                {currentTopic.label}
              </p>
            )}
            {/* Suggestions are light "ideas", not the main thing on the screen */}
            {suggestionsVisible && (
            <div
              className={`mt-3 flex flex-wrap justify-center gap-2 ${isWidget ? "" : "max-w-2xl lg:mt-2"}`}
              role="tabpanel"
            >
              {currentTopic.prompts.map((question, i) => (
                <button
                  key={`${selectedTopic}-${question}`}
                  type="button"
                  onClick={() => handleSend(question)}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className={`text-start rounded-full border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 hover:text-brand-800 dark:hover:text-white hover:border-brand-300 dark:hover:border-brand-400/40 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition motion-safe:animate-msg-in ${
                    isWidget ? "text-xs px-3 py-1.5" : "text-[13px] px-3.5 py-2"
                  }`}
                >
                  {question}
                </button>
              ))}
            </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map(renderMessage)}
            {loading && !assistantBubbleShown && (
              <div className="flex items-start gap-2.5 motion-safe:animate-msg-in">
                <AssistantAvatar small />
                <div
                  className="rounded-2xl rounded-ss-md bg-white dark:bg-navy-800/80 border border-slate-200 dark:border-white/10 px-4 py-3 shadow-sm"
                  aria-label={t?.aiThinking || "Thinking..."}
                >
                  <TypingDots />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mx-3 sm:mx-5 mb-2 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label={t?.aiDismiss || "Dismiss"}
            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/50 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Voice status */}
      {(listening || voiceErrorMessage) && (
        <div
          className={`mx-3 sm:mx-5 mb-2 rounded-xl px-3.5 py-2 text-xs flex items-center justify-between gap-2 ${
            voiceErrorMessage
              ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700/40"
              : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-700/40"
          }`}
        >
          <span className="min-w-0">
            {voiceErrorMessage ||
              `${t?.voiceListening || "Listening..."}${interimText ? ` ${interimText}` : ""}`}
          </span>
          <div className="flex items-center gap-3 shrink-0">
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
            {voiceErrorMessage && (
              <button type="button" onClick={clearVoiceError} className="font-semibold underline">
                {t?.aiDismiss || "Dismiss"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="px-3 sm:px-5 pt-2 pb-3 border-t border-slate-200 dark:border-white/10 shrink-0"
      >
        <div className="flex items-end gap-1.5 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-navy-950/60 ps-2 pe-1.5 py-1.5 focus-within:ring-2 focus-within:ring-brand-400 focus-within:border-transparent transition">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t?.aiInputShort || "Message HerShield AI…"}
            aria-label={t?.aiInputPlaceholder || "Message HerShield AI"}
            className="flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 text-navy-950 dark:text-white placeholder:text-slate-400 focus:outline-none"
            style={{ maxHeight: MAX_INPUT_HEIGHT }}
          />
          <button
            type="button"
            onClick={toggleListening}
            disabled={loading}
            aria-label={listening ? t?.voiceStop || "Stop voice" : t?.voiceStart || "Voice input"}
            title={listening ? t?.voiceStop || "Stop voice" : t?.voiceStart || "Voice input"}
            className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 transition disabled:opacity-40 ${
              listening
                ? "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 animate-pulse"
                : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          {loading ? (
            <button
              type="button"
              onClick={stop}
              aria-label={t?.aiStop || "Stop"}
              title={t?.aiStop || "Stop"}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 bg-navy-900 dark:bg-white text-white dark:text-navy-950 hover:opacity-90 transition"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={t?.aiSend || "Send"}
              title={t?.aiSend || "Send"}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 bg-brand-600 hover:bg-brand-500 active:scale-95 text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10 dark:disabled:text-slate-500 transition"
            >
              <Send className="w-4 h-4 rtl:-scale-x-100" />
            </button>
          )}
        </div>
        <p className="mt-2 text-[11px] text-center text-slate-500 dark:text-slate-400">
          {t?.aiDisclaimerShort ||
            "General information only, not medical advice or emergency dispatch."}{" "}
          {regionNumbers.length > 0 && (
            <span className={isWidget ? "" : "lg:hidden"}>
              <span className="font-medium">{t?.aiInDanger || "In danger? Call"}</span>{" "}
              {regionNumbers.map((number, i) => (
                <React.Fragment key={number}>
                  {i > 0 && " / "}
                  <a
                    href={`tel:${number}`}
                    className="font-semibold text-red-600 dark:text-red-400 hover:underline"
                  >
                    {number}
                  </a>
                </React.Fragment>
              ))}
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
