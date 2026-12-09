import { useCallback, useEffect, useRef, useState } from "react";
import { getSpeechLocale } from "../utils/voiceUtils";

export function isSpeechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function isEmbeddedIframe() {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isIframeMicBlockedByPolicy() {
  if (typeof document === "undefined") return false;
  try {
    const policy = document.featurePolicy || document.permissionsPolicy;
    if (policy && typeof policy.allowsFeature === "function") {
      return policy.allowsFeature("microphone") === false;
    }
  } catch {
    // Ignore unsupported featurePolicy checks
  }
  return false;
}

export function useVoiceDictation({ language = "en", onTranscript }) {
  const supported = isSpeechRecognitionSupported();
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const requestEpochRef = useRef(0);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stopListening = useCallback(() => {
    requestEpochRef.current += 1;
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.stop();
      } catch {
        // Ignore stop errors if recognition already halted
      }
    }
    setListening(false);
    setInterimText("");
  }, []);

  useEffect(() => {
    return () => {
      requestEpochRef.current += 1;
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        try {
          rec.abort();
        } catch {
          // Ignore unmount cleanup errors
        }
      }
    };
  }, []);

  useEffect(() => {
    stopListening();
  }, [language, stopListening]);

  const startListening = useCallback(async () => {
    if (!supported) {
      setVoiceError("unsupported");
      return;
    }

    if (isIframeMicBlockedByPolicy()) {
      setVoiceError("iframeBlocked");
      return;
    }

    stopListening();
    const epoch = requestEpochRef.current;
    setVoiceError("");

    // Request getUserMedia first when available so Chrome prompts for the app's own origin
    // instead of failing silently inside an embedded frame or before first prompt.
    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function"
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (mediaErr) {
        if (epoch !== requestEpochRef.current) return;
        const name = mediaErr?.name || "";
        if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setVoiceError("noMic");
        } else if (isEmbeddedIframe()) {
          setVoiceError("iframeBlocked");
        } else {
          setVoiceError("permission");
        }
        return;
      }
    }

    if (epoch !== requestEpochRef.current) return;

    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = getSpeechLocale(language);
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result?.[0]?.transcript || "";
          if (result.isFinal) {
            finalChunk += `${text} `;
          } else {
            interimChunk += `${text} `;
          }
        }

        const cleanFinal = finalChunk.trim();
        if (cleanFinal && typeof onTranscriptRef.current === "function") {
          onTranscriptRef.current(cleanFinal);
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event) => {
        const code = event?.error;
        if (code === "aborted") return;
        if (code === "not-allowed" || code === "service-not-allowed") {
          setVoiceError(isEmbeddedIframe() ? "iframeBlocked" : "permission");
        } else if (code === "audio-capture") {
          setVoiceError("noMic");
        } else if (code === "no-speech") {
          setVoiceError("noSpeech");
        } else {
          setVoiceError("failed");
        }
        recognitionRef.current = null;
        setListening(false);
        setInterimText("");
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setListening(false);
        setInterimText("");
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setInterimText("");
      setVoiceError("failed");
    }
  }, [language, stopListening, supported]);

  const toggleListening = useCallback(() => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [listening, startListening, stopListening]);

  const clearVoiceError = useCallback(() => {
    setVoiceError("");
  }, []);

  return {
    supported,
    listening,
    interimText,
    voiceError,
    clearVoiceError,
    startListening,
    stopListening,
    toggleListening,
  };
}
