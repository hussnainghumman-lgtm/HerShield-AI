import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { sendSafetyPromptStream } from "../services/aiService";
import { useRegion } from "./RegionContext";
import {
  splitReplyAndFollowUps,
  detectUrgentMessage,
  toChatHistory,
} from "../utils/chatUtils";

// One assistant conversation shared by the full /assistant page and the floating chat widget,
// so switching between them (or navigating around the app) never loses the chat.
const ChatContext = createContext(null);

// Quick Exit (button or Esc twice) always lands here; the chat must be wiped when it does.
export const QUICK_EXIT_PATH = "/focus-notes";

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ChatProvider({ children }) {
  const { language, currentRegion } = useRegion() || {};
  const { pathname } = useLocation();

  // Message shapes: { id, role: "user" | "assistant", text, followUps? } and { id, role: "alert" }
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingAssistantId, setPendingAssistantId] = useState(null);
  const [error, setError] = useState("");
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [unread, setUnread] = useState(false);

  const abortControllerRef = useRef(null);
  const messagesRef = useRef(messages);
  const widgetOpenRef = useRef(widgetOpen);
  const pathnameRef = useRef(pathname);
  messagesRef.current = messages;
  widgetOpenRef.current = widgetOpen;
  pathnameRef.current = pathname;

  const stop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    setMessages([]);
    setInput("");
    setError("");
    setUnread(false);
  }, []);

  // Privacy: Quick Exit clears and closes the chat so nothing sensitive stays on screen or in memory.
  useEffect(() => {
    if (pathname === QUICK_EXIT_PATH) {
      reset();
      setWidgetOpen(false);
    }
  }, [pathname, reset]);

  // The full page takes over on /assistant.
  useEffect(() => {
    if (pathname === "/assistant") setWidgetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (widgetOpen) setUnread(false);
  }, [widgetOpen]);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const send = useCallback(
    async (rawText, { fromInput = false } = {}) => {
      const text = (rawText || "").trim();
      if (!text || abortControllerRef.current) return;

      const history = toChatHistory(messagesRef.current);
      const userMsgId = makeId("user");
      const assistantMsgId = makeId("assistant");
      const urgent = detectUrgentMessage(text);

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", text },
        ...(urgent ? [{ id: makeId("alert"), role: "alert" }] : []),
      ]);
      if (fromInput) setInput("");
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
        // Show a dot on the launcher if the answer arrived while nobody was looking at the chat
        if (!widgetOpenRef.current && pathnameRef.current !== "/assistant") setUnread(true);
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
    },
    [language, currentRegion]
  );

  const value = useMemo(
    () => ({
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
      widgetOpen,
      setWidgetOpen,
      unread,
    }),
    [messages, input, loading, pendingAssistantId, error, send, stop, reset, widgetOpen, unread]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useAssistantChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useAssistantChat must be used inside <ChatProvider>");
  return ctx;
}
