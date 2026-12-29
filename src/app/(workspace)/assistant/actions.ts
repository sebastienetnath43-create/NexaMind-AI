"use server";

import { ANSWER_INSTRUCTIONS, ANSWER_SCHEMA, buildAnswerInput, CONTEXT_EXCHANGES, getQuestionError, getSearchTexts, mergePassages, MISSING_ANSWER, normalizeQuestion, readAnswer, toExchanges, type Passage } from "@/lib/assistant";
import { embedTexts, GeminiError, generateJson } from "@/lib/gemini";
import { isResourceId } from "@/lib/resources";
import { MIN_SIMILARITY } from "@/lib/search";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { consumeDailyUsage } from "@/lib/usage";

export type AskResult = { ok: true } | { ok: false; error: string };

const UNAVAILABLE = "La réponse n’a pas pu être préparée. Réessayez dans un instant.";

function failure(error: string) {
  return { ok: false as const, error };
}

/**
 * Répond à une question à partir des documents du compte, puis enregistre l'échange sous l'identifiant
 * choisi par le navigateur. Un échec n'enregistre rien ; réessayer avec le même identifiant ne crée pas de doublon.
 * Sans « conversationId », la question ouvre une conversation qui porte le même identifiant.
 */
export async function askQuestion(id: string, requested: string, conversationId = id): Promise<AskResult> {
  const question = normalizeQuestion(String(requested));
  const questionError = getQuestionError(question);
  // Si la session a expiré, la question revient dans le champ après la connexion.
  const valid = isResourceId(String(id)) && isResourceId(String(conversationId));
  const page = valid && conversationId !== id ? `/assistant/${conversationId}` : "/assistant";
  const supabase = await requireAuthenticatedClient(questionError ? page : `${page}?question=${encodeURIComponent(question)}`);
  if (!valid) return failure(UNAVAILABLE);
  if (questionError) return failure(questionError);

  // La réponse a pu être enregistrée sans que le navigateur la reçoive : ne pas interroger Gemini de nouveau.
  const [existing, recent] = await Promise.all([
    supabase.from("messages").select("id").eq("id", id).maybeSingle(),
    supabase.from("messages").select("role,content").eq("conversation_id", conversationId).order("position", { ascending: false }).limit(CONTEXT_EXCHANGES * 2),
  ]);
  const readError = existing.error ?? recent.error;
  if (readError) {
    console.error("Conversations indisponibles", readError.code, readError.message);
    return failure(UNAVAILABLE);
  }
  if (existing.data) return { ok: true };
  const history = toExchanges(recent.data ?? []);

  const usage = await consumeDailyUsage(supabase, "question");
  if (usage === "unavailable") return failure(UNAVAILABLE);
  if (usage === "limit") return failure("Votre limite de questions du jour est atteinte. Vous pourrez en poser d’autres demain ; la recherche reste disponible.");

  try {
    const texts = getSearchTexts(question, history);
    const vectors = await embedTexts(texts, "RETRIEVAL_QUERY");
    const passages = mergePassages(await Promise.all(texts.map(async (text, index) => {
      const { data, error } = await supabase.rpc("find_question_passages", { question: text, query_embedding: JSON.stringify(vectors[index]), min_similarity: MIN_SIMILARITY });
      if (error) throw error;
      return data as Passage[];
    })));

    // Sans passage utile, Gemini n'est pas interrogé : il ne pourrait qu'inventer.
    const answer = passages.length ? readAnswer(await generateJson(ANSWER_INSTRUCTIONS, buildAnswerInput(question, passages, history), ANSWER_SCHEMA), passages, question) : null;
    if (answer === "unverified") {
      console.error("Réponse de Gemini avec une citation ou un nombre introuvable");
      return failure("La réponse obtenue contenait une citation ou un nombre introuvable dans vos documents : elle n’est pas affichée. Réessayez, ou reformulez votre question.");
    }

    const { error: saveError } = await supabase.rpc("save_exchange", { conversation: conversationId, exchange: id, question, answer: answer?.answer ?? MISSING_ANSWER, sources: answer?.sources ?? [] });
    if (saveError) throw saveError;
    return { ok: true };
  } catch (caught) {
    if (caught instanceof GeminiError) return failure(caught.message);
    console.error("Réponse impossible", caught);
    return failure(UNAVAILABLE);
  }
}
