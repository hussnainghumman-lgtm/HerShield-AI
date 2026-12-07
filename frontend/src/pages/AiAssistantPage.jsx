import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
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
} from "lucide-react";
import { sendSafetyPromptStream } from "../services/aiService";

const ASSISTANT_ROLES = [
  {
    id: "safety",
    label: "Personal Safety Planner",
    icon: Shield,
    greeting:
      "Hello! I am your Personal Safety Planner powered by Gemini. Ask me about planning safer commutes, situational awareness, or travel checklists.",
    prompts: [
      "How do I create a commute safety plan?",
      "What should I check when staying at a hotel alone?",
      "How can I prepare before traveling alone to a new city?",
    ],
  },
  {
    id: "privacy",
    label: "Digital Privacy Advisor",
    icon: Lock,
    greeting:
      "Hello! I am your Digital Privacy Advisor powered by Gemini. Ask me about securing social accounts, auditing phone location permissions, or digital anti-stalking hygiene.",
    prompts: [
      "How can I secure my social media privacy?",
      "Which phone location settings should I audit?",
      "How do I check for unknown Bluetooth trackers?",
    ],
  },
  {
    id: "wellness",
    label: "Wellness Visit Prep",
    icon: HeartPulse,
    greeting:
      "Hello! I am your Wellness Visit Prep Guide powered by Gemini. I can help you organize symptom notes and prepare questions for healthcare checkups.",
    prompts: [
      "What should I ask at an annual wellness checkup?",
      "How should I track cycle symptoms before a doctor visit?",
      "What grounding techniques help manage acute stress?",
    ],
  },
  {
    id: "bystander",
    label: "Bystander & Reporting",
    icon: Users,
    greeting:
      "Hello! I am your Bystander & Reporting Guide powered by Gemini. Ask me about safe non-escalatory bystander actions or preserving factual documentation.",
    prompts: [
      "What are the 5 Ds of active bystander support?",
      "How should I document online harassment safely?",
      "How can I support a friend who feels unsafe?",
    ],
  },
];

export default function AiAssistantPage() {
  const [selectedRole, setSelectedRole] = useState("safety");
  const currentRole =
    ASSISTANT_ROLES.find((r) => r.id === selectedRole) || ASSISTANT_ROLES[0];

  const [messages, setMessages] = useState([
    {
      id: "greeting-initial",
      role: "assistant",
      text: currentRole.greeting,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleRoleChange = (roleId) => {
    if (roleId === selectedRole || loading) return;
    const nextRole =
      ASSISTANT_ROLES.find((r) => r.id === roleId) || ASSISTANT_ROLES[0];
    setSelectedRole(roleId);
    setError("");
    setMessages([
      {
        id: `greeting-${roleId}-${Date.now()}`,
        role: "assistant",
        text: nextRole.greeting,
      },
    ]);
  };

  const handleResetChat = () => {
    if (loading) return;
    setError("");
    setMessages([
      {
        id: `greeting-${selectedRole}-${Date.now()}`,
        role: "assistant",
        text: currentRole.greeting,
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
      (m) => `[${m.role === "user" ? "You" : currentRole.label}]\n${m.text}\n`
    );
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hershield-${selectedRole}-chat.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSend = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    const historyBeforeTurn = messages;
    const userMsgId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const assistantMsgId = `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setMessages((prev) => [...prev, { id: userMsgId, role: "user", text }]);
    if (!promptText) setInput("");
    setError("");
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let streamStarted = false;

    try {
      const reply = await sendSafetyPromptStream(
        text,
        historyBeforeTurn,
        selectedRole,
        (partialText) => {
          const isFirstChunk = !streamStarted;
          streamStarted = true;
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
        controller.signal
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
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-navy-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-brand-600 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">HerShield AI Safety Assistant</h1>
            <p className="text-xs text-slate-300">
              Powered by Gemini AI — Multi-turn safety, privacy, bystander &amp; wellness guidance
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-white/10 text-brand-100 w-fit">
            <Sparkles className="w-3.5 h-3.5" />
            Gemini Multi-Turn Chat
          </span>
          <button
            type="button"
            onClick={handleExportTranscript}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            title="Download chat transcript"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={handleResetChat}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white transition"
            title="Start a new conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>
      </div>

      {/* Assistant Role Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ASSISTANT_ROLES.map(({ id, label, icon: Icon }) => {
          const active = selectedRole === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleRoleChange(id)}
              disabled={loading}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-left text-sm font-semibold transition ${
                active
                  ? "bg-brand-700 text-white border-brand-700 shadow-sm"
                  : "bg-white text-navy-800 border-slate-200 hover:border-brand-500"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-brand-50 border border-brand-200 rounded-xl p-3.5 text-xs text-navy-800 flex items-center gap-2">
        <Info className="w-4 h-4 text-brand-700 shrink-0" />
        <span>
          This assistant provides general safety &amp; educational information and cannot contact emergency services.
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold underline hover:text-red-900 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                  msg.role === "user"
                    ? "bg-brand-700 text-white rounded-br-sm"
                    : "bg-slate-100 text-navy-900 rounded-bl-sm"
                }`}
              >
                <div>{msg.text}</div>
                {msg.role === "assistant" && (
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopyReply(msg.text, idx)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-700 transition"
                    >
                      {copiedIdx === idx ? (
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
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 text-slate-500 rounded-2xl px-4 py-2.5 text-sm">
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2.5 border-t border-slate-100 flex flex-wrap gap-2 bg-slate-50">
          {currentRole.prompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => handleSend(q)}
              className="text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 text-navy-800 hover:border-brand-500 hover:text-brand-700 disabled:opacity-50 transition"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${currentRole.label}...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
