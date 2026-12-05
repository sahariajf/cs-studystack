import Link from "next/link";
import { BarChart3, Flame } from "lucide-react";
import { dayKeyToDate, weekdayOf } from "@/lib/study-day";
import { cn } from "@/lib/utils";
import type { CategoryProgress, HeatmapDay } from "@/types/progress";

// Plain HTML and CSS charts: no chart library needed for bars and a grid of squares.

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

/** One bar per category: completed out of tracked. */
export function CategoryProgressBars({ items }: { items: CategoryProgress[] }) {
  if (items.length === 0) {
    return (
      <EmptyChart
        text="Mark a resource as In progress or Done to see your progress here."
        href="/browse"
        linkText="Find something to learn"
      />
    );
  }
  return (
    <ul className="space-y-4">
      {items.map(({ category, completed, total }) => {
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        const labelId = `progress-label-${category.id}`;
        return (
          <li key={category.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span id={labelId} className="truncate font-semibold">
                {category.name}
              </span>
              <span className="shrink-0 text-text-muted tabular-nums">
                {completed} of {total} done
              </span>
            </div>
            <div
              role="progressbar"
              aria-labelledby={labelId}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={completed}
              aria-valuetext={`${completed} of ${total} done (${percent}%)`}
              className="h-2.5 overflow-hidden rounded-full bg-surface-muted"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Colour step for a day's number of actions (5 steps, light to dark). */
function heatTone(count: number) {
  if (count <= 0) return "bg-surface-muted";
  if (count === 1) return "bg-primary-soft";
  if (count <= 3) return "bg-primary-mist";
  if (count <= 5) return "bg-primary";
  return "bg-primary-deep";
}

const LEGEND = [0, 1, 2, 4, 6];
const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

/** 7 rows (Sun–Sat) × 16 week columns of rounded squares, with a text summary for screen readers. */
export function ActivityHeatmap({ days }: { days: HeatmapDay[] }) {
  const activeDays = days.filter((d) => d.count > 0);
  const totalActions = activeDays.reduce((sum, d) => sum + d.count, 0);
  const busiest = activeDays.reduce<HeatmapDay | null>((best, d) => (!best || d.count > best.count ? d : best), null);
  const first = days[0];
  const last = days.at(-1);

  return (
    <div>
      <p className="visually-hidden">
        {first && last
          ? `From ${longDate.format(dayKeyToDate(first.day))} to ${longDate.format(dayKeyToDate(last.day))} you studied on ${activeDays.length} day${activeDays.length === 1 ? "" : "s"}, with ${totalActions} action${totalActions === 1 ? "" : "s"} in total.`
          : "No study activity yet."}
        {busiest && ` Your busiest day was ${longDate.format(dayKeyToDate(busiest.day))} with ${busiest.count} actions.`}
      </p>

      <div aria-hidden="true" className="overflow-x-auto pb-1">
        <div className="flex w-max gap-1.5">
          <div className="grid grid-rows-7 gap-[3px] pr-1 text-[10px] leading-none text-text-muted">
            {WEEKDAY_LABELS.map((label, i) => (
              <span key={i} className="flex h-3.5 items-center">
                {label}
              </span>
            ))}
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
            {/* The first day is always a Sunday, so each column is one week. */}
            {first &&
              Array.from({ length: weekdayOf(first.day) }, (_, i) => <span key={`pad-${i}`} className="size-3.5" />)}
            {days.map((d) => (
              <span
                key={d.day}
                title={`${d.count} action${d.count === 1 ? "" : "s"} on ${shortDate.format(dayKeyToDate(d.day))}`}
                className={cn("size-3.5 rounded-[3px] ring-1 ring-line/60 ring-inset", heatTone(d.count))}
              />
            ))}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="mt-3 flex items-center justify-end gap-1 text-xs text-text-muted">
        Less
        {LEGEND.map((n) => (
          <span key={n} className={cn("size-3 rounded-[3px] ring-1 ring-line/60 ring-inset", heatTone(n))} />
        ))}
        More
      </div>
    </div>
  );
}

/** "N-day streak · best M" with a flame icon. */
export function StreakBadge({ current, longest }: { current: number; longest: number }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-semibold shadow-xs">
      <Flame className={cn("size-4", current > 0 ? "text-pending" : "text-text-muted")} aria-hidden="true" />
      <span>
        {current}-day streak <span className="font-normal text-text-muted">· best {longest}</span>
      </span>
    </p>
  );
}

function EmptyChart({ text, href, linkText }: { text: string; href: string; linkText: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-5 py-8 text-center">
      <span className="mx-auto grid size-10 place-items-center rounded-full bg-primary-soft text-primary-deep">
        <BarChart3 className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold">{text}</p>
      <Link href={href} className="mt-1 inline-block text-sm font-semibold text-primary hover:underline">
        {linkText}
      </Link>
    </div>
  );
}
