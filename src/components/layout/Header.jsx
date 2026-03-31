// src/components/layout/Header.jsx
// Sticky top navigation bar with logo and optional back button.

import React from "react";

export function Header({ showBack, onBack }) {
  return (
    <header
      className="glass"
      style={{
        position:     "sticky",
        top:          0,
        zIndex:       50,
        borderRadius: 0,
        borderBottom: "1px solid rgba(134,239,172,0.4)",
        padding:      "14px 24px",
        display:      "flex",
        alignItems:   "center",
        gap:          12,
      }}
    >
      {/* Logo mark */}
      <div
        style={{
          width:        38,
          height:       38,
          borderRadius: 12,
          background:   "linear-gradient(135deg,#16a34a,#15803d)",
          display:      "flex",
          alignItems:   "center",
          justifyContent: "center",
          boxShadow:    "0 4px 12px rgba(22,163,74,0.3)",
          flexShrink:   0,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="white" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>

      {/* Brand name */}
      <div style={{ flex: 1 }}>
        <div style={{
          fontFamily: "var(--font-display)",
          fontSize:   20,
          fontWeight: 700,
          color:      "#14532d",
          lineHeight: 1,
        }}>
          Niti-Setu
        </div>
        <div style={{
          fontSize:        11,
          color:           "var(--green)",
          letterSpacing:   "0.08em",
          textTransform:   "uppercase",
          fontWeight:      500,
        }}>
          Scheme Eligibility Engine
        </div>
      </div>

      {/* Back button */}
      {showBack && (
        <button className="btn-secondary" onClick={onBack}
          style={{ padding: "8px 16px", fontSize: 13, borderRadius: 10 }}>
          ← Home
        </button>
      )}
    </header>
  );
}
