import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/server/auth/session";
import { moderationService } from "@/server/services/moderation.service";
import { listAdminResourcesQuery } from "@/lib/validation/moderation";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ModerationTable } from "./ModerationTable";

export const metadata: Metadata = { title: "Pending review" };

export default async function AdminPendingPage({ searchParams }: PageProps<"/admin/pending">) {
  await requireAdmin();
  const parsed = listAdminResourcesQuery.parse(await searchParams);
  const activeStatus = parsed.status === "FLAGGED" ? "FLAGGED" : "PENDING";
  const result = await moderationService.listResources({ status: activeStatus, page: parsed.page });

  const pageHref = (page: number) => `/admin/pending?status=${activeStatus}&page=${page}`;

  return (
    <div>
      <h1 className="text-3xl font-display font-normal tracking-wide">Moderation queue</h1>
      <p className="mt-1 text-text-muted">
        Check student submissions before they go live, and review flagged links.
      </p>

      <nav aria-label="Moderation queues" className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/admin/pending?status=PENDING"
          aria-current={activeStatus === "PENDING" ? "page" : undefined}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
            activeStatus === "PENDING"
              ? "border-primary bg-primary text-surface"
              : "border-line bg-surface text-text-muted hover:bg-surface-muted hover:text-text-main",
          )}
        >
          Pending
          <span
            className={cn(
              "rounded-full px-2 py-px text-xs tabular-nums",
              activeStatus === "PENDING"
                ? "bg-surface/20 text-surface"
                : "bg-pending-soft text-text-main",
            )}
          >
            {result.counts.pending}
          </span>
        </Link>
        <Link
          href="/admin/pending?status=FLAGGED"
          aria-current={activeStatus === "FLAGGED" ? "page" : undefined}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
            activeStatus === "FLAGGED"
              ? "border-primary bg-primary text-surface"
              : "border-line bg-surface text-text-muted hover:bg-surface-muted hover:text-text-main",
          )}
        >
          Flagged
          <span
            className={cn(
              "rounded-full px-2 py-px text-xs tabular-nums",
              activeStatus === "FLAGGED"
                ? "bg-surface/20 text-surface"
                : "bg-rejected-soft text-rejected",
            )}
          >
            {result.counts.flagged}
          </span>
        </Link>
      </nav>

      <ModerationTable items={result.items} queue={activeStatus} />

      {result.total > 0 && (
        <nav aria-label="Pagination" className="mt-5 flex items-center justify-between text-sm text-text-muted">
          <p>
            {result.total} resource{result.total === 1 ? "" : "s"} · page {result.page} of {result.pageCount}
          </p>
          <div className="flex gap-2">
            <Link
              href={pageHref(result.page - 1)}
              aria-disabled={result.page <= 1}
              tabIndex={result.page <= 1 ? -1 : undefined}
              className={cn(
                buttonClasses({ variant: "secondary", size: "sm" }),
                result.page <= 1 && "pointer-events-none opacity-50",
              )}
            >
              <ChevronLeft className="size-4" aria-hidden="true" /> Previous
            </Link>
            <Link
              href={pageHref(result.page + 1)}
              aria-disabled={result.page >= result.pageCount}
              tabIndex={result.page >= result.pageCount ? -1 : undefined}
              className={cn(
                buttonClasses({ variant: "secondary", size: "sm" }),
                result.page >= result.pageCount && "pointer-events-none opacity-50",
              )}
            >
              Next <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
