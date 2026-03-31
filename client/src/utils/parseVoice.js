// src/utils/parseVoice.js
// Parses natural language farmer descriptions (spoken or typed)
// into a structured profile object understood by the eligibility engine.

/**
 * Extract a structured farmer profile from free-form text.
 * Handles English and common Hindi/regional phrasings.
 *
 * @param {string} text - Raw transcript or typed description
 * @returns {Object} Partial farmer profile
 */
export function parseVoice(text) {
  const profile = {};
  const lower = text.toLowerCase();

  // ── Age ─────────────────────────────────────────────────────────
  const ageMatch = lower.match(/(\d+)\s*(?:years?\s*old|saal|sal|age)/);
  if (ageMatch) profile.age = parseInt(ageMatch[1], 10);

  // ── Land size (with unit conversion) ────────────────────────────
  const landMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hectares?|acres?|bigha|guntha)/);
  if (landMatch) {
    let size = parseFloat(landMatch[1]);
    if (lower.includes("acre"))   size *= 0.4047;  // acres  → hectares
    if (lower.includes("bigha"))  size *= 0.2;     // bigha  → hectares (approx.)
    if (lower.includes("guntha")) size *= 0.01012; // guntha → hectares
    profile.landSize = parseFloat(size.toFixed(2));
  }

  // ── Annual income ────────────────────────────────────────────────
  const incomeMatch = lower.match(/(\d+(?:,\d+)*)\s*(?:rupees?|rs\.?|income|earn|per\s*year|annual)/);
  if (incomeMatch) {
    profile.income = parseInt(incomeMatch[1].replace(/,/g, ""), 10);
  }

  // ── Land ownership ───────────────────────────────────────────────
  if (/(?:own|lease|have|possess|cultivat)\s*(?:land|farm|khet|zameen|field)/.test(lower)) {
    profile.landOwner = true;
  }
  if (/(?:no|don'?t|do\s*not)\s*(?:own|have|possess)\s*(?:land|farm|khet)/.test(lower)) {
    profile.landOwner = false;
  }

  // ── Government job ───────────────────────────────────────────────
  if (/(?:government|govt|sarkari|central|state)\s*(?:job|employee|service|servant|officer)/.test(lower)) {
    profile.govtJob = true;
  }
  if (/(?:no|not\s*a?)\s*(?:government|govt|sarkari)\s*(?:job|employee|service)/.test(lower)) {
    profile.govtJob = false;
  }

  // ── Notified crops ───────────────────────────────────────────────
  if (/(?:grow|cultivate|sow|plant|produce|harvest)\s*(?:crop|wheat|rice|paddy|sugarcane|cotton|maize|soybean|notified)/.test(lower)) {
    profile.cropType = true;
  }
  if (/(?:wheat|rice|paddy|sugarcane|cotton|maize|soybean|jowar|bajra|rabi|kharif)/.test(lower)) {
    profile.cropType = true;
  }

  // ── Institutional loan ───────────────────────────────────────────
  if (/(?:kcc|kisan\s*credit|institutional\s*loan|bank\s*loan|crop\s*loan)/.test(lower)) {
    profile.loanee = true;
  }

  // ── Credit history ───────────────────────────────────────────────
  if (/(?:clean|good|no\s*default|clear|regular|timely)\s*(?:credit|repayment|history|loan|record)/.test(lower)) {
    profile.creditHistory = true;
  }
  if (/(?:defaulted|loan\s*default|npa|bad\s*credit)/.test(lower)) {
    profile.creditHistory = false;
  }

  // ── Name (English phrasing) ──────────────────────────────────────
  const nameMatch = text.match(
    /(?:my\s+name\s+is|i\s+am|mera\s+naam|naam\s+hai)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i
  );
  if (nameMatch) profile.name = nameMatch[1].trim();

  return profile;
}
