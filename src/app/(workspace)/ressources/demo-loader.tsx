"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_FILES } from "@/lib/demo";
import { prepareResource, type ActionResult } from "./actions";
import { addDemoDocument } from "./demo-action";
import { indexDocument } from "./index-document";
import { useNotice } from "./notice";
import { useResourceAction } from "./use-resource-action";

/** « files » : documents fictifs absents ou pas encore prêts. Les autres ne sont pas touchés. */
export function DemoLoader({ files }: { files: string[] }) {
  const router = useRouter();
  const notify = useNotice();
  const [progress, setProgress] = useState("");
  const { error, pending, run } = useResourceAction();
  const started = files.length < DEMO_FILES.length;

  async function load(): Promise<ActionResult> {
    for (const [index, file] of files.entries()) {
      setProgress(`Document ${index + 1} sur ${files.length}…`);
      const added = await addDemoDocument(file);
      if (!added.ok) return added;
      const prepared = await prepareResource(added.id);
      if (!prepared.ok) return prepared;
      const indexed = await indexDocument(added.id, () => {});
      if (!indexed.ok) return indexed;
    }
    return { ok: true };
  }

  async function start() {
    await run(load, () => notify("La démonstration est prête : cinq documents fictifs sont dans votre espace."));
    // Même après un échec, une partie des documents a pu être ajoutée.
    router.refresh();
  }

  return <section className="index-card" aria-labelledby="demo-title">
    <div><h2 id="demo-title">{started ? "Terminer la démonstration" : "Essayer avec des exemples"}</h2><p>{started
      ? `Il reste ${files.length} document${files.length === 1 ? "" : "s"} fictif${files.length === 1 ? "" : "s"} à ajouter ou à préparer.`
      : "Ajoutez cinq courts documents fictifs, sans donnée réelle, pour découvrir la recherche et l’assistant. Vous pourrez les retirer."}</p></div>
    <div className="index-action">
      <button className="button button-secondary" type="button" onClick={start} disabled={pending}>{pending ? progress : error ? "Réessayer" : started ? "Terminer" : "Charger la démonstration"}</button>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
    </div>
  </section>;
}
