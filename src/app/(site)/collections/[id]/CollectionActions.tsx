"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Bookmark, BookmarkCheck, Globe, Link2, Lock, Pencil, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button, buttonClasses } from "@/components/ui/button";
import {
  CollectionFormDialog,
  toastCollectionSaved,
  type CollectionFormHandle,
} from "@/components/collections/CollectionFormDialog";

interface Props {
  collection: { id: string; title: string; description: string | null; isPublic: boolean };
  isOwner: boolean;
  isSaved: boolean;
  loggedIn: boolean;
}

/** Header buttons: copy link (public), owner controls, or Save / Saved for everyone else. */
export function CollectionActions({ collection, isOwner, isSaved, loggedIn }: Props) {
  const router = useRouter();
  const editRef = useRef<CollectionFormHandle>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);
  const [saved, setSaved] = useState(isSaved);
  const [busy, setBusy] = useState<"visibility" | "save" | "delete" | null>(null);
  const [, startTransition] = useTransition();
  const refresh = () => startTransition(() => router.refresh());

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied. Share it with your friends.");
    } catch {
      toast.error("Could not copy. Copy the address from your browser's address bar.");
    }
  }

  async function toggleVisibility() {
    setBusy("visibility");
    const res = await apiFetch(`/api/collections/${collection.id}`, {
      method: "PUT",
      body: { isPublic: !collection.isPublic },
    });
    setBusy(null);
    if (!res.success) return toast.error(res.error);
    toast.success(
      collection.isPublic
        ? "Now private: only you can see it."
        : "Now public: anyone with the link can see it.",
    );
    refresh();
  }

  async function toggleSave() {
    setBusy("save");
    const res = await apiFetch(`/api/collections/${collection.id}/save`, {
      method: saved ? "DELETE" : "POST",
    });
    setBusy(null);
    if (!res.success) return toast.error(res.error);
    toast.success(saved ? "Removed from your saved collections." : "Saved. Find it again under Collections.");
    setSaved(!saved);
    refresh();
  }

  async function remove() {
    setBusy("delete");
    const res = await apiFetch(`/api/collections/${collection.id}`, { method: "DELETE" });
    setBusy(null);
    if (!res.success) return toast.error(res.error);
    deleteRef.current?.close();
    toast.success(`“${collection.title}” has been deleted.`);
    router.push("/collections");
    refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {collection.isPublic && (
        <Button variant="secondary" size="sm" onClick={copyLink}>
          <Link2 className="size-4" aria-hidden="true" /> Copy link
        </Button>
      )}

      {isOwner ? (
        <>
          <Button variant="secondary" size="sm" onClick={() => editRef.current?.open(collection)}>
            <Pencil className="size-4" aria-hidden="true" /> Edit
          </Button>
          <Button variant="secondary" size="sm" loading={busy === "visibility"} onClick={toggleVisibility}>
            {busy !== "visibility" &&
              (collection.isPublic ? (
                <Lock className="size-4" aria-hidden="true" />
              ) : (
                <Globe className="size-4" aria-hidden="true" />
              ))}
            {collection.isPublic ? "Make private" : "Make public"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteRef.current?.showModal()}
            className="text-rejected hover:bg-rejected-soft hover:text-rejected"
          >
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </Button>
        </>
      ) : loggedIn ? (
        <Button
          variant={saved ? "dark" : "primary"}
          size="sm"
          aria-pressed={saved}
          loading={busy === "save"}
          onClick={toggleSave}
          className="rounded-full"
        >
          {busy !== "save" &&
            (saved ? (
              <BookmarkCheck className="size-4" aria-hidden="true" />
            ) : (
              <Bookmark className="size-4" aria-hidden="true" />
            ))}
          {saved ? "Saved" : "Save"}
        </Button>
      ) : (
        <Link
          href="/login"
          className={buttonClasses({ variant: "primary", size: "sm", className: "rounded-full" })}
        >
          <Bookmark className="size-4" aria-hidden="true" /> Log in to save
        </Link>
      )}

      {isOwner && (
        <>
          <CollectionFormDialog
            ref={editRef}
            onSaved={(c, created) => {
              toastCollectionSaved(c, created);
              refresh();
            }}
          />
          <dialog
            ref={deleteRef}
            aria-labelledby="delete-collection-title"
            className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6">
              <h1 id="delete-collection-title" className="text-xl font-bold tracking-tight">
                Delete this collection?
              </h1>
              <button
                type="button"
                onClick={() => deleteRef.current?.close()}
                aria-label="Close"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-main"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <p className="px-6 pt-2 text-sm text-text-muted">
              “{collection.title}” will be deleted for good, including for people who saved it. The resources
              themselves stay in the library.
            </p>
            <div className="mt-5 flex justify-end gap-2 border-t border-line px-6 py-4">
              <Button variant="secondary" onClick={() => deleteRef.current?.close()} autoFocus>
                Cancel
              </Button>
              <Button variant="danger" loading={busy === "delete"} onClick={remove}>
                Delete collection
              </Button>
            </div>
          </dialog>
        </>
      )}
    </div>
  );
}
