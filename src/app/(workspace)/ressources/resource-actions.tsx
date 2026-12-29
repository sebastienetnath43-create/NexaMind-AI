"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { splitResourceName } from "@/lib/resources";
import { getIndexingLabel, indexDocument } from "./index-document";
import { useNotice } from "./notice";
import { ReplaceButton } from "./replace-button";
import { prepareResource, removeResource, renameResource } from "./actions";
import { lockDialog, useResourceAction } from "./use-resource-action";

/** « children » : actions propres à l'écran, affichées avant les autres. */
export function ResourceActions({ id, name, returnToList = false, children }: { id: string; name: string; returnToList?: boolean; children?: React.ReactNode }) {
  const router = useRouter();
  const notify = useNotice();
  const fieldId = useId();
  const renameDialog = useRef<HTMLDialogElement>(null);
  const removeDialog = useRef<HTMLDialogElement>(null);
  const { base, extension } = splitResourceName(name);
  const [newName, setNewName] = useState(base);
  const { error, setError, pending, run } = useResourceAction();

  function openRename() {
    setError("");
    setNewName(base);
    renameDialog.current?.showModal();
  }

  function openRemove() {
    setError("");
    removeDialog.current?.showModal();
  }

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(() => renameResource(id, newName), () => {
      renameDialog.current?.close();
      notify("Le document a été renommé.");
      router.refresh();
    });
  }

  function remove() {
    void run(() => removeResource(id), () => {
      removeDialog.current?.close();
      notify(`« ${name} » a été retiré.`);
      if (returnToList) router.replace("/ressources");
      router.refresh();
    });
  }

  return <div className="resource-actions">
    {children}
    <ReplaceButton id={id} name={name} />
    <button className="text-button" type="button" onClick={openRename} aria-label={`Renommer ${name}`}>Renommer</button>
    <button className="text-button text-button-danger" type="button" onClick={openRemove} aria-label={`Retirer ${name}`}>Retirer</button>

    <dialog className="dialog" ref={renameDialog} aria-labelledby={`${fieldId}-rename`} {...lockDialog(pending)}>
      <form onSubmit={rename} noValidate>
        <h2 id={`${fieldId}-rename`}>Renommer le document</h2>
        <div className="form-field">
          <label htmlFor={`${fieldId}-name`}>Nouveau nom</label>
          <div className="name-field"><input id={`${fieldId}-name`} value={newName} onChange={(event) => setNewName(event.target.value)} autoComplete="off" /><span>{extension}</span></div>
        </div>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={() => renameDialog.current?.close()} disabled={pending}>Annuler</button>
          <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
        </div>
      </form>
    </dialog>

    <dialog className="dialog" ref={removeDialog} aria-labelledby={`${fieldId}-remove`} {...lockDialog(pending)}>
      <h2 id={`${fieldId}-remove`}>Retirer ce document ?</h2>
      <p>« {name} » sera supprimé de votre espace. Cette action est définitive ; son nom restera dans vos anciennes recherches, et les extraits déjà cités par l’assistant resteront dans vos conversations.</p>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="button button-secondary" type="button" onClick={() => removeDialog.current?.close()} disabled={pending}>Annuler</button>
        <button className="button button-danger" type="button" onClick={remove} disabled={pending}>{pending ? "Retrait en cours…" : "Retirer le document"}</button>
      </div>
    </dialog>
  </div>;
}

/** « failed » : la dernière indexation enregistrée a échoué. */
export function IndexButton({ id, failed }: { id: string; failed: boolean }) {
  const router = useRouter();
  const [remaining, setRemaining] = useState<number | null>(null);
  const { error, pending, run } = useResourceAction();

  function index() {
    setRemaining(null);
    void run(async () => {
      const result = await indexDocument(id, setRemaining);
      // Un échec change aussi l'état affiché. Sans réponse du serveur, la page reste telle quelle.
      router.refresh();
      return result;
    }, () => {});
  }

  return <div className="index-action">
    <button className="button button-primary" type="button" disabled={pending} onClick={index}>{pending ? getIndexingLabel(remaining) : error || failed ? "Réessayer" : "Indexer ce document"}</button>
    {error && <p className="form-message form-error" role="alert">{error}</p>}
  </div>;
}

export function PrepareButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const { error, pending, run } = useResourceAction();

  async function prepare() {
    // Un échec change aussi l'état affiché.
    await run(() => prepareResource(id), () => {});
    router.refresh();
  }

  return <>
    <button className="button button-primary" type="button" onClick={prepare} disabled={pending}>{pending ? "Préparation du document…" : label}</button>
    {error && <p className="form-message form-error" role="alert">{error}</p>}
  </>;
}
