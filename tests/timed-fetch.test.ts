import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { timedAdminFetch, timedFetch, withSessionTimeout } from "@/lib/supabase/timed-fetch";

let server: Server;
let url: string;
let requests: number;

/** Faux Supabase qui accepte la demande, puis ne répond jamais (ou s'arrête au milieu de la réponse). */
beforeEach(async () => {
  requests = 0;
  server = createServer((request, response) => {
    requests++;
    if (request.url?.includes("partiel")) response.writeHead(200, { "content-type": "application/json" }).write("[");
    if (request.url?.includes("rapide")) response.end("[]");
    // Réponse commencée tout de suite, terminée après 25 secondes (250 ms ici) : un long texte.
    if (request.url?.includes("content")) {
      response.writeHead(200, { "content-type": "application/json" }).write("[");
      globalThis.setImmediate(() => { const end = Date.now() + 250; const wait = () => (Date.now() < end ? setImmediate(wait) : response.end("]")); wait(); });
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  // Seul le délai est accéléré : 10 secondes deviennent 100 millisecondes.
  const realSetTimeout = globalThis.setTimeout;
  vi.stubGlobal("setTimeout", (run: () => void, delay = 0) => realSetTimeout(run, delay / 100));
});

afterEach(() => {
  vi.unstubAllGlobals();
  server.closeAllConnections();
  server.close();
});

const connect = (timed: typeof fetch) => createClient(url, "cle-factice", { auth: { persistSession: false }, global: { fetch: timed } });

test.each(["muet", "partiel"])("une lecture sans réponse complète (%s) devient une erreur, sans être relancée", async (table) => {
  const start = Date.now();
  const { data, error } = await connect(timedFetch).from(table).select("*");
  // 10 secondes en tout, soit 100 ms ici, même si la réponse a commencé.
  expect(Date.now() - start).toBeLessThan(400);
  expect(data).toBeNull();
  expect(error?.message).toContain("AbortError");
  expect(requests).toBe(1);
});

test("un enregistrement sans réponse n'a pas de code : il est traité comme non confirmé", async () => {
  const { error } = await connect(timedFetch).from("muet").insert({ name: "note.txt" });
  expect(error).not.toBeNull();
  expect(error?.code).toBeFalsy();
  expect(requests).toBe(1);
});

test("une réponse rapide n'est pas modifiée", async () => {
  expect(await connect(timedFetch).from("rapide").select("*")).toMatchObject({ data: [], error: null });
});

test("un fichier et le client privilégié ont un délai plus long", async () => {
  const delays: number[] = [];
  vi.stubGlobal("setTimeout", (_run: () => void, delay: number) => { delays.push(delay); });
  vi.stubGlobal("fetch", async () => new Response("[]"));
  await timedFetch(`${url}/rest/v1/resources`);
  await timedFetch(`${url}/storage/v1/object/resources/a.pdf`);
  await timedAdminFetch(`${url}/rest/v1/resources`);
  expect(delays).toEqual([10_000, 60_000, 60_000]);
  // Seul le texte complet d'un document a 60 secondes de plus, une fois la réponse commencée.
  delays.length = 0;
  await timedFetch(`${url}/rest/v1/resources?select=id%2Ccontent%2Cname`);
  await timedFetch(`${url}/rest/v1/resource_passages?select=position%2Ccontent`);
  expect(delays).toEqual([10_000, 60_000, 10_000]);
});

test("un long texte dont l'envoi a commencé est reçu en entier", async () => {
  expect(await connect(timedFetch).from("resources").select("name,content")).toMatchObject({ data: [], error: null });
});

test("la vérification d'une session s'arrête après 10 secondes en tout", async () => {
  const start = Date.now();
  await expect(withSessionTimeout(new Promise(() => {}))).rejects.toThrow("session");
  expect(Date.now() - start).toBeLessThan(1000);
  await expect(withSessionTimeout(Promise.resolve("ouverte"))).resolves.toBe("ouverte");
});
