import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { createTestDatabase } from "./supabase-database";

test("après toutes les migrations, le stockage des fichiers est privé et limité", async () => {
  const { db, migrate } = await createTestDatabase();
  for (const file of readdirSync("supabase/migrations").filter((name) => name.endsWith(".sql")).sort()) await migrate(file);
  const { rows } = await db.query("select id, public, file_size_limit::int as size, allowed_mime_types as types from storage.buckets");
  expect(rows).toEqual([{ id: "resources", public: false, size: 10 * 1024 * 1024, types: ["text/plain", "text/markdown", "application/pdf", "application/octet-stream"] }]);
  await db.close();
}, 60_000);
