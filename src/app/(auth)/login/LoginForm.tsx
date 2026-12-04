"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { Field, FormMessage, PasswordField, SubmitButton, useFormA11y } from "@/components/ui/form";
import { loginAction, type AuthFormState } from "../actions";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(loginAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useFormA11y(formRef);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-1.5 text-text-muted">Log in to continue learning.</p>

      <form ref={formRef} action={formAction} className="mt-8 space-y-5">
        <FormMessage>{state.error}</FormMessage>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="you@example.com"
          required
          defaultValue={state.values?.email}
          clientError="Enter a valid email address."
          serverError={state.fieldErrors?.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          enterKeyHint="done"
          placeholder="••••••••"
          required
          clientError="Enter your password."
          serverError={state.fieldErrors?.password}
        />

        <SubmitButton variant="dark" size="lg" className="w-full">
          Log in
        </SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-text-muted">
        New to CS StudyStack?{" "}
        <Link href="/register" className="font-semibold text-primary hover:text-primary-hover hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
