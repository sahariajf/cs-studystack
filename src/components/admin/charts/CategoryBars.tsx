import Link from "next/link";
import type { CategoryCount } from "@/types/stats";
import { ChartCard, ChartEmpty } from "./ChartCard";

/** Horizontal bars: the categories with the most live resources. Each name opens it in Browse. */
export function CategoryBars({
  categories,
  more,
  className,
}: {
  categories: CategoryCount[];
  /** How many smaller categories are not shown. */
  more: number;
  className?: string;
}) {
  const max = Math.max(...categories.map((c) => c.count), 1);
  const top = categories[0];

  return (
    <ChartCard
      title="Live resources by category"
      insight={
        top ? (
          <>
            <strong className="font-semibold text-text-main">{top.name}</strong> has the most live resources (
            {top.count}).
          </>
        ) : (
          "No live resources yet."
        )
      }
      className={className}
    >
      {categories.length === 0 ? (
        <ChartEmpty>Approved resources will be counted here by category.</ChartEmpty>
      ) : (
        <>
          <ol className="space-y-3">
            {categories.map((c) => (
              <li key={c.slug} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-sm">
                <Link
                  href={`/browse?category=${c.slug}`}
                  className="truncate text-text-main hover:text-primary-deep hover:underline"
                  title={c.name}
                >
                  {c.name}
                </Link>
                <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-surface-muted">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${(c.count / max) * 100}%` }}
                  />
                </span>
                <span className="text-right font-semibold tabular-nums">
                  {c.count}
                  <span className="sr-only"> live resources</span>
                </span>
              </li>
            ))}
          </ol>
          {more > 0 && (
            <p className="mt-4 text-xs text-text-muted">
              + {more} more {more === 1 ? "category" : "categories"} with fewer resources
            </p>
          )}
        </>
      )}
    </ChartCard>
  );
}
