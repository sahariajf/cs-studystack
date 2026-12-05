import type { Metadata } from "next";
import Link from "next/link";
import { BookCheck, Flag, FolderTree, Hourglass, UserX, Users } from "lucide-react";
import { statsService } from "@/server/services/stats.service";
import { WeeklySubmissionsChart } from "@/components/admin/charts/WeeklySubmissionsChart";
import { StatusBreakdown } from "@/components/admin/charts/StatusBreakdown";
import { CategoryBars } from "@/components/admin/charts/CategoryBars";
import { TopContributors } from "@/components/admin/charts/TopContributors";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  const [counts, charts] = await Promise.all([statsService.adminOverview(), statsService.adminCharts()]);
  const cards = [
    { label: "Pending review", value: counts.resourcesPending, icon: Hourglass, href: "/admin/pending", tone: "bg-pending-soft text-pending" },
    { label: "Open reports", value: counts.reportsPending, icon: Flag, href: "/admin/reports", tone: "bg-rejected-soft text-rejected" },
    { label: "Live resources", value: counts.resourcesApproved, icon: BookCheck, href: "/browse", tone: "bg-approved-soft text-approved" },
    { label: "Users", value: counts.users, icon: Users, href: "/admin/users", tone: "bg-primary-soft text-primary-deep" },
    { label: "Suspended", value: counts.suspendedUsers, icon: UserX, href: "/admin/users", tone: "bg-surface-muted text-text-muted" },
    { label: "Categories", value: counts.categories, icon: FolderTree, href: "/admin/categories", tone: "bg-primary-soft text-primary-deep" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-display font-normal tracking-wide">Overview</h1>
      <p className="mt-1 text-text-muted">What needs your attention today.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href, tone }) => (
          <li key={label}>
            <Link
              href={href}
              className="group flex items-center justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <p className="text-sm font-medium text-text-muted">{label}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
              </div>
              <span className={`grid size-11 place-items-center rounded-xl ${tone}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="activity-heading" className="mt-10">
        <h2 id="activity-heading" className="text-xl font-bold">
          Activity
        </h2>
        <p className="mt-1 text-sm text-text-muted">How the library is growing and who is helping it grow.</p>
        <div className="mt-5 grid gap-4 lg:grid-cols-5">
          <WeeklySubmissionsChart weeks={charts.weekly} className="lg:col-span-3" />
          <StatusBreakdown statuses={charts.statuses} className="lg:col-span-2" />
          <CategoryBars categories={charts.categories} more={charts.otherCategories} className="lg:col-span-3" />
          <TopContributors contributors={charts.contributors} className="lg:col-span-2" />
        </div>
      </section>
    </div>
  );
}
