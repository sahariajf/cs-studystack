"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Flag,
  ShieldCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { NotificationType } from "@/generated/prisma/enums";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types/notification";

export interface NotificationGroup {
  label: "Today" | "Yesterday" | "Earlier";
  items: NotificationItem[];
}

const TYPE_ICON: Record<NotificationType, { icon: LucideIcon; tone: string; label: string }> = {
  APPROVAL: { icon: CheckCircle2, tone: "bg-approved-soft text-primary-deep", label: "Approved" },
  REJECTION: { icon: XCircle, tone: "bg-rejected-soft text-rejected", label: "Not approved" },
  ROLE_CHANGE: { icon: ShieldCheck, tone: "bg-primary-soft text-primary-deep", label: "Role change" },
  REPORT_UPDATE: { icon: Flag, tone: "bg-pending-soft text-text-main", label: "Report update" },
  BADGE: { icon: Award, tone: "bg-primary-soft text-primary-deep", label: "Badge" },
  SYSTEM: { icon: Bell, tone: "bg-surface-muted text-text-main", label: "Announcement" },
};

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hour: "numeric",
  minute: "2-digit",
});
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** The grouped list: clicking one marks it read and opens its link. */
export function NotificationsList({ groups, unread }: { groups: NotificationGroup[]; unread: number }) {
  const router = useRouter();
  // Read state is kept here too, so a click shows at once without waiting for the refresh.
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [busyAll, setBusyAll] = useState(false);
  const [, startTransition] = useTransition();

  const isRead = (n: NotificationItem) => n.isRead || readIds.has(n.id);
  // The server count covers every page; subtract the ones read here since the page loaded.
  const readHere = groups.flatMap((g) => g.items).filter((n) => !n.isRead && readIds.has(n.id)).length;
  const unreadTotal = Math.max(0, unread - readHere);

  async function open(n: NotificationItem) {
    if (!isRead(n)) {
      setReadIds((s) => new Set(s).add(n.id));
      const res = await apiFetch(`/api/notifications/${n.id}/read`, { method: "PUT" });
      if (!res.success) {
        setReadIds((s) => {
          const next = new Set(s);
          next.delete(n.id);
          return next;
        });
        toast.error(res.error);
        return;
      }
    }
    startTransition(() => {
      if (n.link) router.push(n.link);
      router.refresh();
    });
  }

  async function markAll() {
    setBusyAll(true);
    const res = await apiFetch<{ updated: number }>("/api/notifications/read-all", { method: "PUT" });
    setBusyAll(false);
    if (!res.success) return toast.error(res.error);
    setReadIds(new Set(groups.flatMap((g) => g.items.map((n) => n.id))));
    toast.success(res.data.updated > 0 ? "All notifications marked as read." : "Everything was already read.");
    startTransition(() => router.refresh());
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-normal tracking-wide">Notifications</h1>
          <p className="mt-1 text-text-muted" aria-live="polite">
            {unreadTotal > 0 ? `${unreadTotal} unread` : "You are all caught up."}
          </p>
        </div>
        {groups.length > 0 && (
          <Button variant="secondary" size="sm" loading={busyAll} onClick={markAll} disabled={unreadTotal === 0}>
            {!busyAll && <CheckCheck className="size-4" aria-hidden="true" />}
            Mark all as read
          </Button>
        )}
      </div>

      {groups.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
            <BellOff className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-semibold">No notifications yet.</p>
          <Link href="/submit" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
            Share a resource and we will tell you when it is live
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groups.map((group) => (
            <section key={group.label} aria-labelledby={`group-${group.label}`}>
              <h2
                id={`group-${group.label}`}
                className="mb-3 text-xs font-bold tracking-wide text-text-muted uppercase"
              >
                {group.label}
              </h2>
              <ul className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                {group.items.map((n) => {
                  const read = isRead(n);
                  const { icon: Icon, tone, label } = TYPE_ICON[n.type];
                  return (
                    <li key={n.id} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        onClick={() => open(n)}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-muted focus-visible:-outline-offset-2",
                          !read && "bg-primary-soft/40",
                        )}
                      >
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone)}>
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-sm", read ? "text-text-main" : "font-semibold")}>
                            <span className="visually-hidden">{read ? "" : "Unread. "}{label}: </span>
                            {n.message}
                          </span>
                          <span className="mt-0.5 block text-xs text-text-muted">
                            {(group.label === "Earlier" ? dateTimeFormat : timeFormat).format(new Date(n.createdAt))}
                            {n.link && " · Open"}
                          </span>
                        </span>
                        {!read && (
                          <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
