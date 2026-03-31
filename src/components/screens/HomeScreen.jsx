// src/components/screens/HomeScreen.jsx
// Landing page. Shows server connection status, dynamic schemes from
// MongoDB, and entry points for voice/form input.

import React, { useState } from "react";
import { Header } from "../layout/Header";
import { ParticleBackground } from "../layout/ParticleBackground";

export function HomeScreen({ onNavigate, serverOnline, schemes }) {
  const [ripples, setRipples] = useState([]);

  const addRipple = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id   = Date.now();
    setRipples((r) => [
      ...r,
      {
        id,
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      },
    ]);
    setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 700);
  };

  // Server status badge
  const StatusBadge = () => {
    if (serverOnline === null) {
      return (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "5px 12px", borderRadius: "var(--radius-full)",
          background: "#fefce8", border: "1px solid var(--amber-border)",
          fontSize: 12, color: "var(--amber)", fontWeight: 500,
        }}>
          <div className="spin" style={{
            width: 8, height: 8, borderRadius: "50%",
            border: "1.5px solid #fde68a", borderTop: "1.5px solid var(--amber)",
          }} />
          Connecting to server…
        </div>
      );
    }
    if (serverOnline) {
      return (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "5px 12px", borderRadius: "var(--radius-full)",
          background: "var(--green-light)", border: "1px solid var(--green-mid)",
          fontSize: 12, color: "var(--green)", fontWeight: 500,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)" }} />
          RAG server online
        </div>
      );
    }
    return (
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "5px 12px", borderRadius: "var(--radius-full)",
        background: "var(--red-light)", border: "1px solid #fca5a5",
        fontSize: 12, color: "var(--red)", fontWeight: 500,
      }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--red)" }} />
        Server offline — start with: cd server &amp;&amp; npm start
      </div>
    );
  };

  // Fallback schemes list if MongoDB not yet loaded
  const displaySchemes = schemes.length > 0 ? schemes : [
    { id: "pmkisan", name: "PM-KISAN", fullName: "Pradhan Mantri Kisan Samman Nidhi", ministry: "Ministry of Agriculture", benefit: "₹6,000 / year", emoji: "🌾", light: "#dcfce7", color: "#16a34a" },
    { id: "pmfby",   name: "PMFBY",   fullName: "Pradhan Mantri Fasal Bima Yojana",  ministry: "Ministry of Agriculture", benefit: "Full crop insurance", emoji: "🛡️", light: "#dbeafe", color: "#0369a1" },
    { id: "kcc",     name: "KCC",     fullName: "Kisan Credit Card Scheme",           ministry: "Ministry of Finance",     benefit: "Credit up to ₹3 lakh", emoji: "💳", light: "#ede9fe", color: "#7c3aed" },
  ];

  return (
    <div className="app">
      <ParticleBackground />
      <Header showBack={false} />

      <div className="page-content">

        {/* Hero */}
        <div className="fade-in" style={{ textAlign: "center", marginBottom: 32, paddingTop: 8 }}>
          <div style={{ marginBottom: 12 }}>
            <StatusBadge />
          </div>
          <div className="hero-badge" style={{ marginBottom: 16 }}>
            <span>🇮🇳</span> Empowering 14 crore farmers
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(28px, 6vw, 48px)",
            fontWeight: 900, color: "#14532d",
            lineHeight: 1.15, marginBottom: 14,
          }}>
            Know your<br />
            <span style={{ color: "var(--green)" }}>government benefits</span><br />
            instantly.
          </h1>
          <p style={{
            fontSize: 15, color: "var(--gray-500)",
            maxWidth: 420, margin: "0 auto", lineHeight: 1.7,
          }}>
            Powered by RAG — your eligibility is checked against real
            official PDF documents, not hardcoded rules.
          </p>
        </div>

        {/* Entry cards */}
        <div className="fade-in" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>

          {/* Voice / Type */}
          <button
            className="card"
            style={{
              background: "linear-gradient(135deg,#16a34a,#15803d)",
              border: "none", borderRadius: "var(--radius-xl)",
              padding: "28px 22px", cursor: "pointer",
              textAlign: "left", color: "#fff",
              boxShadow: "var(--shadow-green)",
              position: "relative", overflow: "hidden",
            }}
            onClick={(e) => { addRipple(e); setTimeout(() => onNavigate("voice"), 150); }}
          >
            {ripples.map((rp) => (
              <div key={rp.id} className="ripple" style={{ left: `${rp.x}%`, top: `${rp.y}%` }} />
            ))}
            <div style={{ fontSize: 36, marginBottom: 12 }}>🎙️</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
              Speak / Type
            </div>
            <div style={{ fontSize: 13, opacity: 0.88, lineHeight: 1.5 }}>
              Use your voice or describe yourself — AI checks eligibility from official documents
            </div>
            <div style={{ position: "absolute", right: 18, bottom: 18, opacity: 0.22 }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              </svg>
            </div>
          </button>

          {/* Form */}
          <button
            className="card"
            style={{
              border: "1.5px solid var(--gray-200)", borderRadius: "var(--radius-xl)",
              padding: "28px 22px", cursor: "pointer",
              textAlign: "left", background: "#fff",
            }}
            onClick={() => onNavigate("form")}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--gray-800)", marginBottom: 6 }}>
              Fill Form
            </div>
            <div style={{ fontSize: 13, color: "var(--gray-500)", lineHeight: 1.5 }}>
              Answer guided questions — results backed by PDF document evidence
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 4 }}>
              {[...Array(9)].map((_, i) => (
                <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i < 3 ? "var(--green)" : "var(--gray-200)" }} />
              ))}
            </div>
          </button>
        </div>

        {/* How RAG works — brief explainer */}
        <div className="fade-in" style={{
          background: "linear-gradient(135deg, #f0fdf4, #eff6ff)",
          border: "1px solid #c6f6d5", borderRadius: "var(--radius-lg)",
          padding: "16px 20px", marginBottom: 20,
        }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--green)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>
            How RAG works
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {[
              { icon: "📄", label: "Official PDFs", desc: "Scheme guidelines ingested" },
              { icon: "🔍", label: "Vector Search", desc: "Relevant rules retrieved" },
              { icon: "🤖", label: "AI Reasoning", desc: "Decision with proof cited" },
            ].map((step, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center", position: "relative" }}>
                {i < 2 && (
                  <div style={{
                    position: "absolute", top: 16, right: -8,
                    color: "var(--green-mid)", fontSize: 16, fontWeight: 700, zIndex: 1,
                  }}>→</div>
                )}
                <div style={{ fontSize: 24, marginBottom: 6 }}>{step.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-700)" }}>{step.label}</div>
                <div style={{ fontSize: 11, color: "var(--gray-500)", lineHeight: 1.4, marginTop: 2 }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Schemes list */}
        <div className="fade-in card" style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Schemes covered
            </div>
            <div style={{ fontSize: 12, color: "var(--gray-400)" }}>
              {schemes.length > 0 ? `${schemes.length} from MongoDB` : "Loading…"}
            </div>
          </div>
          {displaySchemes.map((s, i) => (
            <div key={s.id} className="fade-in" style={{
              display: "flex", alignItems: "center", gap: 14,
              padding: "13px 0",
              borderBottom: i < displaySchemes.length - 1 ? "1px solid var(--gray-100)" : "none",
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: s.light,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, flexShrink: 0,
              }}>
                {s.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 14, color: "var(--gray-800)" }}>
                  {s.name} — {s.fullName}
                </div>
                <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 2 }}>
                  {s.ministry}
                </div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: s.color, whiteSpace: "nowrap" }}>
                {s.benefit}
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="fade-in" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {[
            ["RAG",    "Powered decisions"],
            ["< 10s",  "Response time"],
            ["100%",   "Document-backed"],
          ].map(([n, l]) => (
            <div key={l} className="stat-card">
              <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--green)" }}>{n}</div>
              <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
