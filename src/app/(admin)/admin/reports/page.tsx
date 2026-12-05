import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/server/auth/session";
import { reportService } from "@/server/services/report.service";
import { listAdminReportsQuery } from "@/lib/validation/report";
import { cn } from "@/lib/utils";
import type { ReportStatus } from "@/generated/prisma/enums";
import { ReportsQueue } from "./ReportsQueue";

export const metadata: Metadata = { title: "Reports" };

const TABS: { status: ReportStatus; label: string }[] = [
  { status: "PENDING", label: "Pending" },
  { status: "RESOLVED", label: "Resolved" },
  { status: "DISMISSED", label: "Dismissed" },
];

export default async function AdminReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  await requireAdmin();
  const { status } = listAdminReportsQuery.parse(await searchParams);
  const groups = await reportService.listGroupedForAdmin(status);

  return (
    <div>
      <h1 className="text-3xl font-display font-normal tracking-wide">Reports</h1>
      <p className="mt-1 text-text-muted">
        Review broken links, outdated material, and spam reported by students.
      </p>

      <nav aria-label="Report statuses" className="mt-6 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = status === tab.status;
          return (
            <Link
              key={tab.status}
              href={`/admin/reports?status=${tab.status}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-surface"
                  : "border-line bg-surface text-text-muted hover:bg-surface-muted hover:text-text-main",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <ReportsQueue groups={groups} status={status} />
    </div>
  );
}
