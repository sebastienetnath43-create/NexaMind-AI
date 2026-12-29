import { indexResource, type ActionResult } from "./actions";

/** Indexe un document lot par lot. S'arrête à la première erreur ; relancer reprend où il en était. */
export async function indexDocument(id: string, onProgress: (remaining: number) => void): Promise<ActionResult> {
  for (;;) {
    const result = await indexResource(id);
    if (!result.ok) return result;
    if (result.remaining === 0) return { ok: true };
    onProgress(result.remaining);
  }
}

export function getIndexingLabel(remaining: number | null) {
  if (remaining === null) return "Indexation par le sens…";
  return `Indexation : ${remaining} passage${remaining === 1 ? "" : "s"} restant${remaining === 1 ? "" : "s"}…`;
}
