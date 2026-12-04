"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Bell,
  ChevronDown,
  Compass,
  FolderHeart,
  House,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { logoutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import type { Role } from "@/generated/prisma/enums";

export interface NavUser {
  name: string;
  email: string;
  role: Role;
  unreadNotifications: number;
}

interface NavItem {
  label: string;
  /** Label under the icon in the mobile bottom bar. */
  short: string;
  href: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", short: "Home", href: "/", icon: House },
  { label: "Browse", short: "Browse", href: "/browse", icon: Compass },
  { label: "Collections", short: "Collections", href: "/collections", icon: FolderHeart },
  { label: "Submit", short: "Submit", href: "/submit", icon: Upload },
];

const ROLE_LABEL: Record<Role, string> = {
  STUDENT: "Student",
  TRUSTED_CONTRIBUTOR: "Trusted contributor",
  ADMIN: "Admin",
};

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Site navigation for everyone:
 * a fixed top bar with icon links, and on phones the same links as a bottom app bar.
 */
export function Navbar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();

  // A slightly stronger bar once the page is scrolled.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bottomItems: NavItem[] = user
    ? [...NAV_ITEMS, { label: "Dashboard", short: "Dashboard", href: "/dashboard", icon: LayoutDashboard }]
    : NAV_ITEMS;

  return (
    <>
      {/* ---------- Top bar (desktop + mobile) ---------- */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-300",
          scrolled
            ? "border-line bg-surface/90 shadow-[0_4px_20px_-12px] shadow-primary-deep/35"
            : "border-transparent bg-surface/70",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-3 py-2 font-display text-[16px] font-normal tracking-wide whitespace-nowrap transition-colors lg:px-3.5",
                    active
                      ? "bg-primary-soft text-primary-deep"
                      : "text-text-muted hover:bg-primary-soft/60 hover:text-primary-deep",
                  )}
                >
                  <Icon className="size-[17px] shrink-0" aria-hidden="true" />
                  {label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  aria-current={isActive(pathname, "/dashboard") ? "page" : undefined}
                  className="hidden min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-surface shadow-md shadow-primary/25 transition-colors hover:bg-primary-hover sm:inline-flex"
                >
                  <LayoutDashboard className="size-[17px]" aria-hidden="true" />
                  Dashboard
                </Link>
                <AccountMenu user={user} />
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-text-muted transition-colors hover:text-primary-deep sm:inline-flex"
                >
                  Sign up
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-surface shadow-md shadow-primary/25 transition-colors hover:bg-primary-hover sm:px-5"
                >
                  <LogIn className="size-[17px]" aria-hidden="true" />
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------- Mobile bottom app bar ---------- */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px] shadow-primary-deep/20 backdrop-blur-md lg:hidden"
      >
        <ul className={cn("grid", bottomItems.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
          {bottomItems.map(({ short, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 pt-2 pb-1.5 font-display text-[12px] font-normal tracking-wide transition-colors",
                    active ? "text-primary-deep" : "text-text-muted hover:text-primary",
                  )}
                >
                  <span className="relative flex h-7 w-12 items-center justify-center">
                    {active && (
                      <motion.span
                        layoutId="bottom-nav-pill"
                        className="absolute inset-0 rounded-full bg-primary-soft"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                    <Icon className="relative size-5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                  </span>
                  <span className="leading-none">{short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Avatar button + account menu (native popover: Esc and outside click close it). */
function AccountMenu({ user }: { user: NavUser }) {
  const close = () => document.getElementById("account-menu")?.hidePopover();
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-main hover:bg-surface-muted";

  return (
    <>
      <button
        type="button"
        popoverTarget="account-menu"
        aria-label={`Account menu for ${user.name}`}
        className="relative flex items-center gap-1.5 rounded-full border border-line bg-surface p-1 pr-2 shadow-xs transition-colors hover:border-primary-mist"
      >
        <span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-primary to-primary-deep text-sm font-bold text-surface">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <ChevronDown className="size-4 text-text-muted" aria-hidden="true" />
        {user.unreadNotifications > 0 && (
          <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-pending ring-2 ring-surface">
            <span className="visually-hidden">{user.unreadNotifications} unread notifications</span>
          </span>
        )}
      </button>

      <div
        id="account-menu"
        popover="auto"
        className="m-0 w-64 rounded-2xl border border-line bg-surface p-1.5 shadow-xl [inset:auto] top-[4.25rem] right-[max(1rem,calc((100vw-80rem)/2+2rem))]"
      >
        <div className="border-b border-line px-3 pt-2 pb-3">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-text-muted">{user.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-deep">
            {ROLE_LABEL[user.role]}
          </span>
        </div>
        <ul className="space-y-0.5 py-1.5">
          <li>
            <Link href="/notifications" onClick={close} className={item}>
              <Bell className="size-4 text-text-muted" aria-hidden="true" />
              <span className="flex-1">Notifications</span>
              {user.unreadNotifications > 0 && (
                <span className="rounded-full bg-pending px-2 py-px text-[11px] font-bold text-surface tabular-nums">
                  {user.unreadNotifications}
                </span>
              )}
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
        <form action={logoutAction} className="border-t border-line pt-1.5">
          <button type="submit" className={cn(item, "text-rejected hover:bg-rejected-soft")}>
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </button>
        </form>
      </div>
    </>
  );
}
