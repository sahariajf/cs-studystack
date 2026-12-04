import type { NextAuthConfig } from "next-auth";

/**
 * Auth.js settings that do not touch the database.
 * proxy.ts uses only this file, so redirects stay fast (they read the session cookie only).
 * src/auth.ts adds the email + password provider on top.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      // `user` is only present right after login: copy what we need into the cookie.
      if (user) {
        token.id = user.id as string;
        token.username = user.username;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.username = token.username;
      session.user.role = token.role;
      return session;
    },
  },
} satisfies NextAuthConfig;
