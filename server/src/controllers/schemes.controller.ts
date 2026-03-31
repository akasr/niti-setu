// Schemes controller — handles all scheme-related endpoints:
// - Fetch all schemes from MongoDB
// - Get chunk count for a specific scheme
// - Upload and ingest a new scheme PDF

import { getSchemesCollection, getChunksCollection } from '../services/mongo.service.js';
import { ingestSingleScheme } from '../services/rag/ingest.js';
import { Request, Response } from 'express';

/**
 * GET /api/schemes
 * Fetch all scheme metadata from MongoDB (excludes embeddings)
 */
export const getAllSchemes = async (_req: Request, res: Response): Promise<void> => {
  try {
    const col = await getSchemesCollection();
    const schemes = await col.find({}, { projection: { _id: 0, embedding: 0 } }).toArray();
    res.json({ schemes });
  } catch (err) {
    console.error('❌ Error fetching schemes:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
};

/**
 * GET /api/schemes/:id/chunks
 * Returns chunk count for a specific scheme
 */
export const getSchemeChunks = async (req: Request, res: Response): Promise<void> => {
  try {
    const col = await getChunksCollection();
    const count = await col.countDocuments({ schemeId: req.params.id });
    res.json({ schemeId: req.params.id, chunkCount: count });
  } catch (err) {
    console.error('❌ Error fetching chunks:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
};

/**
 * POST /api/schemes/upload
 * Upload a PDF + scheme metadata, then trigger ingestion
 * Multipart form data:
 *   file        — the PDF file
 *   id          — scheme id e.g. "pmkisan"
 *   name        — short name e.g. "PM-KISAN"
 *   fullName    — full scheme name
 *   benefit     — benefit string
 *   ministry    — ministry name
 *   applyAt     — where to apply
 *   color       — hex color
 *   light       — light hex color
 *   emoji       — emoji
 */
export const uploadScheme = async (req: Request & { file?: Express.Multer.File }, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No PDF file uploaded' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const meta = {
      id: body.id as string,
      name: body.name as string,
      emoji: (body.emoji as string) || '📄',
      fullName: body.fullName as string,
      benefit: (body.benefit as string) || '',
      installments: (body.installments as string) || '',
      ministry: (body.ministry as string) || '',
      applyAt: (body.applyAt as string) || '',
      color: (body.color as string) || '#16a34a',
      light: (body.light as string) || '#dcfce7',
      dark: (body.dark as string) || '#14532d',
      pdfFile: req.file.originalname,
      updatedAt: new Date(),
    };

    if (!meta.id || !meta.name || !meta.fullName) {
      res.status(400).json({ error: 'id, name, and fullName are required' });
      return;
    }

    // Upsert scheme metadata
    const schemesCol = await getSchemesCollection();
    await schemesCol.updateOne({ id: meta.id }, { $set: meta }, { upsert: true });

    // Respond immediately while ingestion runs in background
    res.json({
      message: 'PDF uploaded. Ingestion starting...',
      schemeId: meta.id,
    });

    // Run ingestion in background (don't await — let response go first)
    const chunksCol = await getChunksCollection();
    ingestSingleScheme(meta, chunksCol)
      .then((count) => console.log(`✅ Ingested ${count} chunks for ${meta.name}`))
      .catch((err) => console.error(`❌ Ingestion failed for ${meta.name}:`, err));
  } catch (err) {
    console.error('❌ Error uploading scheme:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
};
