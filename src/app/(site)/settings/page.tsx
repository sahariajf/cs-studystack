import type { Metadata } from "next";
import { CalendarDays, Mail, ShieldCheck, User } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata: Metadata = { title: "Account settings" };

const ROLE_LABEL = { STUDENT: "Student", TRUSTED_CONTRIBUTOR: "Trusted contributor", ADMIN: "Admin" } as const;

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  const joined = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(user.createdAt);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-display font-normal tracking-wide">Account settings</h1>
      <p className="mt-1 text-text-muted">Your profile and password.</p>

      <section aria-labelledby="profile-heading" className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <h2 id="profile-heading" className="font-semibold">Profile</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { icon: User, label: "Name", value: user.name },
            { icon: Mail, label: "Email", value: user.email },
            { icon: ShieldCheck, label: "Role", value: ROLE_LABEL[user.role] },
            { icon: CalendarDays, label: "Member since", value: joined },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 rounded-xl bg-surface-muted p-3">
              <Icon className="mt-0.5 size-4 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs font-medium text-text-muted">{label}</dt>
                <dd className="truncate font-medium">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="password-heading" className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <h2 id="password-heading" className="font-semibold">Change password</h2>
        <p className="mt-1 text-sm text-text-muted">You stay logged in on this device after changing it.</p>
        <ChangePasswordForm accountEmail={user.email} />
      </section>
    </div>
  );
}
