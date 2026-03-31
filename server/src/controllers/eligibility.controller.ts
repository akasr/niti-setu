// Accepts a farmer profile, runs the full RAG chain across all schemes,
// and returns structured eligibility results with AI explanations.

import { runRAGChainAll } from '../services/rag/ragChain.js';
import { getSchemesCollection } from '../services/mongo.service.js';
import { Request, Response } from 'express';

export const checkEligibility = async (req: Request, res: Response): Promise<void> => {
  try {
    const { profile } = req.body as { profile?: unknown };

    if (!profile || typeof profile !== 'object') {
      res.status(400).json({ error: 'Missing or invalid profile object' });
      return;
    }

    // Fetch scheme metadata from MongoDB
    const schemesCol = await getSchemesCollection();
    const schemes = await schemesCol.find({}).toArray();

    if (schemes.length === 0) {
      res.status(503).json({
        error: 'No schemes found. Please run: npm run ingest',
      });
      return;
    }

    // Run RAG chain across all schemes in parallel
    console.log(`\n🔍 Running RAG chain for profile:`, profile);
    // @ts-expect-error - profile and schemes are from runtime request body
    const results = await runRAGChainAll(profile, schemes);
    console.log(`✅ RAG chain complete — ${results.length} results`);

    res.json({ results });
  } catch (err) {
    console.error('❌ Eligibility error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
};
