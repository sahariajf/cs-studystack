"use client";

import { useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, useFormA11y } from "@/components/ui/form";
import type { CollectionSummary } from "@/types/collection";

export interface CollectionFormHandle {
  /** No collection: create a new one. With a collection: edit it. */
  open: (collection?: Pick<CollectionSummary, "id" | "title" | "description" | "isPublic">) => void;
}

/**
 * Native <dialog> to create or edit a collection.
 * `onSaved` gets the saved collection (e.g. to go to it, or to add a resource to it).
 */
export function CollectionFormDialog({
  ref,
  onSaved,
}: {
  ref: React.Ref<CollectionFormHandle>;
  onSaved: (collection: CollectionSummary, created: boolean) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  useFormA11y(formRef);

  useImperativeHandle(ref, () => ({
    open(collection) {
      setEditingId(collection?.id ?? null);
      setTitle(collection?.title ?? "");
      setDescription(collection?.description ?? "");
      setIsPublic(collection?.isPublic ?? false);
      setError(undefined);
      dialogRef.current?.showModal();
      // React's autoFocus only runs on mount, so focus the first field each time it opens.
      formRef.current?.querySelector("input")?.focus();
    },
  }));

  const close = () => dialogRef.current?.close();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // This dialog can sit inside other UI (e.g. a resource card); keep the submit to itself.
    event.stopPropagation();
    setSaving(true);
    setError(undefined);
    const res = await apiFetch<CollectionSummary>(
      editingId ? `/api/collections/${editingId}` : "/api/collections",
      {
        method: editingId ? "PUT" : "POST",
        body: { title, description, isPublic },
      },
    );
    setSaving(false);
    if (!res.success) return setError(res.error);
    close();
    onSaved(res.data, !editingId);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={editingId ? "collection-edit-title" : "collection-new-title"}
      onClick={(e) => e.stopPropagation()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-left text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
        <div>
          <h1
            id={editingId ? "collection-edit-title" : "collection-new-title"}
            className="text-xl font-bold tracking-tight"
          >
            {editingId ? "Edit collection" : "New collection"}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            A study playlist: group resources in the order to learn them.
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
          label="Title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          minLength={2}
          maxLength={120}
          autoFocus
          autoComplete="off"
          placeholder="e.g. DSA for the midterm"
          clientError="Use 2 to 120 characters."
        />
        <div className="space-y-1.5">
          <label
            htmlFor="collection-description"
            className="text-xs font-bold tracking-wide text-text-muted uppercase"
          >
            Description <span className="font-medium normal-case">(optional)</span>
          </label>
          <textarea
            id="collection-description"
            name="description"
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
          />
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3 hover:bg-surface-muted">
          <input
            type="checkbox"
            name="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="mt-0.5 size-4 accent-primary"
          />
          <span className="text-sm">
            <span className="block font-semibold">Public</span>
            <span className="text-text-muted">Anyone with the link can see it, and others can save it.</span>
          </span>
        </label>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={saving}>
            {editingId ? "Save changes" : "Create collection"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

/** Small helper for callers: the standard toast after saving. */
export function toastCollectionSaved(collection: CollectionSummary, created: boolean) {
  toast.success(
    created ? `“${collection.title}” has been created.` : `“${collection.title}” has been saved.`,
  );
}
