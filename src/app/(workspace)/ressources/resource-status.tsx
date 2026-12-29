import { getResourceStatus, type ResourceSummary } from "@/lib/resources";

export function ResourceStatusBadge({ resource }: { resource: Pick<ResourceSummary, "status" | "indexed" | "index_failed"> }) {
  const { label, tone } = getResourceStatus(resource);
  return <span className={`resource-status status-${tone}`}>{label}</span>;
}
