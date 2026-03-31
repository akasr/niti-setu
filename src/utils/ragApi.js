// src/utils/ragApi.js
// ─────────────────────────────────────────────────────────────────────
// Frontend API client for the Niti-Setu RAG backend.
// Replaces the old hardcoded eligibility.js and aiAdvisor.js.
//
// All eligibility decisions now come from the server which:
//   1. Embeds the farmer profile query
//   2. Does vector search across ingested PDF chunks
//   3. Sends retrieved chunks + profile to Claude
//   4. Returns structured eligibility result with real document citations
// ─────────────────────────────────────────────────────────────────────

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// ── Shared fetch helper ───────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error ${res.status}`);
  }

  return res.json();
}

// ── Check eligibility via RAG ─────────────────────────────────────────
/**
 * Send a farmer profile to the backend RAG pipeline.
 * Returns an array of results — one per scheme — each containing:
 *   { scheme, eligible, confidence, proof[], reasons[],
 *     aiExplanation, retrievedSnippet, chunksUsed }
 *
 * @param {Object} profile - Farmer profile from voice/form
 * @returns {Promise<Array>}
 */
export async function checkEligibilityRAG(profile) {
  const data = await apiFetch("/api/eligibility", {
    method: "POST",
    body:   JSON.stringify({ profile }),
  });
  return data.results;
}

// ── Fetch all schemes from MongoDB ────────────────────────────────────
/**
 * Returns scheme display metadata (name, color, benefit, etc.)
 * Replaces the hardcoded SCHEMES array from data/schemes.js
 *
 * @returns {Promise<Array>}
 */
export async function fetchSchemes() {
  const data = await apiFetch("/api/schemes");
  return data.schemes;
}

// ── Upload a new PDF scheme ───────────────────────────────────────────
/**
 * Upload a PDF + scheme metadata to the backend.
 * Triggers automatic ingestion (embedding + storage).
 *
 * @param {File}   file - PDF file object
 * @param {Object} meta - { id, name, fullName, benefit, ministry, ... }
 * @returns {Promise<Object>}
 */
export async function uploadSchemePDF(file, meta) {
  const formData = new FormData();
  formData.append("file", file);
  Object.entries(meta).forEach(([k, v]) => formData.append(k, v));

  const res = await fetch(`${BASE_URL}/api/schemes/upload`, {
    method: "POST",
    body:   formData,
    // Don't set Content-Type — browser sets it with boundary for multipart
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Upload failed ${res.status}`);
  }

  return res.json();
}

// ── Health check ──────────────────────────────────────────────────────
export async function checkServerHealth() {
  try {
    const data = await apiFetch("/api/health");
    return data.status === "ok";
  } catch {
    return false;
  }
}
