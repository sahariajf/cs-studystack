"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { Field, FormMessage, PasswordField, SubmitButton, useFormA11y } from "@/components/ui/form";
import { registerAction, type AuthFormState } from "../actions";

export function RegisterForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(registerAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useFormA11y(formRef);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-1.5 text-text-muted">It is free and takes less than a minute.</p>

      <form ref={formRef} action={formAction} className="mt-8 space-y-5">
        <FormMessage>{state.error}</FormMessage>

        <Field
          label="Username"
          name="username"
          autoComplete="nickname"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="e.g. rahim_cse"
          required
          minLength={3}
          maxLength={30}
          pattern="[a-zA-Z0-9_.]+"
          hint="Shown on your reviews and submissions."
          defaultValue={state.values?.username}
          clientError="Use 3–30 letters, numbers, dots or underscores."
          serverError={state.fieldErrors?.username}
        />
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
          autoComplete="new-password"
          enterKeyHint="done"
          placeholder="At least 8 characters"
          required
          minLength={8}
          maxLength={128}
          clientError="Use at least 8 characters."
          serverError={state.fieldErrors?.password}
        />

        <SubmitButton variant="dark" size="lg" className="w-full">
          Create account
        </SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:text-primary-hover hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
