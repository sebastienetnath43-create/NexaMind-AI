"use server";

import { ANSWER_INSTRUCTIONS, ANSWER_SCHEMA, buildAnswerInput, getQuestionError, MISSING_ANSWER, normalizeQuestion, readAnswer, type Passage } from "@/lib/assistant";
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
 */
export async function askQuestion(id: string, requested: string): Promise<AskResult> {
  const question = normalizeQuestion(String(requested));
  const questionError = getQuestionError(question);
  // Si la session a expiré, la question revient dans le champ après la connexion.
  const supabase = await requireAuthenticatedClient(questionError ? "/assistant" : `/assistant?question=${encodeURIComponent(question)}`);
  if (!isResourceId(String(id))) return failure(UNAVAILABLE);
  if (questionError) return failure(questionError);

  // La réponse a pu être enregistrée sans que le navigateur la reçoive : ne pas interroger Gemini de nouveau.
  const { data: existing, error: existingError } = await supabase.from("conversations").select("id").eq("id", id).maybeSingle();
  if (existingError) {
    console.error("Conversations indisponibles", existingError.code, existingError.message);
    return failure(UNAVAILABLE);
  }
  if (existing) return { ok: true };

  const usage = await consumeDailyUsage(supabase, "question");
  if (usage === "unavailable") return failure(UNAVAILABLE);
  if (usage === "limit") return failure("Votre limite de questions du jour est atteinte. Vous pourrez en poser d’autres demain ; la recherche reste disponible.");

  try {
    const [vector] = await embedTexts([question], "RETRIEVAL_QUERY");
    const { data, error } = await supabase.rpc("find_question_passages", { question, query_embedding: JSON.stringify(vector), min_similarity: MIN_SIMILARITY });
    if (error) throw error;
    const passages = data as Passage[];

    // Sans passage utile, Gemini n'est pas interrogé : il ne pourrait qu'inventer.
    const answer = passages.length ? readAnswer(await generateJson(ANSWER_INSTRUCTIONS, buildAnswerInput(question, passages), ANSWER_SCHEMA), passages) : null;
    if (answer === "unverified") {
      console.error("Réponse de Gemini avec une citation introuvable");
      return failure("La réponse obtenue contenait une citation introuvable dans vos documents : elle n’est pas affichée. Réessayez, ou reformulez votre question.");
    }

    const { error: saveError } = await supabase.rpc("save_answer", { conversation: id, question, answer: answer?.answer ?? MISSING_ANSWER, sources: answer?.sources ?? [] });
    if (saveError) throw saveError;
    return { ok: true };
  } catch (caught) {
    if (caught instanceof GeminiError) return failure(caught.message);
    console.error("Réponse impossible", caught);
    return failure(UNAVAILABLE);
  }
}
