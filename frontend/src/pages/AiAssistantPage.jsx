import React from "react";
import { useRegion } from "../context/RegionContext";
import AssistantChatPanel from "../components/assistant/AssistantChatPanel";

// Full-page view of the assistant. The conversation itself lives in ChatContext,
// so it is the same chat as the floating widget on other pages.
export default function AiAssistantPage() {
  const { t } = useRegion() || {};

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-6 py-3 sm:py-6">
      <section
        aria-label={t?.aiTitle || "HerShield AI Assistant"}
        className="h-[calc(100dvh-9rem)] sm:h-[calc(100dvh-10rem)] min-h-[480px] max-h-[900px] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-navy-900/95 shadow-xl shadow-brand-900/5 overflow-hidden"
      >
        <AssistantChatPanel variant="page" />
      </section>
    </div>
  );
}
