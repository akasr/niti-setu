// server/db.js
// MongoDB connection singleton.
// Exports the two collections used by the RAG pipeline:
//   - chunks     : stores PDF text chunks + their vector embeddings
//   - schemes    : stores scheme metadata (display info, colors, etc.)

import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);
let db;

export async function connectDB() {
  if (db) return db;
  await client.connect();
  db = client.db("nitisetu");
  console.log("✅ Connected to MongoDB Atlas");
  return db;
}

export async function getChunksCollection() {
  const database = await connectDB();
  return database.collection("chunks");
}

export async function getSchemesCollection() {
  const database = await connectDB();
  return database.collection("schemes");
}

// ── Atlas Vector Search Index Definition ───────────────────────────
// IMPORTANT: Updated numDimensions to 768 to match Gemini's text-embedding-004
// Run this ONCE in MongoDB Atlas UI → Search → Create Index
// Collection: chunks   Index name: vector_index
//
// {
//   "fields": [
//     {
//       "type": "vector",
//       "path": "embedding",
//       "numDimensions": 768,
//       "similarity": "cosine"
//     },
//     {
//       "type": "filter",
//       "path": "schemeId"
//     }
//   ]
// }