// src/components/screens/SchemeDetailScreen.jsx
// Full detail view for a single scheme result.
//
// KEY CHANGE from v1:
//   - aiExplanation already comes from the RAG chain result (no extra API call)
//   - retrievedSnippet is the actual text pulled from the PDF by vector search
//   - chunksUsed and topChunkScore show RAG transparency metrics
//   - No aiLoading state needed — data is already available when this opens

import React from "react";
import { Header } from "../layout/Header";
import { CheckIcon, EligibilityTag, SectionLabel } from "../ui";

export function SchemeDetailScreen({ item, onBack }) {
  const { scheme, eligible, proof = [], reasons = [], confidence,
          aiExplanation, retrievedSnippet, chunksUsed, topChunkScore } = item;

  const allCriteria = [
    ...proof.map((p) => ({ ...p, pass: true })),
    ...reasons.map((r) => ({ ...r, pass: false })),
  ];

  const confidenceColor = {
    high:   "var(--green)",
    medium: "var(--amber)",
    low:    "var(--red)",
  }[confidence] || "var(--gray-500)";

  const confidenceBg = {
    high:   "var(--green-light)",
    medium: "var(--amber-light)",
    low:    "var(--red-light)",
  }[confidence] || "var(--gray-50)";

  return (
    <div className="app">
      <Header showBack onBack={onBack} />

      <div className="page-content">
        <button
          className="btn-secondary slide-up"
          style={{ padding: "8px 16px", fontSize: 13, borderRadius: 10, marginBottom: 20, width: "auto" }}
          onClick={onBack}
        >
          ← All Results
        </button>

        {/* ── Hero card ─────────────────────────────────────────── */}
        <div className="slide-up card" style={{ padding: 0, overflow: "hidden", marginBottom: 16 }}>
          <div style={{
            background: `linear-gradient(135deg, ${scheme.light}, #fff)`,
            padding: "28px 24px",
            borderBottom: "1px solid var(--gray-100)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: scheme.light,
                border: `2px solid ${scheme.color}22`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 26,
              }}>
                {scheme.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: "var(--gray-800)" }}>
                  {scheme.name}
                </div>
                <div style={{ fontSize: 13, color: "var(--gray-500)" }}>{scheme.fullName}</div>
              </div>
              <EligibilityTag eligible={eligible} size="lg" />
            </div>

            {/* Benefit pills */}
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { label: "Benefit",   value: scheme.benefit },
                { label: "Structure", value: scheme.installments },
              ].map((b) => (
                <div key={b.label} style={{
                  background: "#fff", borderRadius: "var(--radius-md)",
                  padding: "12px 16px", flex: 1, textAlign: "center",
                  border: "1px solid var(--gray-200)",
                }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: scheme.color }}>
                    {b.value}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--gray-400)", marginTop: 2 }}>{b.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Explanation — pre-loaded from RAG chain */}
          <div style={{ padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: "linear-gradient(135deg,#16a34a,#15803d)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm-1 14v-4H9l3-6 3 6h-2v4h-2z" />
                </svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: "var(--gray-800)" }}>AI Advisor</span>

              {/* Confidence badge */}
              {confidence && (
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: "3px 8px",
                  borderRadius: "var(--radius-full)",
                  background: confidenceBg, color: confidenceColor,
                  textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  {confidence} confidence
                </span>
              )}

              {/* RAG transparency */}
              {chunksUsed > 0 && (
                <span style={{ fontSize: 11, color: "var(--gray-400)", marginLeft: "auto" }}>
                  {chunksUsed} PDF chunks retrieved
                  {topChunkScore ? ` · top score: ${(topChunkScore * 100).toFixed(0)}%` : ""}
                </span>
              )}
            </div>
            <p style={{ fontSize: 15, color: "var(--gray-700)", lineHeight: 1.75, margin: 0 }}>
              {aiExplanation || "No explanation available."}
            </p>
          </div>
        </div>

        {/* ── Retrieved snippet from PDF ────────────────────────── */}
        {retrievedSnippet && (
          <div className="slide-up" style={{
            background: "#f0fdf4", border: "1.5px solid var(--green-mid)",
            borderRadius: "var(--radius-lg)", padding: 18, marginBottom: 16,
          }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 16 }}>📄</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--green)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Retrieved from official PDF
              </span>
              <span style={{
                marginLeft: "auto", fontSize: 11, color: "var(--green)",
                background: "#bbf7d0", padding: "2px 8px",
                borderRadius: "var(--radius-full)",
              }}>
                RAG citation
              </span>
            </div>
            <p style={{
              fontFamily: "var(--font-display)", fontSize: 15,
              color: "#14532d", fontStyle: "italic",
              lineHeight: 1.75, margin: "0 0 10px",
              borderLeft: "3px solid var(--green)", paddingLeft: 14,
            }}>
              "{retrievedSnippet}"
            </p>
            <div style={{ fontSize: 12, color: "var(--green)" }}>— {scheme.ministry}</div>
          </div>
        )}

        {/* ── Eligibility breakdown ─────────────────────────────── */}
        {allCriteria.length > 0 && (
          <div className="slide-up card" style={{ padding: 20, marginBottom: 16 }}>
            <SectionLabel>Eligibility Breakdown</SectionLabel>
            {allCriteria.map((c, i) => (
              <div key={i} style={{
                display: "flex", gap: 12, alignItems: "flex-start",
                padding: "12px 0",
                borderBottom: i < allCriteria.length - 1 ? "1px solid var(--gray-100)" : "none",
              }}>
                <CheckIcon pass={c.pass} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: c.pass ? "var(--green)" : "var(--red)" }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>{c.msg}</div>
                  {c.citation && (
                    <div style={{
                      fontSize: 11, color: "var(--green)", marginTop: 4,
                      background: "var(--green-light)", display: "inline-block",
                      padding: "2px 8px", borderRadius: "var(--radius-full)",
                    }}>
                      📄 {c.citation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Required documents ────────────────────────────────── */}
        {scheme.documents?.length > 0 && (
          <div className="slide-up card" style={{ padding: 20, marginBottom: 16 }}>
            <SectionLabel>Required Documents</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {scheme.documents.map((doc, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "var(--gray-50)", borderRadius: 10,
                  padding: "10px 12px", border: "1px solid var(--gray-100)",
                }}>
                  <div className="check-icon" style={{ background: "var(--green-light)", flexShrink: 0 }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                      stroke="var(--green)" strokeWidth="3" strokeLinecap="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                  <span style={{ fontSize: 13, color: "var(--gray-700)" }}>{doc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Where to apply ────────────────────────────────────── */}
        <div className="slide-up" style={{
          background: "var(--blue-light)", border: "1.5px solid var(--blue-border)",
          borderRadius: "var(--radius-lg)", padding: 18, marginBottom: 20,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--blue-text)", marginBottom: 6 }}>
            Where to apply
          </div>
          <div style={{ fontSize: 14, color: "var(--blue-dark)" }}>
            Nearest CSC centre, bank branch, or visit <strong>{scheme.applyAt}</strong>
          </div>
        </div>

        <button className="btn-primary" onClick={onBack}>← Back to results</button>
      </div>
    </div>
  );
}
