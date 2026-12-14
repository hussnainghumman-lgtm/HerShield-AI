export async function sendSafetyPrompt(
  message,
  history = [],
  role = "general",
  language = "en",
  region = ""
) {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history,
      role,
      language,
      region,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error || "Unable to reach the Gemini AI assistant. Please try again."
    );
  }

  return data.reply;
}

export async function sendSafetyPromptStream(
  message,
  history = [],
  role = "general",
  onChunk,
  signal,
  language = "en",
  region = ""
) {
  const response = await fetch("/api/ai/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history,
      role,
      language,
      region,
    }),
    signal,
  });

  const contentType = response.headers.get("content-type") || "";
  if (!response.ok || !contentType.includes("text/event-stream") || !response.body) {
    const data = await response.json().catch(() => ({}));
    throw new Error(
      data?.error || "Unable to reach the Gemini AI assistant. Please try again."
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullReply = "";

  const processSseEvent = (rawEvent) => {
    const line = rawEvent
      .split("\n")
      .find((l) => l.startsWith("data: "));
    if (!line) return;

    const payload = JSON.parse(line.slice(6));
    if (payload.error) {
      throw new Error(payload.error);
    }
    if (payload.delta) {
      fullReply += payload.delta;
      if (typeof onChunk === "function") {
        onChunk(fullReply);
      }
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      buffer += decoder.decode();
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      processSseEvent(rawEvent);
    }
  }

  if (buffer.trim()) {
    processSseEvent(buffer);
  }

  if (!fullReply.trim()) {
    throw new Error("The AI assistant returned an empty response. Please try again.");
  }

  return fullReply.trim();
}
