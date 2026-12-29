import "server-only";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const EMBEDDING_MODEL = "gemini-embedding-001";
/** Doit correspondre à la colonne resource_passages.embedding. */
export const EMBEDDING_SIZE = 768;

/** Échec de Gemini dont le message peut être montré à la personne. */
export class GeminiError extends Error {}

async function callGemini(model: string, method: string, body: unknown): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("GEMINI_API_KEY est absente : les fonctions d’IA sont indisponibles.");
    throw new GeminiError("L’IA n’est pas encore configurée sur le serveur.");
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/${model}:${method}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return await response.json();
  } catch (caught) {
    console.error("Gemini ne répond pas", caught instanceof Error ? caught.name : caught);
    throw new GeminiError("Gemini n’a pas répondu. Réessayez dans un instant.");
  }

  // Le détail de l'erreur reste dans le journal du serveur ; il ne contient pas la clé, envoyée en en-tête.
  console.error("Gemini a refusé la demande", response.status, (await response.text().catch(() => "")).slice(0, 500));
  if (response.status === 429) throw new GeminiError("La limite d’utilisation de Gemini est atteinte pour le moment. Réessayez dans une minute, ou demain si le message revient.");
  throw new GeminiError("Gemini n’a pas pu traiter la demande. Réessayez dans un instant.");
}

/** Calcule un vecteur par texte. Documents et questions utilisent deux types différents, prévus pour être comparés. */
export async function embedTexts(texts: string[], taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const data = await callGemini(EMBEDDING_MODEL, "batchEmbedContents", {
    requests: texts.map((text) => ({
      model: `models/${EMBEDDING_MODEL}`,
      content: { parts: [{ text }] },
      taskType,
      outputDimensionality: EMBEDDING_SIZE,
    })),
  }) as { embeddings?: { values?: number[] }[] };

  const vectors = data.embeddings?.map((embedding) => embedding.values ?? []) ?? [];
  if (vectors.length !== texts.length || vectors.some((values) => values.length !== EMBEDDING_SIZE)) {
    console.error("Réponse de Gemini inattendue", vectors.length, texts.length);
    throw new GeminiError("Gemini a renvoyé une réponse incomplète. Réessayez dans un instant.");
  }
  return vectors;
}
