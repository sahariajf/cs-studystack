"use client";

import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, Settings, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import type { Role } from "@/generated/prisma/enums";

const ROLE_LABEL: Record<Role, string> = {
  STUDENT: "Student",
  TRUSTED_CONTRIBUTOR: "Trusted contributor",
  ADMIN: "Admin",
};

/** Avatar button + account menu (native popover: Esc / outside click close it). */
export function UserMenu({ user }: { user: { username: string; email: string; role: Role } }) {
  const close = () => document.getElementById("user-menu")?.hidePopover();
  const initial = user.username.charAt(0).toUpperCase();

  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-main hover:bg-surface-muted";

  return (
    <>
      <button
        type="button"
        popoverTarget="user-menu"
        className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-2.5 pl-1 shadow-xs hover:border-primary-mist"
        aria-label={`Account menu for ${user.username}`}
      >
        <span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-primary to-primary-deep text-sm font-bold text-surface">
          {initial}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.username}</span>
        <ChevronDown className="size-4 text-text-muted" aria-hidden="true" />
      </button>

      <div
        id="user-menu"
        popover="auto"
        className="m-0 w-64 rounded-2xl border border-line bg-surface p-2 shadow-xl [inset:auto] top-[4.5rem] right-[max(1rem,calc((100vw-80rem)/2+1.5rem))]"
      >
        <div className="border-b border-line px-3 pt-2 pb-3">
          <p className="truncate font-semibold">{user.username}</p>
          <p className="truncate text-sm text-text-muted">{user.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-deep">
            {ROLE_LABEL[user.role]}
          </span>
        </div>
        <ul className="space-y-0.5 py-2">
          <li>
            <Link href="/dashboard" onClick={close} className={item}>
              <LayoutDashboard className="size-4 text-text-muted" aria-hidden="true" /> Dashboard
            </Link>
          </li>
          {user.role === "ADMIN" && (
            <li>
              <Link href="/admin" onClick={close} className={item}>
                <ShieldCheck className="size-4 text-text-muted" aria-hidden="true" /> Admin panel
              </Link>
            </li>
          )}
          <li>
            <Link href="/settings" onClick={close} className={item}>
              <Settings className="size-4 text-text-muted" aria-hidden="true" /> Account settings
            </Link>
          </li>
        </ul>
        <form action={logoutAction} className="border-t border-line pt-2">
          <button type="submit" className={cn(item, "text-rejected hover:bg-rejected-soft")}>
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </button>
        </form>
      </div>
    </>
  );
}
