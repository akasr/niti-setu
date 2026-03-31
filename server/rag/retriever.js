// server/rag/retriever.js
// ─────────────────────────────────────────────────────────────────────
// Uses Hugging Face embeddings and MongoDB Atlas for retrieval.
// ─────────────────────────────────────────────────────────────────────

import { getChunksCollection } from "../db.js";
import { HfInference } from '@huggingface/inference';

const hf = new HfInference(process.env.HUGGINGFACE_TOKEN);

// ── Generate Embedding ────────────────────────────────────────────────
async function embedText(text) {
  const embedding = await hf.featureExtraction({
    model: 'sentence-transformers/all-MiniLM-L6-v2',
    inputs: text,
  });
  return Array.from(embedding);
}

export function profileToQuery(profile, schemeName) {
  const parts = [];
  if (profile.landSize !== undefined) parts.push(`land size ${profile.landSize} ha`);
  if (profile.income !== undefined) parts.push(`income ${profile.income} INR`);
  if (profile.govtJob) parts.push(`is government employee`);
  
  return `Eligibility criteria for ${schemeName}. Farmer profile: ${parts.join(", ")}. Identify specific exclusion and inclusion rules.`;
}

export async function retrieveChunks(query, schemeId, topK = 5) {
  try {
    const queryEmbedding = await embedText(query);
    const chunksCol = await getChunksCollection();

    const pipeline = [
      {
        $vectorSearch: {
          index: "vector_index",
          path: "embedding",
          queryVector: queryEmbedding,
          numCandidates: topK * 10,
          limit: topK,
          filter: { schemeId },
        },
      },
      {
        $project: {
          _id: 0,
          schemeId: 1,
          schemeName: 1,
          text: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ];

    return await chunksCol.aggregate(pipeline).toArray();
  } catch (err) {
    console.error("❌ Retrieval failed:", err);
    return [];
  }
}

