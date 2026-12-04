"use server";

import { z } from "zod";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validation/auth";
import { authService } from "@/server/services/auth.service";
import { AppError } from "@/server/errors";

export interface AuthFormState {
  error?: string;
  fieldErrors?: Partial<Record<"username" | "email" | "password", string>>;
  values?: { email?: string; username?: string };
}

/** Only allow redirects to pages on this site (blocks "//evil.com" style open redirects). */
function safeCallbackUrl(value: FormDataEntryValue | null) {
  const url = typeof value === "string" ? value : "";
  return url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\") ? url : "/";
}

function firstErrors(error: z.ZodError) {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(
    Object.entries(flat).map(([key, messages]) => [key, messages?.[0]]),
  ) as AuthFormState["fieldErrors"];
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: formData.get("email"), password: formData.get("password") };
  const email = typeof raw.email === "string" ? raw.email : "";
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: firstErrors(parsed.error), values: { email } };
  }

  try {
    // On success signIn throws Next.js's redirect, which must be re-thrown (see below).
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        const suspended = (error as AuthError & { code?: string }).code === "suspended";
        return {
          error: suspended
            ? "This account has been suspended. Please contact an admin."
            : "Wrong email or password.",
          values: { email },
        };
      }
      return { error: "We could not log you in. Please try again.", values: { email } };
    }
    throw error;
  }
  return {};
}

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  };
  const values = {
    username: typeof raw.username === "string" ? raw.username : "",
    email: typeof raw.email === "string" ? raw.email : "",
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error), values };

  try {
    await authService.register(parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      const field = error.message.includes("email") ? "email" : "username";
      return { fieldErrors: { [field]: error.message }, values };
    }
    console.error("register failed", error);
    return { error: "Something went wrong. Please try again.", values };
  }

  // Log the new account straight in.
  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/?welcome=1",
  });
  return {};
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
