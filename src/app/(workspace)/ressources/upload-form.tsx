"use client";

import { type DragEvent, useRef, useState } from "react";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getResourceMimeType, getResourceValidationError, MAX_RESOURCE_SIZE, RESOURCE_BUCKET } from "@/lib/resources";
import type { Folder } from "@/lib/folders";
import { prepareResource } from "./actions";
import { getIndexingLabel, indexDocument } from "./index-document";

/** « folder » : dossier ouvert, où le document ajouté est rangé. */
export function ResourceUploadForm({ folder }: { folder: Folder | null }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [step, setStep] = useState<"idle" | "upload" | "prepare" | "index">("idle");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const selection = useRef(0);
  const pending = step !== "idle";

  async function selectFile(selected: File | null) {
    const current = ++selection.current;
    setError("");
    setNotice("");
    setFile(null);
    if (!selected) return;
    const validationError = await getResourceValidationError(selected);
    // Un autre fichier a pu être choisi pendant la lecture de celui-ci.
    if (current !== selection.current) return;
    if (validationError) setError(`« ${selected.name} » : ${validationError}`);
    else setFile(selected);
  }

  function dragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = pending ? "none" : "copy";
    setDragging(!pending);
  }

  function dragLeave(event: DragEvent) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  }

  function drop(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    // Sans cela, le navigateur quitte la page pour ouvrir le fichier.
    event.preventDefault();
    setDragging(false);
    if (pending) return;
    const { files } = event.dataTransfer;
    if (files.length > 1) {
      void selectFile(null);
      setError("Déposez un seul fichier à la fois.");
    } else void selectFile(files[0] ?? null);
  }

  async function upload() {
    setError("");
    setNotice("");
    if (!file) return setError("Choisissez un fichier à ajouter.");
    setStep("upload");
    let added = false;
    try {
      const supabase = createClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (isAuthRetryableFetchError(sessionError)) throw sessionError;
      if (!session) return router.push("/connexion?next=/ressources");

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
        size_bytes: file.size, folder_id: folder?.id ?? null,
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
      if (!result.ok) {
        setError(`Document ajouté, mais pas encore prêt. ${result.error}`);
        return router.refresh();
      }
      setRemaining(null);
      setStep("index");
      router.refresh();

      const indexing = await indexDocument(resource.id, setRemaining);
      if (indexing.ok) setNotice("Document ajouté et prêt pour la recherche.");
      else setError(`Document ajouté et trouvable par ses mots, mais pas encore par le sens. ${indexing.error} Ouvrez-le pour relancer l’indexation.`);
      router.refresh();
    } catch {
      setError(added
        ? "Document ajouté, mais sa préparation a été interrompue. Ouvrez-le pour la relancer."
        : "L’ajout n’a pas abouti. Vérifiez votre connexion puis réessayez.");
    } finally {
      setStep("idle");
    }
  }

  return <section className={dragging ? "upload-card upload-card-active" : "upload-card"} aria-label="Ajouter un document" onDragEnter={dragOver} onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop}>
    <div className="upload-mark" aria-hidden="true">↑</div>
    <div className="upload-copy"><strong>{dragging ? "Relâchez pour choisir ce fichier" : "Déposez un document ici, ou choisissez un fichier"}</strong><p>Formats acceptés : TXT, Markdown et PDF texte. Taille maximale : {MAX_RESOURCE_SIZE / 1024 / 1024} Mio. Les PDF scannés ne sont pas pris en charge. Le texte est envoyé à Google Gemini pour la recherche par le sens : n’ajoutez pas de document confidentiel.</p>
      <label className="file-picker">{file ? "Choisir un autre fichier" : "Choisir un fichier"}<input type="file" accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf" disabled={pending} onChange={(event) => { void selectFile(event.target.files?.[0] ?? null); event.target.value = ""; }} /></label>
      {folder && <p>Le document sera rangé dans « {folder.name} ».</p>}
      {file && <span className="selected-file">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} Mio</span>}
    </div>
    {file && !pending && <button className="button button-secondary" type="button" onClick={() => void selectFile(null)}>Annuler</button>}
    <button className="button button-primary upload-submit" type="button" onClick={upload} disabled={pending || !file}>{step === "upload" ? "Ajout en cours…" : step === "prepare" ? "Préparation du document…" : step === "index" ? getIndexingLabel(remaining) : "Ajouter à l’espace"}</button>
    {error && <p className="form-message form-error upload-message" role="alert">{error}</p>}
    {notice && <p className="form-message form-success upload-message" role="status">{notice}</p>}
  </section>;
}
