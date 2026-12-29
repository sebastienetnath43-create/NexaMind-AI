import Link from "next/link";
import { notFound } from "next/navigation";
import { CONTEXT_EXCHANGES, MAX_QUESTION_LENGTH } from "@/lib/assistant";
import { isResourceId } from "@/lib/resources";
import { formatSearchDate } from "@/lib/search";
import { requireAuthenticatedClient } from "@/lib/supabase/server";
import { QuestionForm } from "../question-form";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  message_sources: { position: number; /** Vide quand le document a été retiré. */ resource_id: string | null; resource_name: string; excerpt: string }[];
};

function AssistantMessage({ message }: { message: Message }) {
  const sources = message.message_sources;
  // Le texte est affiché tel quel, sans Markdown ni lien : un document ne peut pas y placer d'adresse cliquable.
  return <article className="answer" aria-label="Réponse de l’assistant">
    <p className="answer-label"><span aria-hidden="true">✦</span> NexaMind AI</p>
    <p className="answer-text">{message.content}</p>
    {sources.length === 0 ? <div className="answer-missing">
      <p>Essayez avec d’autres mots, ou ajoutez un document qui en parle. Seuls les documents à l’état « Prêt » sont entièrement utilisés.</p>
      <Link className="button button-secondary" href="/ressources">Ajouter un document</Link>
    </div> : <section className="answer-sources" aria-label="Sources utilisées">
      <h2>Sources utilisées ({sources.length})</h2>
      <ul>{sources.map((source) => <li key={source.position}>
        <strong>{source.resource_name}</strong>
        <blockquote>« {source.excerpt} »</blockquote>
        {source.resource_id ? <Link href={`/ressources/${source.resource_id}`} aria-label={`Ouvrir ${source.resource_name}`}>Ouvrir le document →</Link> : <span className="resource-status status-failed">Document retiré, indisponible</span>}
      </li>)}</ul>
    </section>}
  </article>;
}

export default async function ConversationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ question?: string | string[] }> }) {
  const [{ id }, { question }] = await Promise.all([params, searchParams]);
  // Question complémentaire gardée quand la session a expiré.
  const requested = Array.from((Array.isArray(question) ? question[0] : question) ?? "").slice(0, MAX_QUESTION_LENGTH).join("");
  const supabase = await requireAuthenticatedClient(`/assistant/${encodeURIComponent(id)}${requested ? `?question=${encodeURIComponent(requested)}` : ""}`);
  if (!isResourceId(id)) notFound();
  const { data, error } = await supabase.from("conversations")
    .select("id,messages(id,role,content,created_at,message_sources(position,resource_id,resource_name,excerpt))")
    .eq("id", id).order("position", { referencedTable: "messages" }).order("position", { referencedTable: "messages.message_sources" }).maybeSingle();
  if (error) return <section className="state-card"><p role="alert">Cette conversation n’a pas pu être chargée.</p><a className="button button-secondary" href={`/assistant/${id}`}>Réessayer</a></section>;
  if (!data) notFound();

  return <>
    <Link className="back-link" href="/historique">← Votre historique</Link>
    <h1>Assistant documentaire</h1>
    <div className="thread" aria-live="polite">{(data.messages as Message[]).map((message) => message.role === "assistant" ? <AssistantMessage key={message.id} message={message} />
      : <div className="question" key={message.id}><p>{message.content}</p><small>Vous · {formatSearchDate(message.created_at)}</small></div>)}
    </div>
    <p className="muted-note">Vérifiez les sources avant d’utiliser une réponse importante.</p>
    <QuestionForm key={`${id} ${requested}`} conversationId={id} initialQuestion={requested} label="Poursuivre la conversation" />
    <p className="muted-note">L’assistant tient compte des {CONTEXT_EXCHANGES} derniers échanges de cette conversation.</p>
    <p className="search-links"><Link href="/assistant">Commencer une nouvelle conversation →</Link></p>
  </>;
}
