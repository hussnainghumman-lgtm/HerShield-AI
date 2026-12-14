import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Bot,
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
  Sparkles,
  CornerDownRight,
  X,
} from "lucide-react";
import { sendSafetyPromptStream } from "../services/aiService";
import { useRegion } from "../context/RegionContext";
import { useVoiceDictation } from "../hooks/useVoiceDictation";
import { appendTranscript } from "../utils/voiceUtils";
import {
  splitReplyAndFollowUps,
  detectUrgentMessage,
  getRegionNumbers,
  toChatHistory,
} from "../utils/chatUtils";
import ChatMarkdown from "../components/ChatMarkdown";
import { requestOpenSos } from "../components/GlobalSosLauncher";

const MAX_INPUT_HEIGHT = 160;

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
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

function AssistantAvatar({ small = false }) {
  return (
    <div
      className={`${
        small ? "w-8 h-8" : "w-10 h-10"
      } rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm shadow-brand-700/30`}
      aria-hidden="true"
    >
      <Bot className={small ? "w-4 h-4" : "w-5 h-5"} />
    </div>
  );
}

export default function AiAssistantPage() {
  const { language, t, localizedContent, currentRegion } = useRegion() || {};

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

  const [selectedTopic, setSelectedTopic] = useState("safety");
  const currentTopic =
    topicPrompts.find((topic) => topic.id === selectedTopic) || topicPrompts[0];

  // Message shapes: { id, role: "user" | "assistant", text, followUps? } and { id, role: "alert" }
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingAssistantId, setPendingAssistantId] = useState(null);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const hasConversation = messages.length > 0;
  const regionNumbers = useMemo(() => getRegionNumbers(currentRegion), [currentRegion]);
  const callableNumbers = useMemo(() => {
    const list = regionNumbers.filter((n) => n.length >= 3);
    if (currentRegion?.id === "eu-de") list.push("116 016");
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
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, hasConversation]);

  // Grow the input with its content (up to a few lines)
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleStop = () => {
    abortControllerRef.current?.abort();
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setError("");
    setMessages([]);
    setInput("");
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

  const handleSend = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;
    if (listening) stopListening();

    const history = toChatHistory(messages);
    const userMsgId = makeId("user");
    const assistantMsgId = makeId("assistant");
    const urgent = detectUrgentMessage(text);

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", text },
      ...(urgent ? [{ id: makeId("alert"), role: "alert" }] : []),
    ]);
    if (!promptText) setInput("");
    setError("");
    setLoading(true);
    setPendingAssistantId(assistantMsgId);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let bubbleCreated = false;

    const upsertAssistant = (body, followUps = []) => {
      if (!bubbleCreated) {
        if (!body) return;
        bubbleCreated = true;
        setMessages((prev) => [
          ...prev,
          { id: assistantMsgId, role: "assistant", text: body, followUps },
        ]);
        return;
      }
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId ? { ...msg, text: body, followUps } : msg
        )
      );
    };

    try {
      const reply = await sendSafetyPromptStream(
        text,
        history,
        "general",
        (partialText) => {
          const { body } = splitReplyAndFollowUps(partialText, { final: false });
          upsertAssistant(body);
        },
        controller.signal,
        language || "en",
        currentRegion?.id || ""
      );
      const { body, followUps } = splitReplyAndFollowUps(reply);
      upsertAssistant(body, followUps);
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err?.message || "Could not get a response from the AI assistant.");
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setPendingAssistantId(null);
      setLoading(false);
    }
  };

  const handleInputKeyDown = (e) => {
    // Enter sends, Shift+Enter adds a line; never send while an IME is composing (Chinese, Hindi...)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;
  const assistantBubbleShown = messages.some((m) => m.id === pendingAssistantId);

  const renderMessage = (msg) => {
    if (msg.role === "user") {
      return (
        <div key={msg.id} className="flex justify-end">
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
          className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 p-4"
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
          <div className="mt-3 flex flex-wrap gap-2 ps-12">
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
      <div key={msg.id} className="space-y-2.5">
        <div className="flex items-start gap-2.5 group">
          <AssistantAvatar small />
          <div className="min-w-0 max-w-[88%] sm:max-w-[80%]">
            <div className="rounded-2xl rounded-ss-md bg-white dark:bg-navy-800/80 border border-slate-200 dark:border-white/10 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200 shadow-sm">
              <ChatMarkdown text={msg.text} callableNumbers={callableNumbers} />
            </div>
            {!isPending && (
              <div className="mt-1 flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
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
              {msg.followUps.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleSend(question)}
                  className="inline-flex items-center gap-1.5 text-start text-xs sm:text-[13px] px-3 py-1.5 rounded-full border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 text-brand-800 dark:text-brand-200 hover:bg-brand-100 dark:hover:bg-brand-500/20 hover:border-brand-300 transition"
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
    <div className="max-w-4xl mx-auto px-2 sm:px-6 py-3 sm:py-6">
      <section
        aria-label={t?.aiTitle || "HerShield AI Assistant"}
        className="flex flex-col h-[calc(100dvh-9rem)] sm:h-[calc(100dvh-10rem)] min-h-[480px] max-h-[900px] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-navy-900/95 shadow-xl shadow-brand-900/5 overflow-hidden"
      >
        {/* Header */}
        <header className="flex items-center gap-3 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-white/10">
          <div className="relative">
            <AssistantAvatar />
            <span
              className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-navy-900"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold text-navy-950 dark:text-white truncate">
              {t?.aiTitle || "HerShield AI Assistant"}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t?.aiHeaderSubtitle || "Safety, privacy & wellness guide"}
            </p>
          </div>
          {hasConversation && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleExportTranscript}
                title={t?.aiExport || "Export"}
                aria-label={t?.aiExport || "Export"}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">{t?.aiExport || "Export"}</span>
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                title={t?.aiNewChat || "New Chat"}
                aria-label={t?.aiNewChat || "New Chat"}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">{t?.aiNewChat || "New Chat"}</span>
              </button>
            </div>
          )}
        </header>

        {/* Conversation */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto px-3 sm:px-6 pt-5 pb-16 xl:pb-5 bg-gradient-to-b from-slate-50/80 to-white dark:from-navy-950/40 dark:to-navy-900/20"
          aria-live="polite"
        >
          {!hasConversation ? (
            <div className="min-h-full flex flex-col items-center justify-center text-center px-1 py-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-lg shadow-brand-700/25">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="mt-4 text-xl sm:text-2xl font-bold text-navy-950 dark:text-white">
                {t?.aiWelcomeTitle || "How can I help today?"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-md">
                {t?.aiWelcomeText ||
                  "Ask about staying safe, digital privacy, preparing for a doctor's visit, or helping someone else."}
              </p>

              <div role="tablist" className="mt-6 flex flex-wrap justify-center gap-2">
                {topicPrompts.map(({ id, label, icon: Icon }) => {
                  const active = selectedTopic === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTopic(id)}
                      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3 py-2 rounded-full border transition ${
                        active
                          ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                          : "bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-brand-300 hover:text-brand-700 dark:hover:text-brand-200"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 w-full max-w-xl grid gap-2" role="tabpanel">
                {currentTopic.prompts.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleSend(question)}
                    className="group flex items-center justify-between gap-3 text-start text-sm px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-brand-300 dark:hover:border-brand-500/40 hover:bg-brand-50/60 dark:hover:bg-brand-500/10 transition"
                  >
                    <span>{question}</span>
                    <Send className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-brand-600 rtl:-scale-x-100" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map(renderMessage)}
              {loading && !assistantBubbleShown && (
                <div className="flex items-start gap-2.5">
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
          className="px-3 sm:px-5 pt-2 pb-3 border-t border-slate-200 dark:border-white/10"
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
                onClick={handleStop}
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
                className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 bg-brand-600 hover:bg-brand-500 text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10 dark:disabled:text-slate-500 transition"
              >
                <Send className="w-4 h-4 rtl:-scale-x-100" />
              </button>
            )}
          </div>
          <p className="mt-2 text-[11px] text-center text-slate-500 dark:text-slate-400">
            {t?.aiDisclaimerShort ||
              "General information only, not medical advice or emergency dispatch."}{" "}
            {regionNumbers.length > 0 && (
              <>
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
              </>
            )}
          </p>
        </form>
      </section>
    </div>
  );
}
