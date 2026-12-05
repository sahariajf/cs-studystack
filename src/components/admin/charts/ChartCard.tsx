import { cn } from "@/lib/utils";

/**
 * A card that holds one chart. The chart is a <figure>: the caption gives the key insight in words,
 * and each chart adds a visually hidden data table for screen readers (the bars themselves are hidden
 * from assistive technology).
 */
export function ChartCard({
  title,
  insight,
  className,
  children,
}: {
  title: string;
  /** One sentence with the main takeaway, shown under the title. */
  insight: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={cn("flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6", className)}>
      <h3 className="text-base font-bold">{title}</h3>
      <figcaption className="mt-0.5 text-sm text-text-muted">{insight}</figcaption>
      <div className="mt-5 flex-1">{children}</div>
    </figure>
  );
}

/** "No data yet" message inside a chart card. */
export function ChartEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p className="grid h-full min-h-32 place-items-center rounded-xl bg-surface-muted p-6 text-center text-sm text-text-muted">
      {children}
    </p>
  );
}

export const STATUS_META = {
  APPROVED: { label: "Approved", dot: "bg-approved" },
  PENDING: { label: "Pending", dot: "bg-pending" },
  REJECTED: { label: "Rejected", dot: "bg-rejected" },
  FLAGGED: { label: "Flagged", dot: "bg-primary-deep" },
  ARCHIVED: { label: "Archived", dot: "bg-primary-mist" },
} as const;

export const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
