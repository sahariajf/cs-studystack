"use client";

import { useImperativeHandle, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { slugify } from "@/lib/url";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, useFormA11y } from "@/components/ui/form";

export interface EditableCategory {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoryDialogHandle {
  /** No argument: add a new category. With a category: edit it. */
  open: (category?: EditableCategory) => void;
}

/** One native <dialog> for both "Add category" and "Edit category". */
export function CategoryDialog({ ref }: { ref: React.Ref<CategoryDialogHandle> }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [editing, setEditing] = useState<EditableCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string>();
  const [nameError, setNameError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [, startTransition] = useTransition();
  useFormA11y(formRef);

  useImperativeHandle(ref, () => ({
    open(category) {
      setEditing(category ?? null);
      setName(category?.name ?? "");
      setDescription(category?.description ?? "");
      setError(undefined);
      setNameError(undefined);
      dialogRef.current?.showModal();
      // React's autoFocus only runs on mount, so focus the first field each time it opens.
      requestAnimationFrame(() => formRef.current?.querySelector("input")?.focus());
    },
  }));

  const close = () => dialogRef.current?.close();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setNameError(undefined);
    setSaving(true);
    const res = await apiFetch<{ name: string }>(
      editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories",
      { method: editing ? "PUT" : "POST", body: { name, description } },
    );
    setSaving(false);
    if (!res.success) {
      if (res.error.toLowerCase().includes("name")) setNameError(res.error);
      else setError(res.error);
      return;
    }
    toast.success(editing ? `“${res.data.name}” has been saved.` : `“${res.data.name}” has been added.`);
    close();
    startTransition(() => router.refresh());
  }

  const slug = slugify(name);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="category-dialog-title"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
        <div>
          <h1 id="category-dialog-title" className="text-xl font-bold tracking-tight">
            {editing ? "Edit category" : "Add a category"}
          </h1>
          <p className="mt-1 text-sm text-text-muted">The web address (slug) is made from the name.</p>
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
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setNameError(undefined);
          }}
          required
          minLength={2}
          maxLength={100}
          autoFocus
          autoComplete="off"
          placeholder="e.g. Compiler Design"
          hint={slug ? `Address: /browse?category=${slug}` : undefined}
          clientError="Use 2 to 100 characters."
          serverError={nameError}
        />
        <div className="space-y-1.5">
          <label
            htmlFor="category-description"
            className="text-xs font-bold tracking-wide text-text-muted uppercase"
          >
            Description <span className="font-medium normal-case">(optional)</span>
          </label>
          <textarea
            id="category-description"
            name="description"
            rows={3}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
          />
        </div>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={saving}>
            {editing ? "Save changes" : "Add category"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
