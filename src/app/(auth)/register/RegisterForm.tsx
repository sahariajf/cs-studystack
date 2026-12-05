"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { Lock, Mail, UserRound } from "lucide-react";
import { Field, FormMessage, SubmitButton, useFormA11y } from "@/components/ui/form";
import { NewPasswordField } from "@/components/ui/NewPasswordField";
import { registerAction, type AuthFormState } from "../actions";

export function RegisterForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(registerAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useFormA11y(formRef);

  return (
    <div>
      <h1 className="text-3xl font-display font-normal tracking-wide">Create your account</h1>
      <p className="mt-1.5 text-text-muted">It is free and takes less than a minute.</p>

      <form ref={formRef} action={formAction} className="mt-8 space-y-4">
        <FormMessage>{state.error}</FormMessage>

        <Field
          label="Name"
          name="name"
          icon={UserRound}
          autoComplete="name"
          enterKeyHint="next"
          placeholder="e.g. Rahim Ahmed"
          required
          minLength={2}
          maxLength={80}
          hint="Shown on your reviews and submissions."
          defaultValue={state.values?.name}
          clientError="Enter your name."
          serverError={state.fieldErrors?.name}
        />
        <Field
          label="Email"
          name="email"
          icon={Mail}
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
        <NewPasswordField
          personalFields={["name", "email"]}
          label="Password"
          name="password"
          icon={Lock}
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
        <p className="text-center text-xs leading-relaxed text-text-muted">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="font-semibold text-primary hover:underline">Terms of Use</Link> and{" "}
          <Link href="/privacy" className="font-semibold text-primary hover:underline">Privacy Policy</Link>.
        </p>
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
