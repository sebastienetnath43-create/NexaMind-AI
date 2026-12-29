"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getResourceValidationError, RESOURCE_ACCEPT } from "@/lib/resources";
import { useNotice } from "./notice";
import { replaceResourceFile } from "./replace-action";
import { uploadFile } from "./upload-file";
import { useResourceAction } from "./use-resource-action";

export function ReplaceButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const notify = useNotice();
  const fieldId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const selection = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const { error, setError, pending, run } = useResourceAction();

  function open() {
    void selectFile(null);
    dialog.current?.showModal();
  }

  async function selectFile(selected: File | null) {
    const current = ++selection.current;
    setError("");
    setFile(null);
    if (!selected) return;
    const validationError = await getResourceValidationError(selected);
    // Un autre fichier a pu être choisi pendant la lecture de celui-ci.
    if (current !== selection.current) return;
    if (validationError) setError(`« ${selected.name} » : ${validationError}`);
    else setFile(selected);
  }

  function replace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    let expired = false;
    void run(async () => {
      const uploaded = await uploadFile(file);
      if (uploaded) return replaceResourceFile(id, uploaded.path);
      expired = true;
      return { ok: true };
    }, () => {
      dialog.current?.close();
      if (expired) return router.push(`/connexion?next=/ressources/${id}`);
      notify(`« ${name} » a été mis à jour.`);
      router.refresh();
    });
  }

  return <>
    <button className="text-button" type="button" onClick={open} aria-label={`Mettre à jour ${name}`}>Mettre à jour</button>
    <dialog className="dialog" ref={dialog} aria-labelledby={`${fieldId}-replace`} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <form onSubmit={replace}>
        <h2 id={`${fieldId}-replace`}>Mettre à jour le document</h2>
        <p>Choisissez la nouvelle version de « {name} ». Son nom et son dossier sont conservés ; l’ancien fichier est supprimé définitivement. Vos anciennes recherches gardent leurs extraits.</p>
        <p><label className="file-picker">{file ? "Choisir un autre fichier" : "Choisir un fichier"}<input type="file" accept={RESOURCE_ACCEPT} disabled={pending} onChange={(event) => { void selectFile(event.target.files?.[0] ?? null); event.target.value = ""; }} /></label>
          {file && <span className="selected-file">{file.name} · {(file.size / (1024 * 1024)).toFixed(2)} Mio</span>}</p>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={() => dialog.current?.close()} disabled={pending}>Annuler</button>
          <button className="button button-primary" type="submit" disabled={pending || !file}>{pending ? "Mise à jour en cours…" : "Remplacer le fichier"}</button>
        </div>
      </form>
    </dialog>
  </>;
}
