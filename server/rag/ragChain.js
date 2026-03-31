// server/rag/ragChain.js
// ─────────────────────────────────────────────────────────────────────
// Full RAG Chain using Gemini-2.5-Flash for reasoning.
// ─────────────────────────────────────────────────────────────────────

import { retrieveChunks, profileToQuery } from "./retriever.js";

const apiKey = ""; // Provided by environment
const modelId = "gemini-2.5-flash-preview-09-2025";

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

export async function runRAGChain(profile, scheme) {
  const query = profileToQuery(profile, scheme.fullName);
  const chunks = await retrieveChunks(query, scheme.id, 6);

  if (!chunks || chunks.length === 0) {
    return {
      eligible: null,
      reasons: [{ label: "Data Missing", msg: "No PDF data found." }],
      aiExplanation: `I haven't processed the documents for ${scheme.name} yet.`
    };
  }

  const context = chunks.map(c => c.text).join("\n\n---\n\n");
  const userQuery = `FARMER: ${JSON.stringify(profile)}\nSCHEME: ${scheme.fullName}\n\nCONTEXT:\n${context}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      generationConfig: { responseMimeType: "application/json" }
    })
  });

  if (!response.ok) throw new Error("Gemini API error");

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  
  try {
    return {
      ...JSON.parse(text),
      chunksUsed: chunks.length,
      topChunkScore: chunks[0]?.score ?? 0
    };
  } catch (e) {
    return { eligible: null, aiExplanation: "Error parsing advisor response." };
  }
}

export async function runRAGChainAll(profile, schemes) {
  const results = await Promise.allSettled(schemes.map(s => runRAGChain(profile, s)));
  return results.map((res, i) => ({
    scheme: schemes[i],
    ...(res.status === "fulfilled" ? res.value : { eligible: null, aiExplanation: "Advisory failed." })
  }));
}