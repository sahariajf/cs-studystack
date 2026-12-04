import { requireAdmin } from "@/server/auth/session";
import { AdminNav } from "./AdminNav";

/** Admin area: sidebar on the left, page on the right. Only admins get past requireAdmin(). */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[15rem_1fr]">
      <AdminNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
