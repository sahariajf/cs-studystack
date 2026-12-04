import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { loginSchema } from "@/lib/validation/auth";
import { authService } from "@/server/services/auth.service";

/** Thrown when the password is right but an admin suspended the account. */
export class SuspendedAccountError extends CredentialsSignin {
  code = "suspended";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  logger: {
    // A wrong password is normal, not a server error: keep it out of the error log.
    error(error) {
      if (error instanceof CredentialsSignin) return;
      console.error(error);
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const result = await authService.verifyCredentials(parsed.data.email, parsed.data.password);
        if (result === "suspended") throw new SuspendedAccountError();
        if (!result) return null;

        return {
          id: result.id,
          email: result.email,
          name: result.username,
          username: result.username,
          role: result.role,
        };
      },
    }),
  ],
});
