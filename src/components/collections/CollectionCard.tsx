import Link from "next/link";
import { Bookmark, Globe, Layers, Lock } from "lucide-react";
import type { CollectionSummary } from "@/types/collection";

/** Public / private pill: icon + word, so it never relies on colour. */
export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return isPublic ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-approved-soft px-2.5 py-0.5 text-xs font-semibold text-text-main">
      <Globe className="size-3.5" aria-hidden="true" /> Public
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-text-muted">
      <Lock className="size-3.5" aria-hidden="true" /> Private
    </span>
  );
}

export function CollectionCard({ collection }: { collection: CollectionSummary }) {
  const { id, title, description, isPublic, owner, itemCount, saveCount } = collection;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-brand/10 motion-reduce:hover:translate-y-0">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-deep">
          <Layers className="size-5" aria-hidden="true" />
        </span>
        <VisibilityBadge isPublic={isPublic} />
      </div>
      <h3 className="mt-3 text-lg leading-snug font-bold tracking-tight text-brand">
        <Link href={`/collections/${id}`} className="underline-offset-4 hover:underline">
          {title}
        </Link>
      </h3>
      <p className="mt-0.5 text-xs text-text-muted">by {owner.name}</p>
      {description && <p className="mt-2 line-clamp-2 text-sm text-text-muted">{description}</p>}
      <p className="mt-auto flex gap-4 pt-4 text-sm text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Layers className="size-4" aria-hidden="true" />
          {itemCount} resource{itemCount === 1 ? "" : "s"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Bookmark className="size-4" aria-hidden="true" />
          {saveCount} save{saveCount === 1 ? "" : "s"}
        </span>
      </p>
    </article>
  );
}
