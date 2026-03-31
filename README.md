# Niti-Setu 🌾
### RAG-Powered Government Scheme Eligibility Engine

Eligibility decisions are made by retrieving relevant chunks from real
official government PDFs and sending them to Claude AI — not from
hardcoded rules. Every result includes a direct citation from the document.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                         │
│  HomeScreen → VoiceScreen / FormScreen → ResultsScreen → Detail │
└───────────────────────┬─────────────────────────────────────────┘
                        │  POST /api/eligibility { profile }
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js / Express)                   │
│                                                                  │
│  1. profileToQuery()   → natural language query from profile     │
│  2. embedQuery()       → Google Gemini embedding-001             │
│  3. $vectorSearch      → MongoDB Atlas finds top-5 chunks        │
│  4. runRAGChain()      → Claude reads chunks + reasons           │
│  5. Returns JSON       → { eligible, proof, reasons, citation }  │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                   MONGODB ATLAS                                  │
│   Collection: chunks   (text + 1536-dim embedding vectors)      │
│   Collection: schemes  (display metadata)                        │
│   Index: vector_index  (cosine similarity search)               │
└─────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
nitisetu/
├── server/                     ← RAG Backend (Node.js)
│   ├── index.js                   Express server entry point
│   ├── db.js                      MongoDB connection
│   ├── package.json
│   ├── .env.example               Copy to .env and fill in keys
│   ├── pdfs/                      ← Drop your PDF files here
│   │   ├── pmkisan.pdf
│   │   ├── pmfby.pdf
│   │   └── kcc.pdf
│   ├── rag/
│   │   ├── ingest.js              PDF → chunks → embeddings → MongoDB
│   │   ├── retriever.js           Query embedding + vector search
│   │   └── ragChain.js            Assemble context + call Claude
│   ├── routes/
│   │   ├── eligibility.js         POST /api/eligibility
│   │   └── schemes.js             GET/POST /api/schemes
│   └── middleware/
│       └── errorHandler.js
│
└──Client──
    ├──src/                        ← Frontend (React)
    ├── App.jsx                    Router + state (uses RAG API)
    ├── utils/
    │   ├── ragApi.js              API client for backend
    │   └── parseVoice.js          NLP parser for voice/text input
    ├── data/
    │   └── fields.js              Form fields + voice chips
    ├── hooks/
    │   ├── useVoice.js            Web Speech API hook
    │   └── useParticles.js
    ├── components/
    │   ├── layout/                Header, ParticleBackground
    │   ├── ui/                    Spinner, AnimatedNumber, etc.
    │   └── screens/               All 5 screen components
    └── styles/
        └── global.css             Design tokens + animations
```

---

## Setup Guide

### Step 1 — MongoDB Atlas

1. Create a free cluster at https://cloud.mongodb.com
2. Create a database named **nitisetu**
3. Enable **Atlas Vector Search** on your cluster
4. Create a **Search Index** on the `chunks` collection:

   - Index name: `vector_index`
   - JSON config:
   ```json
   {
     "fields": [
       {
         "type": "vector",
         "path": "embedding",
         "numDimensions": 1536,
         "similarity": "cosine"
       },
       {
         "type": "filter",
         "path": "schemeId"
       }
     ]
   }
   ```
5. Copy your connection string for the `.env` file

---

### Step 2 — Environment Variables

```bash
cd server
cp .env.example .env
```

Fill in `.env`:
```
ANTHROPIC_API_KEY=sk-ant-...     # from console.anthropic.com
GOOGLE_API_KEY=...               # from aistudio.google.com/app/apikey (for embeddings)
MONGODB_URI=mongodb+srv://...    # from MongoDB Atlas
PORT=5000
```

---

### Step 3 — Add PDFs

Download official scheme PDFs and place them in `server/pdfs/`:

| File name      | Scheme  | Official source |
|----------------|---------|-----------------|
| `pmkisan.pdf`  | PM-KISAN | pmkisan.gov.in  |
| `pmfby.pdf`    | PMFBY   | pmfby.gov.in    |
| `kcc.pdf`      | KCC     | nabard.org      |

---

### Step 4 — Ingest PDFs

```bash
cd server
npm install
npm run ingest
```

This will:
- Extract text from each PDF
- Split into 500-word chunks with 100-word overlap
- Generate embeddings via Google Gemini
- Store everything in MongoDB Atlas
- Upsert scheme metadata

Expected output:
```
📄 Ingesting PM-KISAN from pmkisan.pdf...
   42 chunks created
   ✅ 42 chunks stored for PM-KISAN
🎉 Done — 127 total chunks stored
```

---

### Step 5 — Start the Server

```bash
cd server
npm start
# or for development with auto-reload:
npm run dev
```

Server starts at http://localhost:5000

---

### Step 6 — Start the Frontend

```bash
# In the root nitisetu/ directory:
npm install
npm start
```

Frontend starts at http://localhost:3000

---

## How RAG Works (step by step)

When a farmer submits their profile:

```
1. profileToQuery()
   { age: 45, landSize: 1.2, income: 90000, landOwner: true }
   → "Eligibility criteria for PM-KISAN. Farmer age 45 years.
      Owns 1.2 hectares. Annual income ₹90,000..."

2. embedQuery()
   → [0.023, -0.041, 0.187, ...] (1536-dimensional vector)

3. MongoDB $vectorSearch
   → Top 5 chunks from the PM-KISAN PDF most similar to the query
   e.g. "Section 4: Eligible farmer families shall be those who
         are land holding cultivators with a combined holding
         of up to 2 hectares..."

4. Claude AI receives:
   - The 5 retrieved PDF chunks as context
   - The farmer profile
   - Instructions to reason about eligibility from the documents

5. Claude returns structured JSON:
   {
     "eligible": true,
     "confidence": "high",
     "proof": [{ "label": "Land ≤ 2 ha", "msg": "...", "citation": "Section 4.1" }],
     "reasons": [],
     "aiExplanation": "Based on the official PM-KISAN guidelines...",
     "retrievedSnippet": "land holding cultivators with a combined holding of up to 2 hectares"
   }
```

---

## API Reference

### `POST /api/eligibility`
```json
// Request
{ "profile": { "age": 45, "landSize": 1.2, "landOwner": true, "income": 90000 } }

// Response
{
  "results": [
    {
      "scheme": { "id": "pmkisan", "name": "PM-KISAN", ... },
      "eligible": true,
      "confidence": "high",
      "proof": [{ "label": "Land Ownership", "msg": "...", "citation": "Sec 4.1" }],
      "reasons": [],
      "aiExplanation": "You are eligible for PM-KISAN...",
      "retrievedSnippet": "...",
      "chunksUsed": 5,
      "topChunkScore": 0.92
    }
  ]
}
```

### `GET /api/schemes`
Returns all scheme metadata from MongoDB.

### `POST /api/schemes/upload`
Upload a new PDF scheme (multipart/form-data).
Triggers automatic ingestion.

### `GET /api/health`
Returns `{ "status": "ok" }`.

---

## Adding a New Scheme

1. Get the official PDF and put it in `server/pdfs/newscheme.pdf`
2. Add metadata to `SCHEME_METADATA` in `server/rag/ingest.js`
3. Run `npm run ingest` — done. No code changes needed in the frontend.

Or use the upload API:
```bash
curl -X POST http://localhost:5000/api/schemes/upload \
  -F "file=@newscheme.pdf" \
  -F "id=newscheme" \
  -F "name=New Scheme" \
  -F "fullName=Full Scheme Name" \
  -F "benefit=₹X per year" \
  -F "ministry=Ministry Name"
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, CSS Custom Properties |
| Voice | Web Speech API |
| Backend | Node.js, Express |
| Embeddings | Google Gemini embedding-001 |
| Vector DB | MongoDB Atlas Vector Search |
| LLM | Anthropic Claude (claude-sonnet-4) |
| PDF parsing | pdf-parse |
