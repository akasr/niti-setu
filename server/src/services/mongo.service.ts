import { type Collection, type Db, type Document, MongoClient } from 'mongodb';
// import type { DbRefreshToken, DbUser } from '../models/auth.model.js';
import { MONGO_URI } from '../utils/config.js';

if (!MONGO_URI) {
  throw new Error('MONGO_URI is not defined in environment variables');
}

const client = new MongoClient(MONGO_URI);
let db: Db | null = null;

export async function connectDB() {
  if (db) return db;
  await client.connect();
  db = client.db('nitisetu');

  // await db.collection('users').createIndex({ email: 1 }, { unique: true });
  // await db.collection('refresh_tokens').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  // await db.collection('refresh_tokens').createIndex({ userId: 1, revokedAt: 1 });

  console.log('✅ Connected to MongoDB Atlas');
  return db;
}

export async function getChunksCollection() {
  const database = await connectDB();
  return database.collection<Document>('chunks');
}

export async function getSchemesCollection() {
  const database = await connectDB();
  return database.collection<Document>('schemes');
}

// export async function getUsersCollection(): Promise<Collection<DbUser>> {
//   const database = await connectDB();
//   return database.collection<DbUser>('users');
// }

// export async function getProfilesCollection(): Promise<Collection<Document>> {
//   const database = await connectDB();
//   return database.collection<Document>('profiles');
// }

// export async function getRefreshTokensCollection(): Promise<Collection<DbRefreshToken>> {
//   const database = await connectDB();
//   return database.collection<DbRefreshToken>('refresh_tokens');
// }

// ── Atlas Vector Search Index Definition ───────────────────────────
// IMPORTANT: Updated numDimensions to 384 to match local all-MiniLM-L6-v2
// Run this ONCE in MongoDB Atlas UI → Search → Create Index
// Collection: chunks   Index name: vector_index
//
// {
//   "fields": [
//     {
//       "type": "vector",
//       "path": "embedding",
//       "numDimensions": 384,
//       "similarity": "cosine"
//     },
//     {
//       "type": "filter",
//       "path": "schemeId"
//     }
//   ]
// }
