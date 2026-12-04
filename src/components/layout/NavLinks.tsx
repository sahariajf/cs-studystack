"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavLink } from "./Navbar";

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop links. The current page gets aria-current="page" plus an underline (not colour alone). */
export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {links.map((link) => {
        const current = isCurrent(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text-main",
                "aria-[current=page]:text-primary-deep aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:-bottom-[13px] aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Small-screen menu: a native popover, so Esc and clicking outside close it for free. */
export function MobileNav({ links, loggedIn }: { links: NavLink[]; loggedIn: boolean }) {
  const pathname = usePathname();
  const close = () => document.getElementById("mobile-nav")?.hidePopover();
  return (
    <div className="md:hidden">
      <button
        type="button"
        popoverTarget="mobile-nav"
        className="grid size-10 place-items-center rounded-xl text-text-main hover:bg-surface-muted"
        aria-label="Open menu"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <div
        id="mobile-nav"
        popover="auto"
        className="m-0 h-dvh w-[min(20rem,85vw)] border-l border-line bg-surface p-5 shadow-2xl [inset:0_0_0_auto]"
      >
        <div className="mb-6 flex items-center justify-between">
          <span className="text-sm font-semibold text-text-muted">Menu</span>
          <button
            type="button"
            popoverTarget="mobile-nav"
            popoverTargetAction="hide"
            className="grid size-9 place-items-center rounded-lg hover:bg-surface-muted"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <ul className="space-y-1">
          {links.map((link) => {
            const current = isCurrent(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={current ? "page" : undefined}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-medium text-text-main hover:bg-surface-muted aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-deep"
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          {!loggedIn && (
            <li>
              <Link href="/login" onClick={close} className="flex rounded-xl px-3 py-2.5 font-medium hover:bg-surface-muted">
                Log in
              </Link>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
