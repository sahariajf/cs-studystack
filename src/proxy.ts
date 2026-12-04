import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

/**
 * Fast, cookie-only redirects that run before a page renders.
 * This is a convenience, not the security boundary: every protected page, action and
 * API route still checks the database with requireUser() / requireAdmin() / authorizeApi().
 */
const { auth } = NextAuth(authConfig);

/** Pages that need a logged-in user. */
const PROTECTED_PREFIXES = ["/dashboard", "/submit", "/settings", "/notifications"];
/** Pages only for visitors who are not logged in. */
const GUEST_ONLY = ["/login", "/register"];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;

  if (user && matches(pathname, GUEST_ONLY)) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  const needsLogin = matches(pathname, PROTECTED_PREFIXES) || matches(pathname, ["/admin"]);
  if (!user && needsLogin) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // The admin role is checked by requireAdmin() in the admin layout, against the database,
  // so a promotion or demotion takes effect at once (the cookie's role can be out of date).
  return NextResponse.next();
});

export const config = {
  // Run on pages only: skip API routes, Next.js internals and files with an extension.
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
