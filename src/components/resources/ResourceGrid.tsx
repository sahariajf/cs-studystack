import Link from "next/link";
import { SearchX } from "lucide-react";
import type { ResourceCardData } from "@/types/resource";
import { ResourceCard } from "./ResourceCard";

export interface ResourceGridProps {
  resources: ResourceCardData[];
  /** Per-card buttons, e.g. (r) => <AddToCollection resourceId={r.id} … />. */
  renderActions?: (resource: ResourceCardData) => React.ReactNode;
  /** Text and link shown when the list is empty. */
  emptyText?: string;
  emptyAction?: { href: string; label: string };
}

/** Responsive grid of ResourceCards (1 / 2 / 3 columns) with a friendly empty state. */
export function ResourceGrid({
  resources,
  renderActions,
  emptyText = "No resources here yet.",
  emptyAction = { href: "/submit", label: "Share a resource" },
}: ResourceGridProps) {
  if (resources.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
          <SearchX className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-semibold">{emptyText}</p>
        <Link href={emptyAction.href} className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
          {emptyAction.label}
        </Link>
      </div>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {resources.map((r) => (
        <li key={r.id}>
          <ResourceCard resource={r} actions={renderActions?.(r)} />
        </li>
      ))}
    </ul>
  );
}
