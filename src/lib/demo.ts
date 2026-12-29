import type { ResourceSummary } from "@/lib/resources";

/** Documents fictifs de docs/jeu-demo/corpus. */
export const DEMO_FILES = [
  "D1-accueil-nouvelles-recrues.txt",
  "D2-remboursements.md",
  "D3-assistance-informatique.md",
  "D4-rituels-de-projet.txt",
  "D5-travail-a-distance.pdf",
];

/** Documents fictifs absents, ou présents mais pas encore prêts pour la recherche par le sens. */
export function getMissingDemoFiles(resources: Pick<ResourceSummary, "name" | "status" | "indexed">[]) {
  return DEMO_FILES.filter((file) => !resources.some((resource) => resource.name === file && resource.status === "ready" && resource.indexed));
}
