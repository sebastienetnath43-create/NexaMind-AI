"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { type Folder, MAX_FOLDER_NAME } from "@/lib/folders";
import type { ActionResult } from "./actions";
import { createFolder, moveResource, removeFolder, renameFolder } from "./folder-actions";
import { useNotice } from "./notice";
import { useResourceAction } from "./use-resource-action";

type NameDialogProps = { trigger: string; triggerClass: string; title: string; initial?: string; submit: string; done: string; action: (name: string) => Promise<ActionResult> };

function FolderNameDialog({ trigger, triggerClass, title, initial = "", submit, done, action }: NameDialogProps) {
  const router = useRouter();
  const notify = useNotice();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(initial);
  const { error, setError, pending, run } = useResourceAction();

  function open() {
    setError("");
    setName(initial);
    dialog.current?.showModal();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(() => action(name), () => {
      dialog.current?.close();
      notify(done);
      router.refresh();
    });
  }

  return <>
    <button className={triggerClass} type="button" onClick={open}>{trigger}</button>
    <dialog className="dialog" ref={dialog} aria-labelledby={`${id}-title`} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <form onSubmit={save} noValidate>
        <h2 id={`${id}-title`}>{title}</h2>
        <div className="form-field"><label htmlFor={`${id}-name`}>Nom du dossier</label><input id={`${id}-name`} value={name} maxLength={MAX_FOLDER_NAME} onChange={(event) => setName(event.target.value)} autoComplete="off" /></div>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={() => dialog.current?.close()} disabled={pending}>Annuler</button>
          <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Enregistrement…" : submit}</button>
        </div>
      </form>
    </dialog>
  </>;
}

export function NewFolderButton() {
  return <FolderNameDialog trigger="+ Nouveau dossier" triggerClass="button button-secondary" title="Nouveau dossier" submit="Créer le dossier" done="Le dossier a été créé." action={createFolder} />;
}

export function FolderActions({ folder, count }: { folder: Folder; count: number }) {
  const router = useRouter();
  const notify = useNotice();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const { error, setError, pending, run } = useResourceAction();

  function remove() {
    void run(() => removeFolder(folder.id), () => {
      dialog.current?.close();
      notify(`Le dossier « ${folder.name} » a été supprimé.`);
      router.replace("/ressources");
      router.refresh();
    });
  }

  return <div className="resource-actions">
    <FolderNameDialog trigger="Renommer le dossier" triggerClass="text-button" title="Renommer le dossier" initial={folder.name} submit="Enregistrer" done="Le dossier a été renommé." action={(name) => renameFolder(folder.id, name)} />
    <button className="text-button text-button-danger" type="button" onClick={() => { setError(""); dialog.current?.showModal(); }}>Supprimer le dossier</button>
    <dialog className="dialog" ref={dialog} aria-labelledby={`${id}-remove`} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <h2 id={`${id}-remove`}>Supprimer ce dossier ?</h2>
      <p>{count === 0 ? `« ${folder.name} » est vide.` : `Vos documents ne seront pas supprimés : ${count === 1 ? "celui de" : `les ${count} de`} « ${folder.name} » ${count === 1 ? "ira" : "iront"} dans « Sans dossier ».`}</p>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="button button-secondary" type="button" onClick={() => dialog.current?.close()} disabled={pending}>Annuler</button>
        <button className="button button-danger" type="button" onClick={remove} disabled={pending}>{pending ? "Suppression…" : "Confirmer la suppression"}</button>
      </div>
    </dialog>
  </div>;
}

export function MoveButton({ id, name, folderId, folders }: { id: string; name: string; folderId: string | null; folders: Folder[] }) {
  const router = useRouter();
  const notify = useNotice();
  const fieldId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState(folderId ?? "");
  const { error, setError, pending, run } = useResourceAction();

  function open() {
    setError("");
    setTarget(folderId ?? "");
    dialog.current?.showModal();
  }

  function move(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const folder = folders.find((candidate) => candidate.id === target);
    void run(() => moveResource(id, target || null), () => {
      dialog.current?.close();
      notify(folder ? `« ${name} » est dans le dossier « ${folder.name} ».` : `« ${name} » est sans dossier.`);
      router.refresh();
    });
  }

  return <>
    <button className="text-button" type="button" onClick={open} aria-label={`Ranger ${name}`}>Ranger</button>
    <dialog className="dialog" ref={dialog} aria-labelledby={`${fieldId}-move`} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <form onSubmit={move}>
        <h2 id={`${fieldId}-move`}>Ranger le document</h2>
        <p>{folders.length ? `Choisissez où ranger « ${name} ».` : "Vous n’avez pas encore de dossier. Créez-en un avec « Nouveau dossier »."}</p>
        {folders.length > 0 && <div className="form-field"><label htmlFor={`${fieldId}-folder`}>Dossier</label><select id={`${fieldId}-folder`} value={target} onChange={(event) => setTarget(event.target.value)}>
          <option value="">Sans dossier</option>
          {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
        </select></div>}
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={() => dialog.current?.close()} disabled={pending}>{folders.length ? "Annuler" : "Fermer"}</button>
          {folders.length > 0 && <button className="button button-primary" type="submit" disabled={pending || target === (folderId ?? "")}>{pending ? "Rangement…" : "Ranger ici"}</button>}
        </div>
      </form>
    </dialog>
  </>;
}
