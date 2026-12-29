"use client";

import { FormEvent, KeyboardEvent, useId, useRef, useState, useTransition } from "react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { getQuestionError, MAX_QUESTION_LENGTH, normalizeQuestion } from "@/lib/assistant";
import { askQuestion } from "./actions";

/** « conversationId » : conversation à poursuivre ; sans elle, la question en ouvre une nouvelle. */
export function QuestionForm({ initialQuestion = "", label = "Votre question", conversationId }: { initialQuestion?: string; label?: string; conversationId?: string }) {
  const router = useRouter();
  const fieldId = useId();
  const [question, setQuestion] = useState(initialQuestion);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  /** Dernière question envoyée sans succès : la renvoyer garde son identifiant, pour ne pas créer de doublon. */
  const attempt = useRef<{ id: string; question: string } | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const asked = normalizeQuestion(question);
    const questionError = getQuestionError(asked);
    setError(questionError ?? "");
    setFailed(false);
    if (questionError) return;

    if (attempt.current?.question !== asked) attempt.current = { id: crypto.randomUUID(), question: asked };
    const { id } = attempt.current;
    startTransition(async () => {
      try {
        const result = await askQuestion(id, asked, conversationId);
        if (result.ok) {
          attempt.current = null;
          setQuestion("");
          if (!conversationId) return router.push(`/assistant/${id}`);
          // Même page : retire une question reprise dans l'adresse, puis affiche le nouvel échange.
          router.replace(`/assistant/${conversationId}`, { scroll: false });
          return router.refresh();
        }
        setError(result.error);
      } catch (caught) {
        unstable_rethrow(caught);
        setError("La réponse n’est pas arrivée. Vérifiez votre connexion puis réessayez.");
      }
      setFailed(true);
    });
  }

  function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return <form className="search-form question-form" onSubmit={submit} noValidate>
    <label htmlFor={fieldId}>{label}</label>
    <div className="search-bar">
      <textarea id={fieldId} rows={2} value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={submitOnEnter} maxLength={MAX_QUESTION_LENGTH} readOnly={pending}
        placeholder={conversationId ? "Exemple : et avant quelle date ?" : "Exemple : quand envoyer mes notes de frais du mois dernier ?"} aria-describedby={`${fieldId}-help`} aria-invalid={error && !failed ? true : undefined} />
      <button className="button button-primary" type="submit" disabled={pending}>{pending ? "En cours…" : failed ? "Réessayer" : "Poser la question"}</button>
    </div>
    <p className="search-help" id={`${fieldId}-help`} role={pending ? "status" : undefined}>{pending ? "Préparation de la réponse…" : `Votre question${conversationId ? ", les derniers échanges" : ""} et les passages utiles de vos documents sont envoyés à Google Gemini.`}</p>
    {error && <p className="form-message form-error" role="alert">{error}</p>}
  </form>;
}
