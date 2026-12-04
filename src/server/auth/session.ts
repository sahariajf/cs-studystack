import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { fail } from "@/lib/api-response";
import { userDao } from "@/server/dao/user.dao";

/**
 * The logged-in user, read fresh from the database on every request
 * (once per request thanks to React cache). Returns null when logged out,
 * when the account was deleted, or when an admin suspended it, so
 * suspensions and role changes take effect immediately.
 */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await userDao.findPublicById(id);
  if (!user || user.isSuspended) return null;
  return user;
});

/** For pages and server actions: send logged-out visitors to the login page. */
export async function requireUser(returnTo?: string) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(returnTo ? `/login?callbackUrl=${encodeURIComponent(returnTo)}` : "/login");
  }
  return user;
}

/** For admin pages and actions: anyone who is not an admin goes back home. */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

/**
 * For API route handlers. Usage:
 *   const { user, response } = await authorizeApi({ admin: true });
 *   if (!user) return response;
 */
export async function authorizeApi(options: { admin?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: fail("Please log in first.", 401) } as const;
  if (options.admin && user.role !== "ADMIN") {
    return { user: null, response: fail("Only admins can do this.", 403) } as const;
  }
  return { user, response: null } as const;
}
