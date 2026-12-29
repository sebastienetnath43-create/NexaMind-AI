// Sous Windows, Vitest se charge en double si le terminal est ouvert sur « c:\ » en minuscule
// (cas fréquent dans VS Code). On le lance donc depuis le chemin réel du projet.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const root = realpathSync.native(process.cwd());
const { status } = spawnSync(process.execPath, [join(root, "node_modules/vitest/vitest.mjs"), "run", ...process.argv.slice(2)], {
  cwd: root,
  // Même fuseau que les serveurs de Vercel : une date sans fuseau explicite fait échouer les tests.
  env: { ...process.env, TZ: "UTC" },
  stdio: "inherit",
});
process.exit(status ?? 1);
