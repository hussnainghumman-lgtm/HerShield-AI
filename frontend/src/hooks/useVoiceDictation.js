import { useCallback, useEffect, useRef, useState } from "react";
import { getSpeechLocale } from "../utils/voiceUtils";

export function isSpeechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function useVoiceDictation({ language = "en", onTranscript }) {
  const supported = isSpeechRecognitionSupported();
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stopListening = useCallback(() => {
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

  const startListening = useCallback(() => {
    if (!supported) {
      setVoiceError("unsupported");
      return;
    }

    stopListening();
    setVoiceError("");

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
          setVoiceError("permission");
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
