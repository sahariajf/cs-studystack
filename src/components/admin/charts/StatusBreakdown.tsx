import type { StatusCount } from "@/types/stats";
import { ChartCard, ChartEmpty, STATUS_META, percent } from "./ChartCard";

const ORDER = ["APPROVED", "PENDING", "REJECTED", "FLAGGED", "ARCHIVED"] as const;

/** One stacked bar of every resource by status, with a legend that also gives the numbers. */
export function StatusBreakdown({ statuses, className }: { statuses: StatusCount[]; className?: string }) {
  const count = (s: (typeof ORDER)[number]) => statuses.find((x) => x.status === s)?.count ?? 0;
  const rows = ORDER.map((s) => ({ status: s, count: count(s), ...STATUS_META[s] }));
  const total = rows.reduce((n, r) => n + r.count, 0);
  const reviewed = total - count("PENDING");
  const approvalRate = percent(reviewed - count("REJECTED"), reviewed);

  return (
    <ChartCard
      title="Resources by status"
      insight={
        reviewed > 0 ? (
          <>
            <strong className="font-semibold text-text-main">{approvalRate}%</strong> of reviewed links were approved.
          </>
        ) : (
          "No link has been reviewed yet."
        )
      }
      className={className}
    >
      {total === 0 ? (
        <ChartEmpty>No resources yet.</ChartEmpty>
      ) : (
        <>
          <p className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tabular-nums">{total}</span>
            <span className="text-sm text-text-muted">resources in total</span>
          </p>

          <div aria-hidden="true" className="mt-4 flex h-4 gap-0.5 overflow-hidden rounded-full bg-surface-muted">
            {rows
              .filter((r) => r.count > 0)
              .map((r) => (
                <div
                  key={r.status}
                  title={`${r.label}: ${r.count} (${percent(r.count, total)}%)`}
                  className={r.dot}
                  style={{ width: `max(6px, ${(r.count / total) * 100}%)` }}
                />
              ))}
          </div>

          <ul className="mt-5 space-y-2.5">
            {rows.map((r) => (
              <li key={r.status} className="flex items-center gap-3 text-sm">
                <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${r.dot}`} />
                <span className="flex-1">{r.label}</span>
                <span className="font-semibold tabular-nums">{r.count}</span>
                <span className="w-12 text-right text-text-muted tabular-nums">{percent(r.count, total)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </ChartCard>
  );
}
