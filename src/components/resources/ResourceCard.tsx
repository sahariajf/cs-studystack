import Link from "next/link";
import { ExternalLink, Star } from "lucide-react";
import type { ResourceCardData } from "@/types/resource";
import { FormatBadge } from "./FormatBadge";
import { DifficultyBadge } from "./DifficultyBadge";

export interface ResourceCardProps {
  resource: ResourceCardData;
  /**
   * Buttons shown at the bottom of the card (bookmark, progress, "Add to collection" …).
   * The card itself is not one big link, so these buttons can sit inside it.
   */
  actions?: React.ReactNode;
}

/**
 * The card for one resource, used by every list of resources.
 * Works in server and client components (no hooks).
 */
export function ResourceCard({ resource, actions }: ResourceCardProps) {
  const { id, title, url, summary, difficulty, format, ratingAverage, ratingCount, category, topic } =
    resource;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-brand/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          <FormatBadge format={format} />
          <DifficultyBadge difficulty={difficulty} />
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open link: ${title} (opens in a new tab)`}
          title="Open link"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-text-muted transition-colors hover:bg-primary-soft hover:text-primary-deep"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>

      <h3 className="mt-3 text-lg leading-snug font-bold tracking-tight text-brand">
        <Link href={`/resources/${id}`} className="underline-offset-4 hover:underline">
          {title}
        </Link>
      </h3>
      <p className="mt-1 truncate text-xs font-medium text-text-muted">
        {category.name}
        {topic && <> · {topic.name}</>}
      </p>

      {summary && <p className="mt-2 line-clamp-2 text-sm text-text-muted">{summary}</p>}

      <div className="mt-auto pt-4 text-sm">
        {ratingCount > 0 ? (
          <p className="flex items-center gap-1.5">
            <Star className="size-4 fill-pending text-pending" aria-hidden="true" />
            <span className="font-semibold tabular-nums">{ratingAverage.toFixed(1)}</span>
            <span className="text-text-muted">
              ({ratingCount} rating{ratingCount === 1 ? "" : "s"})
            </span>
            <span className="visually-hidden">out of 5</span>
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-text-muted">
            <Star className="size-4" aria-hidden="true" />
            No ratings yet
          </p>
        )}
      </div>

      {actions && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">{actions}</div>
      )}
    </article>
  );
}
