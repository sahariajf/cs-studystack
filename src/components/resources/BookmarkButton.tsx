"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface BookmarkButtonProps {
  resourceId: string;
  resourceTitle: string;
  /** Is it in my bookmarks now? Load the ids once per page with bookmarkService.idsFor(). */
  saved: boolean;
  /** Logged out: the button links to the login page and comes back here afterwards. */
  loggedIn: boolean;
}

/** "Save" / "Saved" toggle for the ResourceCard `actions` slot. Updates at once, rolls back on error. */
export function BookmarkButton({ resourceId, resourceTitle, saved, loggedIn }: BookmarkButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSaved, setIsSaved] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
        className={buttonClasses({ variant: "ghost", size: "sm" })}
      >
        <Bookmark className="size-4" aria-hidden="true" />
        Save
        <span className="visually-hidden">: {resourceTitle} (log in first)</span>
      </Link>
    );
  }

  async function toggle() {
    if (busy) return;
    const next = !isSaved;
    setIsSaved(next); // optimistic; undone below if the server says no
    setBusy(true);
    const res = next
      ? await apiFetch("/api/bookmarks", { method: "POST", body: { resourceId } })
      : await apiFetch(`/api/bookmarks/${resourceId}`, { method: "DELETE" });
    setBusy(false);
    if (!res.success) {
      setIsSaved(!next);
      return toast.error(res.error);
    }
    toast.success(next ? "Saved to your dashboard." : "Removed from saved.");
    startTransition(() => router.refresh());
  }

  const Icon = isSaved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      onClick={toggle}
      className={buttonClasses({
        variant: "ghost",
        size: "sm",
        className: cn(isSaved && "bg-primary-soft text-primary-deep hover:bg-primary-soft hover:text-primary-deep"),
      })}
    >
      <Icon className={cn("size-4", isSaved && "fill-primary-mist")} aria-hidden="true" />
      {isSaved ? "Saved" : "Save"}
      <span className="visually-hidden">: {resourceTitle}</span>
    </button>
  );
}
