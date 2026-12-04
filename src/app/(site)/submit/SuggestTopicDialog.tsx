"use client";

import { useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, useFormA11y } from "@/components/ui/form";

export interface SuggestTopicHandle {
  open: () => void;
}

/**
 * "Suggest a topic" dialog. It has its own <form>, so it is rendered next to the submit form
 * (forms cannot be nested) and opened through `ref.current.open()`.
 * The suggestion waits for an admin to approve it.
 */
export function SuggestTopicDialog({
  category,
  ref,
}: {
  category: { id: number; name: string } | null;
  ref: React.Ref<SuggestTopicHandle>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  useFormA11y(formRef);

  function open() {
    setError(undefined);
    formRef.current?.reset();
    dialogRef.current?.showModal();
    // React's autoFocus only runs on mount, so move focus to the field each time it opens.
    formRef.current?.querySelector("input")?.focus();
  }
  const close = () => dialogRef.current?.close();
  useImperativeHandle(ref, () => ({ open }));

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!category) return;
    const name = String(new FormData(event.currentTarget).get("name") ?? "");
    setSaving(true);
    setError(undefined);
    const res = await apiFetch("/api/topics", { method: "POST", body: { name, categoryId: category.id } });
    setSaving(false);
    if (!res.success) return setError(res.error);
    toast.success("Thanks! Your topic is waiting for an admin to approve it.");
    close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="suggest-topic-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
        <div>
          <h1 id="suggest-topic-title" className="text-xl font-bold tracking-tight">
            Suggest a topic
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            For <strong className="font-semibold text-text-main">{category?.name}</strong>. An admin approves
            it before it shows up.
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
          label="Topic name"
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoFocus
          autoComplete="off"
          placeholder="e.g. Hash Tables"
          clientError="Use 2 to 100 characters."
        />
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={saving}>
            Send suggestion
          </Button>
        </div>
      </form>
    </dialog>
  );
}
