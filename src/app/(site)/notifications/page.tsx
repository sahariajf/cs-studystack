import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { notificationService } from "@/server/services/notification.service";
import { listNotificationsQuery } from "@/lib/validation/notification";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addDays, dhakaDayKey } from "@/lib/study-day";
import { NotificationsList, type NotificationGroup } from "./NotificationsList";

export const metadata: Metadata = { title: "Notifications" };

/** My notifications grouped by Today / Yesterday / Earlier (Bangladesh time). */
export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const user = await requireUser("/notifications");
  const { page } = listNotificationsQuery.parse(await searchParams);
  const result = await notificationService.listMine(user.id, page);

  const today = dhakaDayKey();
  const yesterday = addDays(today, -1);
  const groups: NotificationGroup[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const n of result.items) {
    const day = dhakaDayKey(new Date(n.createdAt));
    groups[day === today ? 0 : day === yesterday ? 1 : 2].items.push(n);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <NotificationsList groups={groups.filter((g) => g.items.length > 0)} unread={result.unread} />

      {result.pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-text-muted">
          <p>
            Page {result.page} of {result.pageCount}
          </p>
          <div className="flex gap-2">
            <Link
              href={`/notifications?page=${result.page - 1}`}
              aria-disabled={result.page <= 1}
              tabIndex={result.page <= 1 ? -1 : undefined}
              className={cn(
                buttonClasses({ variant: "secondary", size: "sm" }),
                result.page <= 1 && "pointer-events-none opacity-50",
              )}
            >
              <ChevronLeft className="size-4" aria-hidden="true" /> Newer
            </Link>
            <Link
              href={`/notifications?page=${result.page + 1}`}
              aria-disabled={result.page >= result.pageCount}
              tabIndex={result.page >= result.pageCount ? -1 : undefined}
              className={cn(
                buttonClasses({ variant: "secondary", size: "sm" }),
                result.page >= result.pageCount && "pointer-events-none opacity-50",
              )}
            >
              Older <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
