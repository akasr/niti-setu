// server/rag/ragChain.js
// ─────────────────────────────────────────────────────────────────────
// Full RAG Chain using Google Gemini for reasoning.
// ─────────────────────────────────────────────────────────────────────

import { GoogleGenerativeAI } from '@google/generative-ai';
import { retrieveChunks, profileToQuery } from './retriever.service.js';
import { GOOGLE_API_KEY, MODEL_NAME } from '../../utils/config.js';
import { Profile } from '../../models/profile.model.js';
import { Scheme } from '../../models/schemaRule.model.js';

if (!GOOGLE_API_KEY) {
  throw new Error('Google API key is required for RAG chain.');
}
if (!MODEL_NAME) {
  throw new Error('Model name is required for RAG chain.');
}


const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: MODEL_NAME });

const SYSTEM_PROMPT = `You are "Niti-Setu AI", an expert on Indian government schemes for farmers.
Determine eligibility based ONLY on provided PDF excerpts.

FORMAT: Respond with a valid JSON object:
{
  "eligible": boolean,
  "confidence": "high" | "medium" | "low",
  "proof": [{ "label": "string", "msg": "string", "citation": "string" }],
  "reasons": [{ "label": "string", "msg": "string", "citation": "string" }],
  "aiExplanation": "A friendly 2-3 sentence summary for the farmer.",
  "retrievedSnippet": "A single direct quote from the text that supports the decision."
}`;

export async function runRAGChain(profile: Profile, scheme: Scheme) {
  const query = profileToQuery(profile, scheme.fullName);
  const chunks = await retrieveChunks(query, scheme.id, 6);

  if (!chunks || chunks.length === 0) {
    return {
      eligible: null,
      reasons: [{ label: 'Data Missing', msg: 'No PDF data found.' }],
      aiExplanation: `I haven't processed the documents for ${scheme.name} yet.`,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const context = chunks.map((c) => c.text).join('\n\n---\n\n');
  const userPrompt = `FARMER PROFILE: ${JSON.stringify(profile)}
SCHEME: ${scheme.fullName}

CONTEXT FROM OFFICIAL DOCUMENTS:
${context}

Analyze the farmer against the scheme criteria. Respond ONLY in the requested JSON format.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: { responseMimeType: 'application/json' },
    });

    const text = result.response.text();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return {
      ...JSON.parse(text),
      chunksUsed: chunks.length,
      topChunkScore: chunks[0]?.score as number ?? 0,
    };
  } catch (error) {
    console.error('❌ Gemini reasoning failed:', error);
    return {
      eligible: null,
      aiExplanation: 'I encountered an error while analyzing your eligibility. Please try again later.',
    };
  }
}

export async function runRAGChainAll(profile: Profile, schemes: Scheme[]) {
  const results = await Promise.allSettled(schemes.map((s) => runRAGChain(profile, s)));
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return results.map((res, i) => ({
    scheme: schemes[i],
    ...(res.status === 'fulfilled' ? res.value : { eligible: null, aiExplanation: 'Advisory failed.' }),
  }));
}
