"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { FormMessage, PasswordField, SubmitButton, useFormA11y } from "@/components/ui/form";
import { NewPasswordField } from "@/components/ui/NewPasswordField";
import { changePasswordAction, type ChangePasswordState } from "./actions";

export function ChangePasswordForm({ accountEmail }: { accountEmail: string }) {
  const [state, formAction] = useActionState<ChangePasswordState, FormData>(changePasswordAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useFormA11y(formRef);

  useEffect(() => {
    if (state.ok) {
      toast.success("Password changed.");
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mt-5 max-w-md space-y-5">
      {/* Lets password managers know which account this password belongs to */}
      <input type="text" name="username" autoComplete="username" value={accountEmail} readOnly hidden />
      <FormMessage>{state.error}</FormMessage>
      <PasswordField
        label="Current password"
        name="currentPassword"
        autoComplete="current-password"
        required
        clientError="Enter your current password."
        serverError={state.fieldErrors?.currentPassword}
      />
      <NewPasswordField
        personal={[accountEmail]}
        label="New password"
        name="newPassword"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        clientError="Use at least 8 characters."
        serverError={state.fieldErrors?.newPassword}
      />
      <SubmitButton>Update password</SubmitButton>
    </form>
  );
}
