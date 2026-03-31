// src/components/screens/ResultsScreen.jsx
// Shows RAG eligibility results across all schemes.
// RAG results include: eligible, confidence, proof[], reasons[],
// aiExplanation, retrievedSnippet, chunksUsed.

import React from "react";
import { Header } from "../layout/Header";
import { AnimatedNumber, EligibilityTag } from "../ui";

export function ResultsScreen({ results, profile, onSelectScheme, onBack, onReset, onEditForm }) {
  const eligibleCount = results.filter((r) => r.eligible === true).length;

  const confidenceColor = { high: "var(--green)", medium: "var(--amber)", low: "var(--red)" };
  const confidenceBg    = { high: "var(--green-light)", medium: "var(--amber-light)", low: "var(--red-light)" };

  return (
    <div className="app">
      <Header showBack onBack={onBack} />

      <div className="page-content">

        {/* Summary header */}
        <div className="slide-up" style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "#14532d", marginBottom: 6 }}>
            {profile.name ? `${profile.name}'s Results` : "Your Eligibility Report"}
          </div>
          <p style={{ color: "var(--gray-500)", fontSize: 15, marginBottom: 8 }}>
            You qualify for{" "}
            <strong style={{ color: "var(--green)" }}>{eligibleCount}</strong>
            {" "}of {results.length} schemes
          </p>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontSize: 12, color: "var(--green)", fontWeight: 500,
            padding: "4px 12px", borderRadius: "var(--radius-full)",
            background: "var(--green-light)", border: "1px solid var(--green-mid)",
          }}>
            📄 Decisions backed by official PDF documents
          </div>
        </div>

        {/* Stat cards */}
        <div className="slide-up" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 24 }}>
          {[
            { n: eligibleCount,                  label: "Eligible",        color: "var(--green)", bg: "#f0fdf4", border: "var(--green-mid)" },
            { n: results.length - eligibleCount, label: "Not Eligible",    color: "var(--red)",   bg: "#fff5f5", border: "#fca5a5" },
            { n: results.length,                 label: "Schemes Checked", color: "var(--gray-500)", bg: "var(--gray-50)", border: "var(--gray-200)" },
          ].map((m) => (
            <div key={m.label} style={{
              background: m.bg,
              border: `1.5px solid ${m.border}`,
              borderRadius: "var(--radius-lg)",
              padding: "16px 12px", textAlign: "center",
            }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: m.color }}>
                <AnimatedNumber value={m.n} />
              </div>
              <div style={{ fontSize: 12, color: m.color, opacity: 0.8, marginTop: 2 }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Result cards */}
        {results.map((item, i) => (
          <div
            key={item.scheme?.id || i}
            className={`result-card fade-in ${item.eligible ? "eligible" : ""}`}
            style={{ marginBottom: 12, animationDelay: `${i * 80}ms` }}
            onClick={() => onSelectScheme(item)}
          >
            {/* Top row */}
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: item.scheme?.light || "#f3f4f6",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, flexShrink: 0,
              }}>
                {item.scheme?.emoji || "📄"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--gray-800)" }}>
                    {item.scheme?.name}
                  </span>
                  <EligibilityTag eligible={item.eligible} />
                  {/* Confidence badge */}
                  {item.confidence && (
                    <span style={{
                      fontSize: 10, fontWeight: 600, padding: "2px 7px",
                      borderRadius: "var(--radius-full)",
                      background: confidenceBg[item.confidence] || "var(--gray-50)",
                      color: confidenceColor[item.confidence] || "var(--gray-500)",
                      textTransform: "uppercase", letterSpacing: "0.05em",
                    }}>
                      {item.confidence}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 13, color: "var(--gray-500)" }}>{item.scheme?.fullName}</div>
              </div>
            </div>

            {/* Benefit + RAG chunks used */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: item.scheme?.color || "var(--green)", marginBottom: 2 }}>
                  {item.scheme?.benefit}
                </div>
                <div style={{ fontSize: 12, color: "var(--gray-400)" }}>{item.scheme?.installments}</div>
              </div>
              {item.chunksUsed > 0 && (
                <div style={{
                  fontSize: 11, color: "var(--green)", textAlign: "right",
                  background: "var(--green-light)", padding: "4px 10px",
                  borderRadius: "var(--radius-full)",
                }}>
                  📄 {item.chunksUsed} PDF chunks read
                </div>
              )}
            </div>

            {/* Criteria meter */}
            {(item.proof?.length + item.reasons?.length) > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gray-400)", marginBottom: 4 }}>
                  <span>{item.proof?.length || 0}/{(item.proof?.length || 0) + (item.reasons?.length || 0)} criteria met</span>
                </div>
                <div className="meter">
                  <div
                    className={`meter-fill ${item.eligible ? "green" : "red"}`}
                    style={{ width: `${((item.proof?.length || 0) / Math.max((item.proof?.length || 0) + (item.reasons?.length || 0), 1)) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Teaser */}
            <div style={{
              fontSize: 13, color: "var(--gray-500)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingRight: 8 }}>
                {item.eligible
                  ? `✓ ${item.proof?.[0]?.label || "Eligible"}${(item.proof?.length || 0) > 1 ? ` +${item.proof.length - 1} more` : ""}`
                  : `✗ ${item.reasons?.[0]?.label || "Not eligible"}`
                }
              </span>
              <span style={{ color: "var(--green)", fontWeight: 500, flexShrink: 0 }}>View details →</span>
            </div>
          </div>
        ))}

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button className="btn-secondary" style={{ flex: 1 }} onClick={onReset}>
            Check another farmer
          </button>
          <button className="btn-secondary" style={{ flex: 1 }} onClick={onEditForm}>
            Edit profile
          </button>
        </div>
      </div>
    </div>
  );
}
