import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth/session";
import { statsService } from "@/server/services/stats.service";
import { AdminShell } from "./AdminShell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Admin panel. requireAdmin() re-reads the role from the database, so a demoted admin is refused at once. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const { pendingResources, openReports } = await statsService.navCounts(admin);

  return (
    <AdminShell
      user={{ name: admin.name, email: admin.email }}
      badges={{ pending: pendingResources, reports: openReports }}
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</div>
    </AdminShell>
  );
}
