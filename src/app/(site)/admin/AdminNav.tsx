"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, FolderTree, Hourglass, LayoutGrid, Users } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/pending", label: "Pending review", icon: Hourglass },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="lg:sticky lg:top-24 lg:self-start">
      <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-text-muted uppercase">Admin panel</p>
      <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const current = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface hover:text-text-main aria-[current=page]:bg-surface aria-[current=page]:text-primary-deep aria-[current=page]:shadow-xs aria-[current=page]:ring-1 aria-[current=page]:ring-line"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
