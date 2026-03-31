// src/components/screens/VoiceScreen.jsx
// Lets users speak or type their farmer profile.
// Voice uses Web Speech API (works when run locally, not in sandboxed iframes).
// Text input + quick chips always available as fallback.

import React from "react";
import { Header } from "../layout/Header";
import { ParticleBackground } from "../layout/ParticleBackground";
import { Spinner, VoiceWaveform } from "../ui";
import { useVoice, VOICE_ERRORS } from "../../hooks/useVoice";
import { VOICE_CHIPS, VOICE_EXAMPLE, DETECTED_FIELDS } from "../../data/fields";
import { parseVoice } from "../../utils/parseVoice";

export function VoiceScreen({ transcript, setTranscript, onSubmit, onBack, onGoForm, loading }) {
  const { listening, voiceError, start, stop, clearError } = useVoice({
    onTranscriptChange: setTranscript,
  });

  const parsed        = transcript.length > 5 ? parseVoice(transcript) : {};
  const detectedCount = Object.keys(parsed).length;
  const canSubmit     = transcript.trim().length > 5 && !loading;
  const err           = VOICE_ERRORS[voiceError];

  const appendChip = (insert) =>
    setTranscript((t) => t + (t === "" || t.endsWith(" ") ? "" : " ") + insert);

  return (
    <div className="app">
      <ParticleBackground />
      <Header showBack onBack={onBack} />

      <div className="page-content--narrow" style={{ maxWidth: 600 }}>
        {/* Title */}
        <div className="slide-up" style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{
            fontFamily: "var(--font-display)", fontSize: 30,
            fontWeight: 700, color: "#14532d", marginBottom: 8,
          }}>
            Tell us about yourself
          </h2>
          <p style={{ fontSize: 15, color: "var(--gray-500)", lineHeight: 1.6 }}>
            Tap the mic and speak, or type your details below.
          </p>
        </div>

        {/* ── Mic card ───────────────────────────────────────────── */}
        <div className="slide-up card" style={{ padding: "32px 24px", textAlign: "center", marginBottom: 16 }}>
          <div style={{ position: "relative", width: 100, height: 100, margin: "0 auto 20px" }}>
            {listening && [0, 0.5, 1].map((delay) => (
              <div
                key={delay}
                className="voice-ring"
                style={{ width: 100, height: 100, left: "50%", top: "50%", animationDelay: `${delay}s` }}
              />
            ))}
            <button
              onClick={listening ? stop : start}
              className={listening ? "" : "pulse-ring"}
              aria-label={listening ? "Stop recording" : "Start recording"}
              style={{
                width: 100, height: 100, borderRadius: "50%",
                background: listening
                  ? "linear-gradient(135deg,#ef4444,#dc2626)"
                  : "linear-gradient(135deg,#16a34a,#15803d)",
                border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: listening ? "var(--shadow-red)" : "var(--shadow-green)",
                transition: "all 0.3s", position: "relative",
              }}
            >
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none"
                stroke="white" strokeWidth="2" strokeLinecap="round">
                {listening
                  ? <rect x="6" y="6" width="12" height="12" rx="2" fill="white" />
                  : <>
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="23" />
                      <line x1="8"  y1="23" x2="16" y2="23" />
                    </>
                }
              </svg>
            </button>
          </div>

          {listening ? (
            <>
              <div style={{ fontSize: 15, fontWeight: 500, color: "var(--red)", marginBottom: 14 }}>
                Listening… tap to stop
              </div>
              <VoiceWaveform />
              {transcript && (
                <div style={{ marginTop: 12, fontSize: 13, color: "var(--gray-500)", fontStyle: "italic" }}>
                  {transcript}
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: 14, color: "var(--gray-400)" }}>
              Tap mic → allow permission → speak
            </div>
          )}

          {voiceError && err && (
            <div style={{
              marginTop: 14,
              background: voiceError === "no_support" ? "#fff7ed" : "#fff5f5",
              border: `1px solid ${voiceError === "no_support" ? "#fdba74" : "#fca5a5"}`,
              borderRadius: 10, padding: "10px 14px", fontSize: 13,
              color: voiceError === "no_support" ? "#c2410c" : "var(--red-dark)",
              textAlign: "left",
            }}>
              <strong>{err.icon} {err.title}</strong> — {err.msg}
              {voiceError !== "no_support" && (
                <button
                  className="btn-ghost"
                  style={{ color: "var(--red-dark)", fontWeight: 600, marginLeft: 8, fontSize: 13 }}
                  onClick={clearError}
                >
                  Retry →
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Divider ────────────────────────────────────────────── */}
        <div className="divider slide-up"><span>or type your details</span></div>

        {/* ── Text input ─────────────────────────────────────────── */}
        <div className="slide-up card" style={{ padding: 18, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--gray-700)" }}>Your details</span>
            {transcript && (
              <button className="btn-ghost" onClick={() => setTranscript("")}>Clear ✕</button>
            )}
          </div>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="e.g. My name is Ramesh. I am 45 years old. I own 1.2 hectares of land. Annual income 90,000 rupees. I grow wheat. No government job. Clean repayment history."
            rows={4}
            style={{ resize: "none", lineHeight: 1.7 }}
          />
          <div style={{ textAlign: "right", fontSize: 11, color: "var(--gray-400)", marginTop: 5 }}>
            {transcript.length} characters
          </div>
        </div>

        {/* ── Quick-add chips ─────────────────────────────────────── */}
        <div className="slide-up" style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 11, fontWeight: 600, color: "var(--gray-400)",
            textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8,
          }}>
            Quick add
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {VOICE_CHIPS.map((c) => (
              <button key={c.label} className="chip" onClick={() => appendChip(c.insert)}>
                + {c.label}
              </button>
            ))}
            <button className="chip-ghost" onClick={() => setTranscript(VOICE_EXAMPLE)}>
              📋 Load example
            </button>
          </div>
        </div>

        {/* ── Live detection panel ─────────────────────────────────── */}
        {detectedCount > 0 && (
          <div className="slide-up card" style={{ padding: 16, marginBottom: 18, border: "1.5px solid var(--green-mid)" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--green)", marginBottom: 12 }}>
              ✓ Detected {detectedCount} detail{detectedCount !== 1 ? "s" : ""}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
              {DETECTED_FIELDS.filter((f) => parsed[f.key] !== undefined).map((f) => (
                <div key={f.key} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "#f0fdf4", borderRadius: 9, padding: "7px 10px",
                }}>
                  <div style={{
                    width: 16, height: 16, borderRadius: "50%", background: "var(--green)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none"
                      stroke="white" strokeWidth="3.5" strokeLinecap="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: "var(--gray-500)" }}>{f.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#14532d" }}>{f.fmt(parsed[f.key])}</div>
                  </div>
                </div>
              ))}
            </div>
            {detectedCount < 3 && (
              <div style={{
                marginTop: 10, fontSize: 12, color: "var(--amber)",
                background: "var(--amber-light)", borderRadius: 7,
                padding: "7px 10px", border: "1px solid var(--amber-border)",
              }}>
                💡 Add age, land size, and income for accurate results
              </div>
            )}
          </div>
        )}

        {/* ── Submit ──────────────────────────────────────────────── */}
        <button className="btn-primary slide-up" onClick={onSubmit} disabled={!canSubmit}>
          {loading ? <><Spinner /> Analyzing…</> : <>Check My Eligibility →</>}
        </button>

        <div style={{ textAlign: "center", marginTop: 12 }}>
          <button className="btn-ghost" style={{ fontSize: 13 }} onClick={onGoForm}>
            Prefer a guided form instead →
          </button>
        </div>
      </div>
    </div>
  );
}
