"use client";

import { useState } from "react";
import { MAX_SUMMARY_SOURCE_LENGTH, type Summary } from "@/lib/summary";
import { summarizeResource } from "./summary-action";
import { useResourceAction } from "./use-resource-action";

export function SummaryCard({ id, name }: { id: string; name: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const { error, pending, run } = useResourceAction();

  function summarize() {
    setCopyStatus("");
    void run(async () => {
      const result = await summarizeResource(id);
      if (result.ok) setSummary(result.summary);
      return result;
    }, () => {});
  }

  async function copy({ overview, points }: Summary) {
    try {
      await navigator.clipboard.writeText([overview, ...points.map((point) => `- ${point}`), `Résumé basé sur : ${name}`].join("\n"));
      setCopyStatus("Résumé copié.");
    } catch {
      setCopyStatus("La copie n’a pas fonctionné. Sélectionnez le texte pour le copier.");
    }
  }

  return <section className="index-card summary-card" aria-labelledby="summary-title">
    <div>
      <h2 id="summary-title">Résumé du document</h2>
      {!summary && <p>Retrouvez l’essentiel en quelques lignes. Le texte du document sera envoyé à Google Gemini.</p>}
    </div>
    <button className={`button ${summary ? "button-secondary" : "button-primary"}`} type="button" onClick={summarize} disabled={pending}>{pending ? "Résumé en cours…" : error ? "Réessayer" : summary ? "Refaire le résumé" : "✦ Résumer ce document"}</button>
    {error && <p className="form-message form-error" role="alert">{error}</p>}
    {/* Toujours présent : un lecteur d'écran n'annonce que les changements d'une zone déjà affichée. */}
    <div className="summary-result" aria-live="polite">{summary && <>
      {/* Texte affiché tel quel : un document ne peut pas y placer de lien. */}
      <p className="summary-text">{summary.overview}</p>
      {summary.points.length > 0 && <ul>{summary.points.map((point, index) => <li key={index}>{point}</li>)}</ul>}
      {summary.partial && <p>Ce document est long : le résumé porte seulement sur ses {MAX_SUMMARY_SOURCE_LENGTH.toLocaleString("fr-FR")} premiers caractères.</p>}
      <p>Résumé basé sur : <strong>{name}</strong>. Il n’est pas enregistré ; vérifiez le document avant d’utiliser une information importante.</p>
      <button className="text-button" type="button" onClick={() => void copy(summary)}>Copier le résumé</button> <span className="muted-note">{copyStatus}</span>
    </>}</div>
  </section>;
}
