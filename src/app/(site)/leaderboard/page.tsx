import type { Metadata } from "next";
import Link from "next/link";
import { Award, Medal, Sparkles, Trophy } from "lucide-react";
import { leaderboardQuery } from "@/lib/validation/leaderboard";
import { getCurrentUser } from "@/server/auth/session";
import { gamificationService } from "@/server/services/gamification.service";
import { BadgeIcon } from "@/components/gamification/BadgeIcon";
import { BadgesAndPointsCard } from "@/components/gamification/BadgesAndPointsCard";
import { cn } from "@/lib/utils";
import type { LeaderboardEntry } from "@/types/gamification";

export const metadata: Metadata = { title: "Leaderboard" };

const PODIUM_META = [
  { label: "1st place", icon: Trophy, cardTone: "border-pending/60 bg-pending-soft/35", iconTone: "bg-pending text-surface" },
  { label: "2nd place", icon: Medal, cardTone: "border-primary-mist bg-primary-soft/50", iconTone: "bg-primary text-surface" },
  { label: "3rd place", icon: Award, cardTone: "border-sage bg-sage/30", iconTone: "bg-primary-deep text-surface" },
] as const;

export default async function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
  const { period } = leaderboardQuery.parse(await searchParams);
  const viewer = await getCurrentUser();
  const [board, summary] = await Promise.all([
    gamificationService.getLeaderboard(period, viewer),
    gamificationService.getUserSummary(viewer?.id ?? null),
  ]);

  const topThree = board.items.slice(0, 3);
  const rest = board.items.slice(3);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-normal tracking-wide sm:text-4xl">Leaderboard</h1>
          <p className="mt-1 text-text-muted">
            Top contributors earning points from approved links, helpful reviews, and confirmed reports.
          </p>
        </div>

        <nav aria-label="Leaderboard period" className="inline-flex rounded-xl border border-line bg-surface p-1 shadow-xs">
          {(
            [
              { value: "week", label: "This week" },
              { value: "all", label: "All time" },
            ] as const
          ).map((tab) => {
            const active = period === tab.value;
            return (
              <Link
                key={tab.value}
                href={`/leaderboard?period=${tab.value}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-primary text-surface"
                    : "text-text-muted hover:bg-surface-muted hover:text-text-main",
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {board.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
            <Trophy className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-semibold">
            {period === "week" ? "No points earned this week yet." : "No points on the board yet."}
          </p>
          <p className="mt-1 text-sm text-text-muted">
            Share a helpful CS link or write a review to claim the top spot.
          </p>
          <Link href="/submit" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            Share a resource
          </Link>
        </div>
      ) : (
        <>
          {/* Top 3 podium cards (square-ish cards, no circular gradients) */}
          <section aria-labelledby="podium-heading">
            <h2 id="podium-heading" className="visually-hidden">
              Top 3 contributors
            </h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {topThree.map((entry, idx) => {
                const meta = PODIUM_META[idx] ?? PODIUM_META[2];
                const Icon = meta.icon;
                const isViewer = viewer?.id === entry.user.id;
                return (
                  <li
                    key={entry.user.id}
                    className={cn(
                      "flex flex-col rounded-2xl border p-6 shadow-xs",
                      meta.cardTone,
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "grid size-11 place-items-center rounded-xl shadow-xs",
                          meta.iconTone,
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-bold tracking-wide text-text-muted uppercase">
                        {meta.label}
                      </span>
                    </div>

                    <p className="mt-5 truncate text-xl font-bold tracking-tight">
                      {entry.user.name}
                      {isViewer && (
                        <span className="ml-1.5 text-xs font-semibold text-primary">(you)</span>
                      )}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-brand tabular-nums">
                      <Sparkles className="size-4 text-primary" aria-hidden="true" />
                      {entry.points} <span className="text-sm font-semibold text-text-muted">pts</span>
                    </p>

                    <BadgePills badges={entry.badges} className="mt-4" />
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Ranks 4–20 */}
          {rest.length > 0 && (
            <section aria-labelledby="ranks-heading">
              <h2 id="ranks-heading" className="visually-hidden">
                Ranks 4 to {board.items.length}
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-xs max-md:border-0 max-md:bg-transparent max-md:shadow-none">
                <table className="w-full text-left text-sm max-md:block">
                  <caption className="visually-hidden">Contributor rankings</caption>
                  <thead className="bg-surface-muted text-xs font-semibold tracking-wide text-text-muted uppercase max-md:hidden">
                    <tr>
                      <th scope="col" className="w-20 px-4 py-3">Rank</th>
                      <th scope="col" className="px-4 py-3">Contributor</th>
                      <th scope="col" className="px-4 py-3">Badges</th>
                      <th scope="col" className="px-4 py-3 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line max-md:block max-md:space-y-3 max-md:divide-y-0">
                    {rest.map((entry) => (
                      <RankRow
                        key={entry.user.id}
                        entry={entry}
                        isViewer={viewer?.id === entry.user.id}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Logged-in viewer outside top 20 */}
          {board.viewer && (
            <section aria-label="Your current rank" className="rounded-2xl border border-primary-mist bg-primary-soft/45 p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-wide text-primary-deep uppercase">
                    Your position ({period === "week" ? "this week" : "all time"})
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    #{board.viewer.rank} · {board.viewer.user.name}
                  </p>
                </div>
                <p className="text-2xl font-extrabold text-brand tabular-nums">
                  {board.viewer.points} <span className="text-sm font-semibold text-text-muted">pts</span>
                </p>
              </div>
            </section>
          )}
        </>
      )}

      <BadgesAndPointsCard
        summary={summary}
        loggedIn={Boolean(viewer)}
        showLeaderboardLink={false}
      />
    </div>
  );
}

function RankRow({ entry, isViewer }: { entry: LeaderboardEntry; isViewer: boolean }) {
  const cell =
    "px-4 py-3 align-middle max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:before:text-xs max-md:before:font-semibold max-md:before:text-text-muted max-md:before:content-[attr(data-label)]";

  return (
    <tr className="hover:bg-surface-muted/60 max-md:block max-md:rounded-2xl max-md:border max-md:border-line max-md:bg-surface max-md:p-4">
      <th scope="row" className="px-4 py-3 text-left font-bold tabular-nums max-md:block max-md:px-0 max-md:pb-1">
        #{entry.rank}
      </th>
      <td data-label="Contributor" className={cell}>
        <span className="font-semibold">
          {entry.user.name}
          {isViewer && <span className="ml-1.5 text-xs font-semibold text-primary">(you)</span>}
        </span>
      </td>
      <td data-label="Badges" className={cell}>
        <BadgePills badges={entry.badges} />
      </td>
      <td data-label="Points" className={`${cell} text-right font-bold text-brand tabular-nums`}>
        {entry.points} pts
      </td>
    </tr>
  );
}

function BadgePills({
  badges,
  className,
}: {
  badges: LeaderboardEntry["badges"];
  className?: string;
}) {
  if (badges.length === 0) {
    return <span className="text-xs text-text-muted">No badges yet</span>;
  }
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {badges.map((b) => (
        <li
          key={b.code}
          title={b.name}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-primary-deep"
        >
          <BadgeIcon name={b.icon} className="size-3.5 text-primary" />
          <span>{b.name}</span>
        </li>
      ))}
    </ul>
  );
}
