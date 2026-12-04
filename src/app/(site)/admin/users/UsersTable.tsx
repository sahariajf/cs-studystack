"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import type { Role } from "@/generated/prisma/enums";

export interface UserRow {
  id: string;
  username: string;
  email: string;
  role: Role;
  isSuspended: boolean;
  approvedSubmissionsCount: number;
  createdAt: Date;
}

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "STUDENT", label: "Student" },
  { value: "TRUSTED_CONTRIBUTOR", label: "Trusted contributor" },
  { value: "ADMIN", label: "Admin" },
];

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/**
 * Responsive table: a normal table on wide screens; on small screens each row becomes a
 * card and every cell shows its column name (data-label).
 */
export function UsersTable({ users, currentAdminId }: { users: UserRow[]; currentAdminId: string }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function changeRole(user: UserRow, role: Role) {
    setBusyId(user.id);
    const res = await apiFetch(`/api/admin/users/${user.id}/role`, { method: "PUT", body: { role } });
    setBusyId(null);
    if (!res.success) return toast.error(res.error);
    toast.success(`${user.username} is now ${ROLE_OPTIONS.find((r) => r.value === role)?.label.toLowerCase()}.`);
    startTransition(() => router.refresh());
  }

  async function toggleSuspend(user: UserRow) {
    const suspend = !user.isSuspended;
    if (suspend && !window.confirm(`Suspend ${user.username}? They will not be able to log in.`)) return;
    setBusyId(user.id);
    const res = await apiFetch(`/api/admin/users/${user.id}/suspend`, { method: "PUT", body: { suspended: suspend } });
    setBusyId(null);
    if (!res.success) return toast.error(res.error);
    toast.success(suspend ? `${user.username} has been suspended.` : `${user.username} can log in again.`);
    startTransition(() => router.refresh());
  }

  if (users.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <p className="font-semibold">No users found</p>
        <p className="mt-1 text-sm text-text-muted">Try a different search or role filter.</p>
      </div>
    );
  }

  const cell = "px-4 py-3 align-middle max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:before:text-xs max-md:before:font-semibold max-md:before:text-text-muted max-md:before:content-[attr(data-label)]";

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="users-caption"
      className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface shadow-xs max-md:border-0 max-md:bg-transparent max-md:shadow-none"
    >
      <table className="w-full text-left text-sm max-md:block">
        <caption id="users-caption" className="visually-hidden">
          Registered users
        </caption>
        <thead className="sticky top-0 bg-surface-muted text-xs font-semibold tracking-wide text-text-muted uppercase max-md:hidden">
          <tr>
            <th scope="col" className="px-4 py-3">User</th>
            <th scope="col" className="px-4 py-3">Role</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3">Approved links</th>
            <th scope="col" className="px-4 py-3">Joined</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line max-md:block max-md:space-y-3 max-md:divide-y-0">
          {users.map((user) => {
            const isSelf = user.id === currentAdminId;
            const busy = busyId === user.id;
            return (
              <tr
                key={user.id}
                className="hover:bg-surface-muted/60 max-md:block max-md:rounded-2xl max-md:border max-md:border-line max-md:bg-surface max-md:p-4"
              >
                <th scope="row" className="px-4 py-3 text-left font-normal max-md:block max-md:px-0 max-md:pb-2">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary-deep">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {user.username}
                        {isSelf && <span className="ml-1.5 text-xs font-medium text-text-muted">(you)</span>}
                      </p>
                      <p className="truncate text-text-muted">{user.email}</p>
                    </div>
                  </div>
                </th>
                <td data-label="Role" className={cell}>
                  <label htmlFor={`role-${user.id}`} className="visually-hidden">
                    Role for {user.username}
                  </label>
                  <select
                    id={`role-${user.id}`}
                    value={user.role}
                    disabled={isSelf || busy}
                    onChange={(e) => changeRole(user, e.target.value as Role)}
                    className="h-9 rounded-lg border border-line bg-surface px-2 text-sm focus:border-primary focus:outline-none disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </td>
                <td data-label="Status" className={cell}>
                  {user.isSuspended ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rejected-soft px-2.5 py-1 text-xs font-semibold text-rejected">
                      <span className="size-1.5 rounded-full bg-rejected" aria-hidden="true" /> Suspended
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-approved-soft px-2.5 py-1 text-xs font-semibold text-primary-deep">
                      <span className="size-1.5 rounded-full bg-approved" aria-hidden="true" /> Active
                    </span>
                  )}
                </td>
                <td data-label="Approved links" className={`${cell} tabular-nums`}>
                  {user.approvedSubmissionsCount}
                </td>
                <td data-label="Joined" className={`${cell} whitespace-nowrap text-text-muted`}>
                  {dateFormat.format(new Date(user.createdAt))}
                </td>
                <td className="px-4 py-3 text-right max-md:block max-md:px-0 max-md:pt-3">
                  {!isSelf && user.role !== "ADMIN" && (
                    <Button
                      size="sm"
                      variant={user.isSuspended ? "secondary" : "ghost"}
                      loading={busy}
                      onClick={() => toggleSuspend(user)}
                      className={user.isSuspended ? "" : "text-rejected hover:bg-rejected-soft hover:text-rejected"}
                    >
                      {!busy &&
                        (user.isSuspended ? (
                          <RotateCcw className="size-4" aria-hidden="true" />
                        ) : (
                          <Ban className="size-4" aria-hidden="true" />
                        ))}
                      {user.isSuspended ? "Re-activate" : "Suspend"}
                      <span className="visually-hidden"> {user.username}</span>
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
