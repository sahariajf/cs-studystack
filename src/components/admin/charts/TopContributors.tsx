import { BadgeCheck } from "lucide-react";
import type { TopContributor } from "@/types/stats";
import { ChartCard, ChartEmpty } from "./ChartCard";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/** The students with the most approved links, as a ranked list with bars. */
export function TopContributors({ contributors, className }: { contributors: TopContributor[]; className?: string }) {
  const max = Math.max(...contributors.map((c) => c.approved), 1);
  const leader = contributors[0];

  return (
    <ChartCard
      title="Top contributors"
      insight={
        leader ? (
          <>
            <strong className="font-semibold text-text-main">{leader.name}</strong> leads with {leader.approved} approved{" "}
            {leader.approved === 1 ? "link" : "links"}.
          </>
        ) : (
          "No student has an approved link yet."
        )
      }
      className={className}
    >
      {contributors.length === 0 ? (
        <ChartEmpty>Students with approved links will be ranked here.</ChartEmpty>
      ) : (
        <ol className="space-y-4">
          {contributors.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3">
              <span className="w-4 text-sm font-semibold text-text-muted tabular-nums">{i + 1}</span>
              <span
                aria-hidden="true"
                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  i === 0 ? "bg-primary text-surface" : "bg-primary-soft text-primary-deep"
                }`}
              >
                {initials(c.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <span className="truncate">{c.name}</span>
                  {c.role === "TRUSTED_CONTRIBUTOR" && (
                    <span title="Trusted contributor" className="shrink-0">
                      <BadgeCheck className="size-4 text-brand" aria-hidden="true" />
                      <span className="sr-only">(trusted contributor)</span>
                    </span>
                  )}
                </p>
                <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface-muted">
                  <span className="block h-full rounded-full bg-sage" style={{ width: `${(c.approved / max) * 100}%` }} />
                </span>
              </div>
              <span className="text-right text-sm">
                <span className="font-bold tabular-nums">{c.approved}</span>
                <span className="block text-xs text-text-muted">approved</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </ChartCard>
  );
}
