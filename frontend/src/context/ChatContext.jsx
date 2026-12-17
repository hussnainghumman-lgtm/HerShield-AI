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
  makeChecklistTitle,
} from "../utils/chatUtils";
import { starredChatService, toStoredMessages } from "../services/starredChatService";
import { useUserList } from "../hooks/useUserList";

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
  // Each conversation has an id; starring saves it under that id and keeps it updated.
  const [conversationId, setConversationId] = useState(() => makeId("chat"));
  const {
    items: starredChats,
    save: saveStarred,
    remove: removeStarred,
    syncError: starredListSyncError,
  } = useUserList(starredChatService);
  const [starSyncError, setStarSyncError] = useState("");
  const starredEntry = starredChats.find((chat) => chat.id === conversationId) || null;
  const isStarred = Boolean(starredEntry);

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
    setConversationId(makeId("chat"));
  }, []);

  // Ticks on checklist answers, remembered per message (so saving or starring keeps them).
  const setMessageCheck = useCallback((messageId, index, value) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, checks: { ...(msg.checks || {}), [index]: value } } : msg
      )
    );
  }, []);

  const starPayload = useCallback(
    (list, existing) => {
      const firstQuestion = list.find((m) => m.role === "user")?.text || "";
      const now = Date.now();
      return {
        id: conversationId,
        title: existing?.title || makeChecklistTitle(firstQuestion) || "Chat",
        messages: toStoredMessages(list),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
    },
    [conversationId]
  );

  const formatStarSyncFailure = useCallback((errorCode) => {
    if (!errorCode) return "";
    if (errorCode === "signed-out") {
      return "Starred on this device only — sign in to save starred chats to your Firebase account.";
    }
    if (errorCode === "offline") {
      return "Starred on this device only — reconnect to the internet to sync to Firebase.";
    }
    if (errorCode === "permission-denied") {
      return "Starred on this device only — Firestore security rules blocked saving to starredChats.";
    }
    return `Starred on this device only — cloud sync failed (${errorCode}).`;
  }, []);

  const explainStarSyncFailure = useCallback(
    (errorCode) => {
      const msg = formatStarSyncFailure(errorCode);
      if (msg) {
        setStarSyncError(msg);
        setError(msg);
      }
    },
    [formatStarSyncFailure]
  );

  useEffect(() => {
    if (starredListSyncError) {
      setStarSyncError(formatStarSyncFailure(starredListSyncError));
    } else {
      setStarSyncError("");
    }
  }, [starredListSyncError, formatStarSyncFailure]);

  const toggleStar = useCallback(async () => {
    if (starredEntry) {
      removeStarred(conversationId);
      setStarSyncError("");
      setError("");
    } else if (messagesRef.current.some((m) => m.role === "user")) {
      const { synced, errorCode } = await saveStarred(starPayload(messagesRef.current, null));
      if (synced) {
        setStarSyncError("");
      } else {
        explainStarSyncFailure(errorCode);
      }
    }
  }, [starredEntry, removeStarred, saveStarred, starPayload, conversationId, explainStarSyncFailure]);

  // A starred conversation keeps saving itself as it continues (after each finished reply/tick).
  useEffect(() => {
    if (!starredEntry || loading) return;
    const stored = JSON.stringify(toStoredMessages(messages));
    if (stored === JSON.stringify(starredEntry.messages || [])) return;
    saveStarred(starPayload(messages, starredEntry)).then(({ synced, errorCode }) => {
      if (synced) {
        setStarSyncError("");
      } else if (errorCode && errorCode !== "signed-out") {
        explainStarSyncFailure(errorCode);
      }
    });
  }, [messages, loading, starredEntry, saveStarred, starPayload, explainStarSyncFailure]);

  /** Reopen a starred conversation and carry on chatting in it. */
  const openStarredChat = useCallback((chat) => {
    abortControllerRef.current?.abort();
    setMessages(Array.isArray(chat?.messages) ? chat.messages : []);
    setInput("");
    setError("");
    setConversationId(chat.id);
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
      setMessageCheck,
      conversationId,
      isStarred,
      toggleStar,
      starredChats,
      starSyncError,
      removeStarred,
      openStarredChat,
    }),
    [
      messages,
      input,
      loading,
      pendingAssistantId,
      error,
      send,
      stop,
      reset,
      widgetOpen,
      unread,
      setMessageCheck,
      conversationId,
      isStarred,
      toggleStar,
      starredChats,
      starSyncError,
      removeStarred,
      openStarredChat,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useAssistantChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useAssistantChat must be used inside <ChatProvider>");
  return ctx;
}
