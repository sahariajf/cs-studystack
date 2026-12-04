import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { requireAdmin } from "@/server/auth/session";
import { userService } from "@/server/services/user.service";
import { listUsersQuery } from "@/lib/validation/user";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UsersTable } from "./UsersTable";
import { AddUserButton } from "./AddUserDialog";

export const metadata: Metadata = { title: "Users" };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ROLE_FILTERS = [
  { value: "", label: "All roles" },
  { value: "STUDENT", label: "Students" },
  { value: "TRUSTED_CONTRIBUTOR", label: "Trusted contributors" },
  { value: "ADMIN", label: "Admins" },
];

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const admin = await requireAdmin();
  const query = listUsersQuery.parse(await searchParams);
  const [result, counts] = await Promise.all([userService.listUsers(query), userService.countByRole()]);

  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    if (query.q) params.set("q", query.q);
    if (query.role) params.set("role", query.role);
    params.set("page", String(page));
    return `/admin/users?${params}`;
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-normal tracking-wide">Users</h1>
          <p className="mt-1 text-text-muted">
            {plural(counts.STUDENT, "student")} · {plural(counts.TRUSTED_CONTRIBUTOR, "trusted contributor")} ·{" "}
            {plural(counts.ADMIN, "admin")}
          </p>
        </div>
        <AddUserButton />
      </div>

      <form method="get" role="search" aria-label="Filter users" className="mt-6 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <label htmlFor="user-search" className="visually-hidden">Search by name or email</label>
          <input
            id="user-search"
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder="Search by name or email"
            autoComplete="off"
            spellCheck={false}
            className="h-10 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <label htmlFor="role-filter" className="visually-hidden">Role</label>
        <select
          id="role-filter"
          name="role"
          defaultValue={query.role ?? ""}
          className="h-10 rounded-xl border border-line bg-surface px-3 text-sm focus:border-primary focus:outline-none"
        >
          {ROLE_FILTERS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        <button type="submit" className={buttonClasses({ variant: "dark" })}>Filter</button>
      </form>

      <UsersTable users={result.items} currentAdminId={admin.id} />

      <nav aria-label="Pagination" className="mt-5 flex items-center justify-between text-sm text-text-muted">
        <p>
          {result.total} user{result.total === 1 ? "" : "s"} · page {result.page} of {result.pageCount}
        </p>
        <div className="flex gap-2">
          <Link
            href={pageHref(result.page - 1)}
            aria-disabled={result.page <= 1}
            className={cn(buttonClasses({ variant: "secondary", size: "sm" }), result.page <= 1 && "pointer-events-none opacity-50")}
          >
            <ChevronLeft className="size-4" aria-hidden="true" /> Previous
          </Link>
          <Link
            href={pageHref(result.page + 1)}
            aria-disabled={result.page >= result.pageCount}
            className={cn(buttonClasses({ variant: "secondary", size: "sm" }), result.page >= result.pageCount && "pointer-events-none opacity-50")}
          >
            Next <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </div>
  );
}
