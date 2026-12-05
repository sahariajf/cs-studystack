import type { WeeklySubmissions } from "@/types/stats";
import { ChartCard, ChartEmpty, STATUS_META } from "./ChartCard";

const SEGMENTS = [
  { key: "approved", label: STATUS_META.APPROVED.label, color: "bg-approved" },
  { key: "rejected", label: STATUS_META.REJECTED.label, color: "bg-rejected" },
  { key: "pending", label: STATUS_META.PENDING.label, color: "bg-pending" },
  { key: "other", label: "Flagged or archived", color: "bg-primary-deep" },
] as const;

const total = (w: WeeklySubmissions) => w.approved + w.pending + w.rejected + w.other;

/** A round top value for the y-axis that splits into four whole-number steps: 4, 8, 12, 20, 40, 60, … */
function niceMax(n: number) {
  const steps = [4, 8, 12, 20, 40, 60, 80, 100, 120, 160, 200, 300, 400, 600, 800];
  return steps.find((s) => s >= n) ?? Math.ceil(n / 400) * 400;
}

/** Stacked bars: links shared in each of the last 8 weeks, coloured by their status today. */
export function WeeklySubmissionsChart({ weeks, className }: { weeks: WeeklySubmissions[]; className?: string }) {
  const sum = weeks.reduce((s, w) => s + total(w), 0);
  const thisWeek = weeks.at(-1) ? total(weeks.at(-1)!) : 0;
  const max = niceMax(Math.max(...weeks.map(total), 1));
  const ticks = [max, (max * 3) / 4, max / 2, max / 4, 0];

  return (
    <ChartCard
      title="Links shared per week"
      insight={
        sum === 0 ? (
          "Nothing was shared in the last 8 weeks."
        ) : (
          <>
            <strong className="font-semibold text-text-main">{sum}</strong> links in the last 8 weeks,{" "}
            <strong className="font-semibold text-text-main">{thisWeek}</strong> in the last 7 days.
          </>
        )
      }
      className={className}
    >
      {sum === 0 ? (
        <ChartEmpty>When students share links, they will show up here week by week.</ChartEmpty>
      ) : (
        <>
          <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted" aria-hidden="true">
            {SEGMENTS.map((s) => (
              <li key={s.key} className="inline-flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${s.color}`} /> {s.label}
              </li>
            ))}
          </ul>

          <div aria-hidden="true" className="relative h-56 pl-8">
            {/* y-axis grid */}
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute inset-x-0 border-t border-dashed border-line"
                style={{ bottom: `${(t / max) * 100}%` }}
              >
                <span className="absolute left-0 -translate-y-1/2 text-xs text-text-muted tabular-nums">{t}</span>
              </div>
            ))}

            <ol className="relative flex h-full items-end gap-2 sm:gap-3">
              {weeks.map((w) => {
                const t = total(w);
                return (
                  <li key={w.label} className="flex h-full flex-1 flex-col items-center justify-end">
                    {t > 0 && <span className="mb-1 text-xs font-semibold tabular-nums">{t}</span>}
                    <div
                      title={`Week from ${w.label}: ${t} shared (${w.approved} approved, ${w.pending} pending, ${w.rejected} rejected, ${w.other} flagged or archived)`}
                      className="flex w-full max-w-11 flex-col-reverse overflow-hidden rounded-t-md transition-opacity hover:opacity-85"
                      style={{ height: `${(t / max) * 100}%` }}
                    >
                      {SEGMENTS.map((s) =>
                        w[s.key] > 0 ? (
                          <div key={s.key} className={s.color} style={{ height: `${(w[s.key] / t) * 100}%` }} />
                        ) : null,
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <ol aria-hidden="true" className="mt-2 flex gap-2 pl-8 sm:gap-3">
            {weeks.map((w, i) => (
              <li key={w.label} className="flex-1 text-center text-xs text-text-muted">
                {i === weeks.length - 1 ? "This week" : w.label}
              </li>
            ))}
          </ol>

          <table className="sr-only">
            <caption>Links shared per week, by status</caption>
            <thead>
              <tr>
                <th scope="col">Week from</th>
                <th scope="col">Shared</th>
                {SEGMENTS.map((s) => (
                  <th key={s.key} scope="col">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((w) => (
                <tr key={w.label}>
                  <th scope="row">{w.label}</th>
                  <td>{total(w)}</td>
                  {SEGMENTS.map((s) => (
                    <td key={s.key}>{w[s.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </ChartCard>
  );
}
