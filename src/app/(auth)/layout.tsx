import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";

/**
 * Login and register are for visitors. A user who is really logged in (checked against the
 * database, not just the cookie) goes home; a stale cookie of a deleted or suspended account
 * does not lock anyone out of these pages.
 */
export default async function AuthLayout({ children }: LayoutProps<"/">) {
  if (await getCurrentUser()) redirect("/");
  return children;
}
