// src/components/screens/FormScreen.jsx
// Step-by-step guided form — one question at a time with progress.
// Passes collected answers to the RAG eligibility API.

import React from "react";
import { Header } from "../layout/Header";
import { ParticleBackground } from "../layout/ParticleBackground";
import { Spinner } from "../ui";
import { FIELDS } from "../../data/fields";

export function FormScreen({ formData, setFormData, formStep, setFormStep, onSubmit, onBack, loading, error }) {
  const total   = FIELDS.length;
  const field   = FIELDS[formStep];
  const isLast  = formStep === total - 1;
  const progress = Math.round((formStep / total) * 100);

  const canNext =
    field &&
    (field.type === "boolean"
      ? formData[field.key] !== undefined
      : formData[field.key] !== undefined && formData[field.key] !== "");

  const handleNext = () => {
    if (isLast) onSubmit();
    else setFormStep((s) => s + 1);
  };

  const setValue = (val) =>
    setFormData((prev) => ({ ...prev, [field.key]: val }));

  return (
    <div className="app">
      <ParticleBackground />
      <Header showBack onBack={onBack} />

      <div className="page-content--narrow">

        {/* ── Progress ─────────────────────────────────────────── */}
        <div className="slide-up" style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: "var(--gray-500)" }}>
              Question {formStep + 1} of {total}
            </span>
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--green)" }}>
              {progress}%
            </span>
          </div>

          <div style={{ height: 3, background: "var(--gray-200)", borderRadius: 2, overflow: "hidden" }}>
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>

          <div style={{ display: "flex", gap: 5, marginTop: 10, justifyContent: "center" }}>
            {FIELDS.map((_, i) => (
              <div key={i} className="stepper-dot" style={{
                background: i < formStep ? "var(--green)" : i === formStep ? "#15803d" : "var(--gray-200)",
                transform:  i === formStep ? "scale(1.4)" : "scale(1)",
              }} />
            ))}
          </div>
        </div>

        {/* ── Question card ─────────────────────────────────────── */}
        <div key={formStep} className="card slide-up" style={{ padding: 28, marginBottom: 20 }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}>{field.icon}</div>
          <label style={{
            fontSize: 18, fontWeight: 500, color: "var(--gray-800)",
            display: "block", lineHeight: 1.5, marginBottom: 20,
          }}>
            {field.label}
          </label>

          {field.type === "boolean" ? (
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className={`bool-btn ${formData[field.key] === true ? "yes" : ""}`}
                onClick={() => setValue(true)}
              >
                Yes ✓
              </button>
              <button
                className={`bool-btn ${formData[field.key] === false ? "no" : ""}`}
                onClick={() => setValue(false)}
              >
                No ✗
              </button>
            </div>
          ) : (
            <div style={{ position: "relative" }}>
              {field.unit && (
                <span style={{
                  position: "absolute", right: 14, top: "50%",
                  transform: "translateY(-50%)", fontSize: 13,
                  color: "var(--gray-400)", pointerEvents: "none",
                }}>
                  {field.unit}
                </span>
              )}
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={formData[field.key] ?? ""}
                onChange={(e) =>
                  setValue(field.type === "number" ? parseFloat(e.target.value) : e.target.value)
                }
                onKeyDown={(e) => { if (e.key === "Enter" && canNext) handleNext(); }}
                autoFocus
                style={{ paddingRight: field.unit ? "50px" : "14px" }}
              />
            </div>
          )}
        </div>

        {/* ── RAG error ────────────────────────────────────────── */}
        {error && (
          <div style={{
            background: "var(--red-light)", border: "1px solid #fca5a5",
            borderRadius: "var(--radius-md)", padding: "12px 16px",
            fontSize: 13, color: "var(--red-dark)", marginBottom: 16,
          }}>
            ❌ {error}
          </div>
        )}

        {/* ── Navigation ───────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 10 }}>
          {formStep > 0 && (
            <button
              className="btn-secondary"
              style={{ flex: "0 0 auto", padding: "13px 20px" }}
              onClick={() => setFormStep((s) => s - 1)}
            >
              ← Back
            </button>
          )}
          <button
            className="btn-primary"
            style={{ flex: 1 }}
            disabled={!canNext || loading}
            onClick={handleNext}
          >
            {loading
              ? <><Spinner /> Checking via RAG…</>
              : isLast ? "Check Eligibility →" : "Next →"}
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: 12 }}>
          <button
            className="btn-ghost"
            style={{ fontSize: 13 }}
            onClick={() => isLast ? onSubmit() : setFormStep((s) => s + 1)}
          >
            Skip this question
          </button>
        </div>
      </div>
    </div>
  );
}
