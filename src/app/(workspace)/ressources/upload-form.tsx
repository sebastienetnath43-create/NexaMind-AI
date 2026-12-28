"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getResourceValidationError, MAX_RESOURCE_SIZE, RESOURCE_BUCKET } from "@/lib/resources";

export function ResourceUploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function upload() {
    setError("");
    setNotice("");
    if (!file) return setError("Choisissez un fichier à ajouter.");
    const validationError = await getResourceValidationError(file);
    if (validationError) return setError(validationError);
    setPending(true);
    try {
      const supabase = createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) throw new Error("session");
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "txt";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from(RESOURCE_BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from("resources").insert({
        name: file.name.trim(), storage_path: path, mime_type: file.type || "application/octet-stream",
        size_bytes: file.size, status: "processing", created_by: userData.user.id,
      });
      if (insertError) {
        await supabase.storage.from(RESOURCE_BUCKET).remove([path]);
        throw insertError;
      }
      setFile(null);
      setNotice("Document ajouté. Son état est « En cours » jusqu’à la préparation du contenu.");
      router.refresh();
    } catch {
      setError("L’ajout n’a pas abouti. Vérifiez votre connexion puis réessayez.");
    } finally {
      setPending(false);
    }
  }

  return <section className="upload-card" aria-label="Ajouter un document">
    <div className="upload-mark" aria-hidden="true">↑</div>
    <div className="upload-copy"><strong>Ajoutez un document à l’espace commun</strong><p>Formats acceptés : TXT, Markdown et PDF texte. Taille maximale : {MAX_RESOURCE_SIZE / 1024 / 1024} Mio. Les PDF restent en cours de préparation.</p>
      <label className="file-picker">{file ? "Choisir un autre fichier" : "Choisir un fichier"}<input type="file" accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf" onChange={(event) => { setError(""); setNotice(""); setFile(event.target.files?.[0] ?? null); }} /></label>
      {file && <span className="selected-file">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} Mio</span>}
    </div>
    <button className="button button-primary upload-submit" type="button" onClick={upload} disabled={pending || !file}>{pending ? "Ajout en cours…" : "Ajouter à l’espace"}</button>
    {error && <p className="form-message form-error upload-message" role="alert">{error}</p>}
    {notice && <p className="form-message form-success upload-message" role="status">{notice}</p>}
  </section>;
}
