export async function sendSafetyPrompt(message, history = [], role = "safety") {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history,
      role,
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
