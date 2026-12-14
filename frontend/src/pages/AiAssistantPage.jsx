import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Info,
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
} from "lucide-react";
import { sendSafetyPromptStream } from "../services/aiService";
import { useRegion } from "../context/RegionContext";
import { useVoiceDictation } from "../hooks/useVoiceDictation";
import { appendTranscript } from "../utils/voiceUtils";
import { aiPillarImg } from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";

export default function AiAssistantPage() {
  const { language, t, localizedContent } = useRegion() || {};
  const greetingText =
    t?.aiGreeting ||
    "Hello! I'm your HerShield AI Assistant. How can I help with safety, privacy, wellness prep, or support today?";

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

  const [messages, setMessages] = useState([
    {
      id: "greeting-initial",
      role: "assistant",
      text: greetingText,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesContainerRef = useRef(null);
  const abortControllerRef = useRef(null);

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

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id?.startsWith("greeting-")) {
        return [{ ...prev[0], text: greetingText }];
      }
      return prev;
    });
  }, [greetingText]);

  useEffect(() => {
    if (messages.length <= 1 && !loading) return;
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleResetChat = () => {
    if (loading) return;
    setError("");
    setMessages([
      {
        id: `greeting-general-${Date.now()}`,
        role: "assistant",
        text: greetingText,
      },
    ]);
  };

  const handleCopyReply = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportTranscript = () => {
    const lines = messages.map(
      (m) => `[${m.role === "user" ? "You" : t?.aiTitle || "HerShield AI Assistant"}]\n${m.text}\n`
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

    const historyBeforeTurn = messages;
    const userMsgId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const assistantMsgId = `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setMessages((prev) => [...prev, { id: userMsgId, role: "user", text }]);
    if (!promptText) setInput("");
    setError("");
    setLoading(true);
    setStreaming(false);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let streamStarted = false;

    try {
      const reply = await sendSafetyPromptStream(
        text,
        historyBeforeTurn,
        "general",
        (partialText) => {
          const isFirstChunk = !streamStarted;
          streamStarted = true;
          if (isFirstChunk) setStreaming(true);
          setMessages((prev) => {
            if (isFirstChunk) {
              return [
                ...prev,
                { id: assistantMsgId, role: "assistant", text: partialText },
              ];
            }
            return prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, text: partialText } : msg
            );
          });
        },
        controller.signal,
        language || "en"
      );

      if (!streamStarted) {
        setMessages((prev) => [
          ...prev,
          { id: assistantMsgId, role: "assistant", text: reply },
        ]);
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(
          err?.message || "Could not get a response from the AI assistant."
        );
      }
    } finally {
      abortControllerRef.current = null;
      setStreaming(false);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200/20 dark:border-slate-800 shadow-sm">
        <img
          src={aiPillarImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
        />
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-brand-600/90 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t?.aiTitle || "HerShield AI Assistant"}</h1>
            <p className="text-xs text-slate-200 mt-0.5">
              {t?.aiSubtitle ||
                "One unified conversation for personal safety planning, digital privacy, wellness visit prep, and bystander support"}
            </p>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportTranscript}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-white/15 backdrop-blur-md border border-white/15 hover:bg-white/25 text-white transition"
            title={t?.aiExport || "Export"}
          >
            <Download className="w-3.5 h-3.5" />
            {t?.aiExport || "Export"}
          </button>
          <button
            type="button"
            onClick={handleResetChat}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-white/15 backdrop-blur-md border border-white/15 hover:bg-white/25 disabled:opacity-50 text-white transition"
            title={t?.aiNewChat || "New Chat"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t?.aiNewChat || "New Chat"}
          </button>
        </div>
      </div>

      <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-xl px-4 py-3 text-xs text-navy-800 dark:text-slate-200 flex items-center gap-2">
        <Info className="w-4 h-4 text-brand-700 dark:text-brand-300 shrink-0" />
        <span>
          {t?.aiBanner ||
            "Provides general safety, privacy, and wellness preparation information only—not medical diagnosis or emergency dispatch (call 112, 999, or 911 in danger)."}
        </span>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl p-3.5 text-xs text-red-700 dark:text-red-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold underline hover:text-red-900 dark:hover:text-red-100 shrink-0"
          >
            {t?.aiDismiss || "Dismiss"}
          </button>
        </div>
      )}

      {/* Unified Chat Container */}
      <ModuleArtworkCard
        image={aiPillarImg}
        scrimVariant="deep"
        className="h-[540px]"
      >
        <div className="flex flex-col h-full">
          <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === "user"
                      ? "bg-brand-600 text-white rounded-br-sm shadow-sm"
                      : "bg-white/[0.11] backdrop-blur-md border border-white/15 text-slate-100 rounded-bl-sm"
                  }`}
                >
                  <div>{msg.text}</div>
                  {msg.role === "assistant" && (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopyReply(msg.text, idx)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-brand-200 transition"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-300" />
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
            ))}
            {loading && !streaming && (
              <div className="flex justify-start">
                <div className="bg-white/[0.11] backdrop-blur-md border border-white/15 text-slate-200 rounded-2xl px-4 py-2.5 text-sm">
                  {t?.aiThinking || "Thinking..."}
                </div>
              </div>
            )}
          </div>

          {/* Suggested Prompts Bar (switching topics keeps your active chat intact) */}
          <div className="px-4 py-3 border-t border-white/15 bg-navy-950/60 backdrop-blur-md space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-brand-200 me-1">
                {t?.aiStarterTopics || "Starter Topics:"}
              </span>
              {topicPrompts.map(({ id, label, icon: Icon }) => {
                const active = selectedTopic === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedTopic(id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition ${
                      active
                        ? "bg-brand-600 text-white border-brand-400 shadow-sm"
                        : "bg-white/[0.08] text-slate-100 border-white/15 hover:bg-white/15 hover:border-brand-300/50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {currentTopic.prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSend(q)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.08] border border-white/15 text-slate-100 hover:border-brand-300/60 hover:bg-white/15 disabled:opacity-50 transition text-start"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Status / Error Feedback */}
          {(listening || voiceErrorMessage) && (
            <div
              className={`px-4 py-2 border-t text-xs flex items-center justify-between gap-2 ${
                voiceErrorMessage
                  ? "border-amber-400/30 bg-amber-950/70 text-amber-200"
                  : "border-rose-400/30 bg-rose-950/70 text-rose-200"
              }`}
            >
              <span className="min-w-0">
                {voiceErrorMessage ||
                  `${t?.voiceListening || "Listening..."}${
                    interimText ? ` ${interimText}` : ""
                  }`}
              </span>
              <div className="flex items-center gap-3 shrink-0">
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
                {voiceErrorMessage && (
                  <button
                    type="button"
                    onClick={clearVoiceError}
                    className="font-semibold underline"
                  >
                    {t?.aiDismiss || "Dismiss"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-white/15 bg-navy-950/70 backdrop-blur-md flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                t?.aiInputPlaceholder ||
                "Ask about safety planning, digital privacy, wellness prep, or reporting..."
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-white/20 bg-navy-900/80 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            <button
              type="button"
              onClick={toggleListening}
              disabled={loading}
              aria-label={
                listening
                  ? t?.voiceStop || "Stop voice"
                  : t?.voiceStart || "Voice input"
              }
              title={
                listening
                  ? t?.voiceStop || "Stop voice"
                  : t?.voiceStart || "Voice input"
              }
              className={`px-3 py-2.5 rounded-xl border font-semibold inline-flex items-center justify-center transition disabled:opacity-50 ${
                listening
                  ? "border-rose-400/60 bg-rose-500/25 text-rose-200 animate-pulse"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {listening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t?.aiSend || "Send"}</span>
            </button>
          </form>
        </div>
      </ModuleArtworkCard>
    </div>
  );
}
