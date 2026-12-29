"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getResourceMimeType, getResourceValidationError, MAX_RESOURCE_SIZE, RESOURCE_BUCKET } from "@/lib/resources";
import { prepareResource } from "./actions";

export function ResourceUploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [step, setStep] = useState<"idle" | "upload" | "prepare">("idle");
  const pending = step !== "idle";

  function selectFile(selected: File | null) {
    setError("");
    setNotice("");
    setFile(selected);
  }

  async function upload() {
    setError("");
    setNotice("");
    if (!file) return setError("Choisissez un fichier à ajouter.");
    const validationError = await getResourceValidationError(file);
    if (validationError) return setError(validationError);
    setStep("upload");
    let added = false;
    try {
      const supabase = createClient();
      // La base ne renvoie que l'espace du compte connecté.
      const { data: space, error: spaceError } = await supabase.from("spaces").select("id").single();
      if (spaceError) throw spaceError;
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "txt";
      const mimeType = getResourceMimeType(file.name);
      const path = `${space.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from(RESOURCE_BUCKET).upload(path, file, { contentType: mimeType, upsert: false });
      if (uploadError) throw uploadError;

      const { data: resource, error: insertError } = await supabase.from("resources").insert({
        name: file.name.trim(), storage_path: path, mime_type: mimeType,
        size_bytes: file.size,
      }).select("id").single();
      if (insertError) {
        await supabase.storage.from(RESOURCE_BUCKET).remove([path]);
        throw insertError;
      }
      added = true;
      setFile(null);
      setStep("prepare");
      router.refresh();

      const result = await prepareResource(resource.id);
      if (result.ok) setNotice("Document ajouté et prêt à être consulté.");
      else setError(`Document ajouté, mais pas encore prêt. ${result.error}`);
      router.refresh();
    } catch {
      setError(added
        ? "Document ajouté, mais sa préparation a été interrompue. Ouvrez-le pour la relancer."
        : "L’ajout n’a pas abouti. Vérifiez votre connexion puis réessayez.");
    } finally {
      setStep("idle");
    }
  }

  return <section className="upload-card" aria-label="Ajouter un document">
    <div className="upload-mark" aria-hidden="true">↑</div>
    <div className="upload-copy"><strong>Ajoutez un document à votre espace</strong><p>Formats acceptés : TXT, Markdown et PDF texte. Taille maximale : {MAX_RESOURCE_SIZE / 1024 / 1024} Mio. Les PDF scannés ne sont pas pris en charge.</p>
      <label className="file-picker">{file ? "Choisir un autre fichier" : "Choisir un fichier"}<input type="file" accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf" disabled={pending} onChange={(event) => { selectFile(event.target.files?.[0] ?? null); event.target.value = ""; }} /></label>
      {file && <span className="selected-file">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} Mio</span>}
    </div>
    {file && !pending && <button className="button button-secondary" type="button" onClick={() => selectFile(null)}>Annuler</button>}
    <button className="button button-primary upload-submit" type="button" onClick={upload} disabled={pending || !file}>{step === "upload" ? "Ajout en cours…" : step === "prepare" ? "Préparation du document…" : "Ajouter à l’espace"}</button>
    {error && <p className="form-message form-error upload-message" role="alert">{error}</p>}
    {notice && <p className="form-message form-success upload-message" role="status">{notice}</p>}
  </section>;
}
