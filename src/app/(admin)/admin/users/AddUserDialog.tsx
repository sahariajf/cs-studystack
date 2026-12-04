"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRound, Mail, UserPlus, UserRound, X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, PasswordField, useFormA11y } from "@/components/ui/form";
import type { Role } from "@/generated/prisma/enums";

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "STUDENT", label: "Student" },
  { value: "TRUSTED_CONTRIBUTOR", label: "Trusted contributor" },
  { value: "ADMIN", label: "Admin" },
];

/** A readable random password, e.g. "teal-4821-stack". */
function generatePassword() {
  const words = ["teal", "stack", "byte", "node", "graph", "cache", "loop", "array", "query", "kernel"];
  const pick = () => words[crypto.getRandomValues(new Uint32Array(1))[0] % words.length];
  const digits = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
  return `${pick()}-${digits}-${pick()}`;
}

/**
 * "Add user" button + modal form (native <dialog> via showModal(): focus stays inside,
 * the page behind is inert, Esc closes it and focus returns to the button).
 */
export function AddUserButton() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string>();
  const [emailError, setEmailError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [, startTransition] = useTransition();
  useFormA11y(formRef);

  function open() {
    setError(undefined);
    setEmailError(undefined);
    formRef.current?.reset();
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function fillGeneratedPassword() {
    const input = document.getElementById("new-user-password") as HTMLInputElement | null;
    if (!input) return;
    const password = generatePassword();
    input.value = password;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    try {
      await navigator.clipboard.writeText(password);
      toast.success("Password generated and copied. Share it with the person.");
    } catch {
      toast.success("Password generated. Use the eye button to see it.");
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(undefined);
    setEmailError(undefined);
    setSaving(true);
    const res = await apiFetch<{ name: string }>("/api/admin/users", {
      method: "POST",
      body: {
        name: data.get("name"),
        email: data.get("email"),
        role: data.get("role"),
        password: data.get("password"),
      },
    });
    setSaving(false);
    if (!res.success) {
      if (res.error.toLowerCase().includes("email")) setEmailError(res.error);
      else setError(res.error);
      return;
    }
    toast.success(`${res.data.name} has been added.`);
    close();
    startTransition(() => router.refresh());
  }

  return (
    <>
      <Button variant="dark" onClick={open}>
        <UserPlus className="size-4" aria-hidden="true" />
        Add user
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby="add-user-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
          <div>
            <h1 id="add-user-title" className="text-xl font-bold tracking-tight">
              Add a user
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              They log in with this email and password, and can change the password in Settings.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-main"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form ref={formRef} onSubmit={onSubmit} className="space-y-4 px-6 py-5">
          <FormMessage>{error}</FormMessage>

          <Field
            label="Name"
            name="name"
            icon={UserRound}
            autoComplete="off"
            placeholder="e.g. Rahim Ahmed"
            required
            minLength={2}
            maxLength={80}
            autoFocus
            clientError="Enter a name."
          />
          <Field
            label="Email"
            name="email"
            type="email"
            icon={Mail}
            autoComplete="off"
            spellCheck={false}
            placeholder="name@example.com"
            required
            clientError="Enter a valid email address."
            serverError={emailError}
          />

          <div className="space-y-1.5">
            <label htmlFor="new-user-role" className="text-xs font-bold tracking-wide text-text-muted uppercase">
              Role
            </label>
            <select
              id="new-user-role"
              name="role"
              defaultValue="STUDENT"
              className="block h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <PasswordField
            id="new-user-password"
            label="Starting password"
            name="password"
            icon={KeyRound}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            hint="At least 8 characters. Share it with the person privately."
            clientError="Use at least 8 characters."
            labelAside={
              <button
                type="button"
                onClick={fillGeneratedPassword}
                className="text-xs font-semibold text-primary hover:text-primary-hover hover:underline"
              >
                Generate
              </button>
            }
          />

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="dark" loading={saving}>
              Add user
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
