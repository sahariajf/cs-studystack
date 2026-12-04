import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { listResourcesQuery } from "@/lib/validation/resource";
import { resourceService } from "@/server/services/resource.service";
import { categoryService } from "@/server/services/category.service";
import { collectionService } from "@/server/services/collection.service";
import { getCurrentUser } from "@/server/auth/session";
import { AddToCollection } from "@/components/resources/AddToCollection";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import { DIFFICULTY_LABEL, FORMAT_LABEL } from "@/components/resources/labels";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilterFields, type FilterValues } from "./FilterFields";
import { FilterDialog } from "./FilterDialog";

export const metadata: Metadata = { title: "Browse resources" };

const SORT_LABEL = {
  newest: "Newest first",
  "top-rated": "Top rated",
  "most-reviewed": "Most reviewed",
} as const;

/** Browse and search. The URL is the single source of truth: every filter is a query parameter. */
export default async function BrowsePage({ searchParams }: PageProps<"/browse">) {
  const query = listResourcesQuery.parse(await searchParams);
  const categories = await categoryService.listWithCounts();
  const category = categories.find((c) => c.slug === query.category);

  // A topic only makes sense inside its category; drop a topic from an old or edited link.
  const topics = category ? await categoryService.approvedTopics(category.id) : [];
  const topic = topics.find((t) => t.id === query.topic);
  const effective = { ...query, category: category?.slug, topic: topic?.id };

  const result = await resourceService.listApproved(effective);
  // Loaded once for the whole page, not once per card.
  const picker = await collectionService.pickerFor(
    await getCurrentUser(),
    result.items.map((r) => r.id),
  );

  /** The current URL with some parameters changed (undefined removes one). Always back to page 1 unless set. */
  const hrefWith = (changes: Record<string, string | number | undefined>) => {
    const values: Record<string, string | number | undefined> = {
      q: effective.q,
      category: effective.category,
      topic: effective.topic,
      difficulty: effective.difficulty,
      format: effective.format,
      sort: effective.sort === "newest" ? undefined : effective.sort,
      ...changes,
    };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && value !== "") params.set(key, String(value));
    }
    const qs = params.toString();
    return qs ? `/browse?${qs}` : "/browse";
  };

  const chips = [
    effective.q && { label: `“${effective.q}”`, name: "search", href: hrefWith({ q: undefined }) },
    category && {
      label: category.name,
      name: "category",
      href: hrefWith({ category: undefined, topic: undefined }),
    },
    topic && { label: topic.name, name: "topic", href: hrefWith({ topic: undefined }) },
    effective.difficulty && {
      label: DIFFICULTY_LABEL[effective.difficulty],
      name: "difficulty",
      href: hrefWith({ difficulty: undefined }),
    },
    effective.format && {
      label: FORMAT_LABEL[effective.format],
      name: "format",
      href: hrefWith({ format: undefined }),
    },
  ].filter((c): c is { label: string; name: string; href: string } => Boolean(c));

  const values: FilterValues = {
    q: effective.q,
    category: effective.category,
    topic: effective.topic,
    difficulty: effective.difficulty,
    format: effective.format,
    sort: effective.sort,
  };
  const filterProps = { categories, initialTopics: topics, values };
  const applyButton = (
    <div className="mt-6 flex gap-2">
      <button type="submit" className={buttonClasses({ variant: "dark", className: "flex-1" })}>
        Apply filters
      </button>
      {chips.length > 0 && (
        <Link href="/browse" className={buttonClasses({ variant: "secondary" })}>
          Clear
        </Link>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-display font-normal tracking-wide">Browse resources</h1>
      <p className="mt-1 text-text-muted">Free CS resources, checked by admins and rated by students.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        {/* Desktop: filters on the left */}
        <aside aria-labelledby="filters-heading" className="hidden lg:block">
          <form
            method="get"
            action="/browse"
            role="search"
            aria-labelledby="filters-heading"
            className="sticky top-24 rounded-2xl border border-line bg-surface p-5 shadow-xs"
          >
            <h2 id="filters-heading" className="mb-4 font-semibold">
              Filters
            </h2>
            <FilterFields idPrefix="side" {...filterProps} />
            {applyButton}
          </form>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="font-semibold" aria-live="polite">
              {result.total} resource{result.total === 1 ? "" : "s"} found
              <span className="font-normal text-text-muted"> · {SORT_LABEL[effective.sort]}</span>
            </h2>
            <FilterDialog activeCount={chips.length}>
              <form method="get" action="/browse" role="search" aria-label="Filter resources">
                <FilterFields idPrefix="dialog" {...filterProps} />
                {applyButton}
              </form>
            </FilterDialog>
          </div>

          {chips.length > 0 && (
            <ul aria-label="Active filters" className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <li key={chip.name}>
                  <Link
                    href={chip.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1 pr-2 pl-3 text-sm font-medium hover:border-primary-mist hover:bg-primary-soft"
                  >
                    {chip.label}
                    <X className="size-3.5 text-text-muted" aria-hidden="true" />
                    <span className="visually-hidden">Remove {chip.name} filter</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/browse" className="px-2 text-sm font-semibold text-primary hover:underline">
                  Clear all
                </Link>
              </li>
            </ul>
          )}

          <div className="mt-5">
            <ResourceGrid
              resources={result.items}
              renderActions={(r) => (
                <AddToCollection resourceId={r.id} resourceTitle={r.title} collections={picker} />
              )}
              emptyText="No resources match. Try fewer filters, or share one."
              emptyAction={{ href: "/submit", label: "Share a resource" }}
            />
          </div>

          {result.total > 0 && (
            <nav
              aria-label="Pagination"
              className="mt-6 flex items-center justify-between text-sm text-text-muted"
            >
              <p>
                Page {result.page} of {result.pageCount}
              </p>
              <div className="flex gap-2">
                <Link
                  href={hrefWith({ page: result.page - 1 })}
                  aria-disabled={result.page <= 1}
                  tabIndex={result.page <= 1 ? -1 : undefined}
                  className={cn(
                    buttonClasses({ variant: "secondary", size: "sm" }),
                    result.page <= 1 && "pointer-events-none opacity-50",
                  )}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" /> Previous
                </Link>
                <Link
                  href={hrefWith({ page: result.page + 1 })}
                  aria-disabled={result.page >= result.pageCount}
                  tabIndex={result.page >= result.pageCount ? -1 : undefined}
                  className={cn(
                    buttonClasses({ variant: "secondary", size: "sm" }),
                    result.page >= result.pageCount && "pointer-events-none opacity-50",
                  )}
                >
                  Next <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
