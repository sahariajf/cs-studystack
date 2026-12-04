"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  Flag,
  FolderTree,
  Hourglass,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";

interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "pending" | "reports";
}

const NAV: AdminNavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/pending", label: "Pending review", icon: Hourglass, badge: "pending" },
  { href: "/admin/reports", label: "Reports", icon: Flag, badge: "reports" },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export interface AdminShellProps {
  user: { name: string; email: string };
  badges: { pending: number; reports: number };
  children: React.ReactNode;
}

/** Admin panel layout: dark sidebar, light top bar, drawer on phones. */
export function AdminShell({ user, badges, children }: AdminShellProps) {
  const pathname = usePathname();
  // The drawer remembers the page it was opened on, so moving to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const current = NAV.find((item) => isActive(pathname, item.href));

  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
        <Sidebar pathname={pathname} badges={badges} />
      </aside>

      <dialog
        ref={dialogRef}
        aria-label="Admin menu"
        onClose={() => setOpenedOn(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpenedOn(null); // click on the backdrop
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-transparent p-0 backdrop:bg-primary-deep/50 lg:hidden"
      >
        <Sidebar pathname={pathname} badges={badges} onClose={() => setOpenedOn(null)} />
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpenedOn(pathname)}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-label="Open admin menu"
              className="grid size-10 place-items-center rounded-xl border border-line text-text-main hover:bg-surface-muted lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <p className="truncate text-sm text-text-muted">
              Admin <span aria-hidden="true">/</span>{" "}
              <span className="font-semibold text-text-main">{current?.label ?? "Panel"}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-right sm:block">
              <span className="block text-sm leading-tight font-semibold">{user.name}</span>
              <span className="block text-xs text-text-muted">{user.email}</span>
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-primary to-primary-deep text-sm font-bold text-surface">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  pathname,
  badges,
  onClose,
}: {
  pathname: string;
  badges: AdminShellProps["badges"];
  onClose?: () => void;
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-primary-deep text-surface">
      <div aria-hidden="true" className="tech-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative flex h-16 shrink-0 items-center gap-2.5 px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-sage text-primary-deep">
            <Layers className="size-5" strokeWidth={2.25} aria-hidden="true" />
          </span>
          <span className="text-[15px] font-extrabold tracking-tight">CS StudyStack</span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-1.5 text-primary-mist hover:bg-surface/10 hover:text-surface"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="relative px-3 pb-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl bg-surface/5 px-3 py-2 text-sm font-semibold text-sage ring-1 ring-surface/10 transition-colors hover:bg-surface/10"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to the site
        </Link>
      </div>

      <nav aria-label="Admin" className="relative flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.14em] text-primary-mist/80 uppercase">
          Manage
        </p>
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = isActive(pathname, href);
          const count = badge ? badges[badge] : 0;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-surface/10 text-surface" : "text-primary-soft/80 hover:bg-surface/5 hover:text-surface",
              )}
            >
              {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-sage" />}
              <Icon className={cn("size-[18px] shrink-0", active ? "text-sage" : "text-primary-mist/80")} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {count > 0 && (
                <span className="rounded-full bg-pending px-2 py-px text-[11px] font-bold text-primary-deep tabular-nums">
                  {count}
                  <span className="visually-hidden"> waiting</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <form action={logoutAction} className="relative border-t border-surface/10 p-3">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary-soft/80 transition-colors hover:bg-surface/5 hover:text-surface"
        >
          <LogOut className="size-[18px]" aria-hidden="true" /> Log out
        </button>
      </form>
    </div>
  );
}
