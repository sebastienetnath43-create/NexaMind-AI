import { getResultCount } from "@/lib/search";

type Conversation = { id: string; title: string; updated_at: string; messages: unknown[] };
type Search = { id: string; query: string; created_at: string; search_results: unknown[] };
export type HistoryEntry = { kind: "conversation" | "search"; href: string; title: string; detail: string; date: string };

const timeZone = "Europe/Paris";

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("fr-FR", { timeStyle: "short", timeZone });
}

export function getHistoryDay(date: string) {
  return new Date(date).toLocaleDateString("fr-FR", { dateStyle: "full", timeZone });
}

/** Conversations et recherches réunies, de la plus récente à la plus ancienne. */
export function mergeHistory(conversations: Conversation[], searches: Search[]): HistoryEntry[] {
  return [
    ...conversations.map(({ id, title, updated_at, messages }): HistoryEntry => {
      const questions = Math.ceil(messages.length / 2);
      return { kind: "conversation", href: `/assistant/${id}`, title, date: updated_at, detail: `Conversation · ${formatTime(updated_at)} · ${questions} question${questions === 1 ? "" : "s"}` };
    }),
    ...searches.map(({ id, query, created_at, search_results }): HistoryEntry => (
      { kind: "search", href: `/recherche/${id}`, title: query, date: created_at, detail: `Recherche · ${formatTime(created_at)} · ${getResultCount(search_results.length)}` }
    )),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
