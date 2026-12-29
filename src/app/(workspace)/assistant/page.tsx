import Link from "next/link";
import { MAX_QUESTION_LENGTH } from "@/lib/assistant";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { QuestionForm } from "./question-form";

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ question?: string | string[] }> }) {
  const { question } = await searchParams;
  const requested = Array.from((Array.isArray(question) ? question[0] : question) ?? "").slice(0, MAX_QUESTION_LENGTH).join("");
  await requireAuthenticatedClient(requested ? `/assistant?question=${encodeURIComponent(requested)}` : "/assistant");
  return <>
    <p className="eyebrow">Votre espace privé</p>
    <h1>Assistant documentaire</h1>
    <p className="workspace-lead">Posez une question : la réponse s’appuie seulement sur vos documents et montre ses sources.</p>
    <QuestionForm key={requested} initialQuestion={requested} />
    <p className="search-links"><Link href="/ressources">Voir les documents utilisés par l’assistant →</Link></p>
    <p className="search-links"><Link href="/historique">Retrouver une conversation →</Link></p>
  </>;
}
