import Link from "next/link";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserGamificationSummary } from "@/types/gamification";
import { BadgeIcon } from "./BadgeIcon";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export interface BadgesAndPointsCardProps {
  summary: UserGamificationSummary;
  loggedIn: boolean;
  /** Set false when already on /leaderboard so the card does not link to itself. */
  showLeaderboardLink?: boolean;
}

/**
 * "Your badges & points" card (ready for the dashboard Overview tab and /leaderboard).
 * Earned badges are shown in colour; locked badges are grey with "How to earn" text.
 */
export function BadgesAndPointsCard({
  summary,
  loggedIn,
  showLeaderboardLink = true,
}: BadgesAndPointsCardProps) {
  const earnedCount = summary.badges.filter((b) => b.earnedAt !== null).length;

  return (
    <section
      aria-labelledby="badges-points-heading"
      className="rounded-2xl border border-line bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="badges-points-heading"
            className="font-display text-2xl font-normal tracking-wide text-brand"
          >
            {loggedIn ? "Your badges & points" : "Badges & how to earn points"}
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            {loggedIn
              ? `${earnedCount} of ${summary.badges.length} badges earned.`
              : "Share approved resources, write helpful reviews, and report broken links to earn points."}
          </p>
        </div>

        {showLeaderboardLink && (
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            See leaderboard
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {loggedIn && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-muted/60 px-4 py-3">
            <p className="text-xs font-bold tracking-wide text-text-muted uppercase">All-time points</p>
            <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold tabular-nums">
              <Sparkles className="size-5 text-primary" aria-hidden="true" />
              {summary.totalPoints}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface-muted/60 px-4 py-3">
            <p className="text-xs font-bold tracking-wide text-text-muted uppercase">This week</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">{summary.weeklyPoints} pts</p>
          </div>
        </div>
      )}

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {summary.badges.map((badge) => {
          const earned = badge.earnedAt !== null;
          return (
            <li
              key={badge.code}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 transition-colors",
                earned
                  ? "border-primary-mist bg-primary-soft/45 text-text-main"
                  : "border-line bg-surface-muted/70 text-text-muted",
              )}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-xl",
                  earned
                    ? "bg-primary text-surface shadow-xs"
                    : "border border-line bg-surface text-text-muted",
                )}
              >
                <BadgeIcon name={badge.icon} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className={cn("truncate text-sm font-bold", earned && "text-primary-deep")}>
                    {badge.name}
                  </p>
                  {!earned && <Lock className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />}
                </div>
                <p className="mt-0.5 text-xs leading-snug text-text-muted">
                  {earned ? badge.description : `How to earn: ${badge.description}`}
                </p>
                {earned && badge.earnedAt && (
                  <p className="mt-1.5 text-[11px] font-semibold text-primary">
                    Earned {dateFormat.format(new Date(badge.earnedAt))}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
