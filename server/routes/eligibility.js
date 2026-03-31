// server/routes/eligibility.js
// POST /api/eligibility
// Accepts a farmer profile, runs the full RAG chain across all schemes,
// and returns structured eligibility results with AI explanations.

import express from "express";
import { runRAGChainAll } from "../rag/ragChain.js";
import { getSchemesCollection } from "../db.js";

const router = express.Router();

// ── POST /api/eligibility ─────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { profile } = req.body;

    if (!profile || typeof profile !== "object") {
      return res.status(400).json({ error: "Missing or invalid profile object" });
    }

    // Fetch scheme metadata from MongoDB
    const schemesCol = await getSchemesCollection();
    const schemes    = await schemesCol.find({}).toArray();

    if (schemes.length === 0) {
      return res.status(503).json({
        error: "No schemes found. Please run: npm run ingest",
      });
    }

    // Run RAG chain across all schemes in parallel
    console.log(`\n🔍 Running RAG chain for profile:`, profile);
    const results = await runRAGChainAll(profile, schemes);
    console.log(`✅ RAG chain complete — ${results.length} results`);

    res.json({ results });
  } catch (err) {
    console.error("❌ Eligibility error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
