import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, CheckCircle2, PlayCircle, Send, type LucideIcon } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import type { PublicUser } from "@/server/dao/user.dao";
import { cardStateFor } from "@/server/card-state";
import { bookmarkService } from "@/server/services/bookmark.service";
import { progressService } from "@/server/services/progress.service";
import { resourceService } from "@/server/services/resource.service";
import { noteService } from "@/server/services/note.service";
import { gamificationService } from "@/server/services/gamification.service";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import { ResourceActions } from "@/components/resources/ResourceActions";
import { BadgesAndPointsCard } from "@/components/gamification/BadgesAndPointsCard";
import { FadeIn } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import { ActivityHeatmap, CategoryProgressBars, StreakBadge } from "./ProgressCharts";
import { SubmissionsTable } from "./SubmissionsTable";
import { NotesTab } from "./NotesTab";

export const metadata: Metadata = { title: "Dashboard" };

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "saved", label: "Saved" },
  { id: "submissions", label: "My submissions" },
  { id: "notes", label: "My notes" },
] as const;
type TabId = (typeof TABS)[number]["id"];

/** Everything about me: stats, progress, saved resources and my submissions. Tabs are plain links. */
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const { tab: rawTab } = await searchParams;
  const tab: TabId = TABS.find((t) => t.id === rawTab)?.id ?? "overview";

  const [summary, savedCount, submissions, noteCount] = await Promise.all([
    progressService.summary(user.id),
    bookmarkService.count(user.id),
    resourceService.listMine(user.id),
    noteService.countMine(user.id),
  ]);
  const approved = submissions.filter((s) => s.status === "APPROVED").length;
  const waiting = submissions.filter((s) => s.status === "PENDING").length;

  const stats: { label: string; value: number; detail?: string; icon: LucideIcon }[] = [
    { label: "Saved", value: savedCount, icon: Bookmark },
    { label: "In progress", value: summary.counts.IN_PROGRESS, icon: PlayCircle },
    { label: "Completed", value: summary.counts.COMPLETED, icon: CheckCircle2 },
    { label: "Submissions", value: submissions.length, detail: `${approved} approved · ${waiting} waiting`, icon: Send },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-normal tracking-wide sm:text-4xl">Hi, {user.name}</h1>
            <p className="mt-1 text-text-muted">Here is how your learning is going.</p>
          </div>
          <StreakBadge current={summary.currentStreak} longest={summary.longestStreak} />
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(({ label, value, detail, icon: Icon }) => (
            <li key={label} className="rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-text-muted">
                <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary-deep">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {label}
              </div>
              <p className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
              {detail && <p className="mt-0.5 text-xs text-text-muted">{detail}</p>}
            </li>
          ))}
        </ul>
      </FadeIn>

      <nav aria-label="Dashboard sections" className="mt-8 border-b border-line">
        <ul className="-mb-px flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const current = t.id === tab;
            return (
              <li key={t.id} className="shrink-0">
                <Link
                  href={t.id === "overview" ? "/dashboard" : `/dashboard?tab=${t.id}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center border-b-2 px-3 text-sm sm:px-4 font-semibold whitespace-nowrap transition-colors",
                    current
                      ? "border-primary text-primary-deep"
                      : "border-transparent text-text-muted hover:border-line hover:text-text-main",
                  )}
                >
                  {t.label}
                  {t.id === "saved" && <TabCount n={savedCount} />}
                  {t.id === "submissions" && <TabCount n={submissions.length} />}
                  {t.id === "notes" && <TabCount n={noteCount} />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6">
        {tab === "overview" && <OverviewTab user={user} summary={summary} />}
        {tab === "saved" && <SavedTab user={user} />}
        {tab === "submissions" && (
          <section aria-labelledby="submissions-heading">
            <h2 id="submissions-heading" className="visually-hidden">
              My submissions
            </h2>
            <SubmissionsTable submissions={submissions} />
          </section>
        )}
        {tab === "notes" && <NotesTab userId={user.id} />}
      </div>
    </div>
  );
}

function TabCount({ n }: { n: number }) {
  return (
    <span className="ml-2 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-bold text-text-muted tabular-nums">
      {n}
    </span>
  );
}

async function OverviewTab({
  user,
  summary,
}: {
  user: PublicUser;
  summary: Awaited<ReturnType<typeof progressService.summary>>;
}) {
  const [continueLearning, badges] = await Promise.all([
    progressService.listInProgress(user.id, 6),
    gamificationService.getUserSummary(user.id),
  ]);
  const cardState = await cardStateFor(
    user,
    continueLearning.map((r) => r.id),
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="bars-heading" className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <h2 id="bars-heading" className="text-lg font-bold tracking-tight">
            Progress by category
          </h2>
          <p className="mb-5 text-sm text-text-muted">Done out of the resources you track.</p>
          <CategoryProgressBars items={summary.perCategory} />
        </section>

        <section aria-labelledby="heatmap-heading" className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="heatmap-heading" className="text-lg font-bold tracking-tight">
                Study activity
              </h2>
              <p className="text-sm text-text-muted">The last 16 weeks (Bangladesh time).</p>
            </div>
            <StreakBadge current={summary.currentStreak} longest={summary.longestStreak} />
          </div>
          <ActivityHeatmap days={summary.heatmap} />
        </section>
      </div>

      <section aria-labelledby="continue-heading">
        <h2 id="continue-heading" className="mb-4 font-display text-2xl font-normal tracking-wide text-brand">
          Continue learning
        </h2>
        <ResourceGrid
          resources={continueLearning}
          renderActions={(r) => <ResourceActions resource={r} state={cardState} />}
          emptyText="Nothing in progress. Mark a resource as In progress to see it here."
          emptyAction={{ href: "/browse", label: "Browse resources" }}
        />
      </section>

      <BadgesAndPointsCard summary={badges} loggedIn />
    </div>
  );
}

async function SavedTab({ user }: { user: PublicUser }) {
  const saved = await bookmarkService.list(user.id);
  const cardState = await cardStateFor(
    user,
    saved.map((r) => r.id),
  );
  return (
    <section aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="visually-hidden">
        Saved resources
      </h2>
      <ResourceGrid
        resources={saved}
        renderActions={(r) => <ResourceActions resource={r} state={cardState} />}
        emptyText="You have not saved anything yet."
        emptyAction={{ href: "/browse", label: "Browse resources to save" }}
      />
    </section>
  );
}
