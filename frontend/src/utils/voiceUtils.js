export const SPEECH_LOCALE_MAP = {
  en: "en-GB",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  ar: "ar-SA",
  ur: "ur-PK",
  hi: "hi-IN",
  zh: "zh-CN",
  pa: "pa-IN",
};

export function getSpeechLocale(langCode) {
  return SPEECH_LOCALE_MAP[langCode] || SPEECH_LOCALE_MAP.en;
}

export function appendTranscript(
  existingText = "",
  spokenText = "",
  { replaceIfDefault = false, defaultText = "" } = {}
) {
  const cleanSpoken = typeof spokenText === "string" ? spokenText.trim() : "";
  const current = typeof existingText === "string" ? existingText : "";
  if (!cleanSpoken) return current;

  const trimmedCurrent = current.trim();
  if (
    !trimmedCurrent ||
    (replaceIfDefault && defaultText && trimmedCurrent === defaultText.trim())
  ) {
    return cleanSpoken;
  }

  return `${current.trimEnd()} ${cleanSpoken}`;
}
