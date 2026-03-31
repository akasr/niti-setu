// Schemes router — defines routes for scheme management:
// GET  /api/schemes          — fetch all scheme metadata from MongoDB
// GET  /api/schemes/:id/chunks — get chunk count for a scheme
// POST /api/schemes/upload   — upload a new PDF and trigger ingestion

import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAllSchemes, getSchemeChunks, uploadScheme } from '../controllers/schemes.controller.js';
import { authenticateToken, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PDF_DIR = path.join(__dirname, '../pdfs');

// ── Multer middleware — store uploaded PDFs in server/pdfs/ ────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, PDF_DIR),
  filename: (_req, file, cb) => cb(null, file.originalname),
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  },
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

// ── Routes ────────────────────────────────────────────────────────────
router.get('/', getAllSchemes);
router.get('/:id/chunks', authenticateToken, getSchemeChunks);
router.post('/upload', authenticateToken, requireRole('admin'), upload.single('file'), uploadScheme);

export default router;
