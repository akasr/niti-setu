// src/hooks/useVoice.js
// Encapsulates all Web Speech API logic.
// Returns controls and state for the voice recording feature.

import { useState, useRef } from "react";

export const VOICE_ERRORS = {
  no_support: {
    icon: "🌐",
    title: "Browser not supported",
    msg: "Voice input requires Chrome, Edge, or Safari. Please type your details instead.",
  },
  denied: {
    icon: "🎙️",
    title: "Microphone access denied",
    msg: 'Allow microphone access in your browser settings (address bar → 🔒 → Microphone → Allow), then try again.',
  },
  no_speech: {
    icon: "🔇",
    title: "No speech detected",
    msg: "We didn't hear anything. Make sure your mic is working and speak clearly.",
  },
  network: {
    icon: "📶",
    title: "Network error",
    msg: "Voice recognition requires an internet connection. Check your connection and retry.",
  },
  other: {
    icon: "⚠️",
    title: "Microphone error",
    msg: "Something went wrong with the mic. Try again or type your details below.",
  },
};

export function useVoice({ onTranscriptChange }) {
  const [listening, setListening]   = useState(false);
  const [voiceError, setVoiceError] = useState(""); // keyof VOICE_ERRORS | ""
  const recogRef                    = useRef(null);

  const isSupported = !!(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );

  const start = () => {
    setVoiceError("");
    onTranscriptChange("");

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceError("no_support");
      return;
    }

    const r = new SR();
    r.lang            = "en-IN";
    r.continuous      = true;
    r.interimResults  = true;

    r.onstart  = () => setListening(true);

    r.onresult = (e) => {
      const text = Array.from(e.results)
        .map((result) => result[0].transcript)
        .join(" ");
      onTranscriptChange(text);
    };

    r.onend   = () => setListening(false);

    r.onerror = (e) => {
      setListening(false);
      const map = {
        "not-allowed":       "denied",
        "service-not-allowed": "denied",
        "no-speech":         "no_speech",
        network:             "network",
      };
      setVoiceError(map[e.error] ?? "other");
    };

    recogRef.current = r;
    r.start();
  };

  const stop = () => {
    recogRef.current?.stop();
    setListening(false);
  };

  const clearError = () => setVoiceError("");

  return { listening, voiceError, isSupported, start, stop, clearError };
}
