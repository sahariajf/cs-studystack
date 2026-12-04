"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, FolderPlus, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PickerCollection } from "@/types/collection";
import {
  CollectionFormDialog,
  type CollectionFormHandle,
} from "@/components/collections/CollectionFormDialog";

const MENU_WIDTH = 272;

export interface AddToCollectionProps {
  resourceId: string;
  resourceTitle: string;
  /**
   * The user's collections, loaded once per page with collectionService.pickerFor().
   * null = logged out: the button links to the login page instead.
   */
  collections: PickerCollection[] | null;
}

/** "Add to collection" button for the ResourceCard `actions` slot: a popover menu of my collections. */
export function AddToCollection({ resourceId, resourceTitle, collections }: AddToCollectionProps) {
  if (!collections) {
    return (
      <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
        <FolderPlus className="size-4" aria-hidden="true" />
        Add to collection
      </Link>
    );
  }
  return <CollectionMenu resourceId={resourceId} resourceTitle={resourceTitle} initial={collections} />;
}

function CollectionMenu({
  resourceId,
  resourceTitle,
  initial,
}: {
  resourceId: string;
  resourceTitle: string;
  initial: PickerCollection[];
}) {
  const router = useRouter();
  const menuId = `add-to-collection-${useId().replace(/:/g, "")}`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<CollectionFormHandle>(null);
  const [list, setList] = useState(() => initial.map(({ id, title }) => ({ id, title })));
  const [memberOf, setMemberOf] = useState(
    () => new Set(initial.filter((c) => c.resourceIds.includes(resourceId)).map((c) => c.id)),
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Place the popover under the button (left edges lined up, kept inside the window) (or above it when there is no room), and close it on scroll.
  useEffect(() => {
    const menu = menuRef.current;
    const button = buttonRef.current;
    if (!menu || !button) return;
    const place = () => {
      const rect = button.getBoundingClientRect();
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - MENU_WIDTH - 8));
      let top = rect.bottom + 6;
      const height = menu.offsetHeight;
      if (height && top + height > window.innerHeight - 8) top = Math.max(8, rect.top - 6 - height);
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    };
    const close = () => menu.hidePopover();
    const onToggle = (e: Event) => {
      const open = (e as ToggleEvent).newState === "open";
      if (open) {
        place();
        window.addEventListener("scroll", close, { passive: true, once: true });
      } else {
        window.removeEventListener("scroll", close);
      }
    };
    // Measure again once it is shown, when its real height is known.
    const onShown = (e: Event) => (e as ToggleEvent).newState === "open" && place();
    menu.addEventListener("beforetoggle", onToggle);
    menu.addEventListener("toggle", onShown);
    return () => {
      menu.removeEventListener("beforetoggle", onToggle);
      menu.removeEventListener("toggle", onShown);
      window.removeEventListener("scroll", close);
    };
  }, []);

  async function toggle(collection: { id: string; title: string }) {
    const has = memberOf.has(collection.id);
    const next = new Set(memberOf);
    if (has) next.delete(collection.id);
    else next.add(collection.id);
    setMemberOf(next); // optimistic; undone below if the server says no
    setBusyId(collection.id);
    const res = has
      ? await apiFetch(`/api/collections/${collection.id}/items/${resourceId}`, { method: "DELETE" })
      : await apiFetch(`/api/collections/${collection.id}/items`, { method: "POST", body: { resourceId } });
    setBusyId(null);
    if (!res.success) {
      setMemberOf(memberOf);
      return toast.error(res.error);
    }
    toast.success(has ? `Removed from “${collection.title}”.` : `Added to “${collection.title}”.`);
    startTransition(() => router.refresh());
  }

  function newCollection() {
    menuRef.current?.hidePopover();
    dialogRef.current?.open();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={menuId}
        className={buttonClasses({ variant: "ghost", size: "sm" })}
      >
        <FolderPlus className="size-4" aria-hidden="true" />
        {memberOf.size > 0
          ? `In ${memberOf.size} collection${memberOf.size === 1 ? "" : "s"}`
          : "Add to collection"}
        <span className="visually-hidden">: {resourceTitle}</span>
      </button>

      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        aria-label={`Add “${resourceTitle}” to a collection`}
        style={{ width: MENU_WIDTH }}
        className="fixed [inset:auto] m-0 max-h-80 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 text-text-main shadow-xl"
      >
        <p className="px-3 pt-2 pb-1.5 text-xs font-bold tracking-wide text-text-muted uppercase">
          My collections
        </p>
        {list.length === 0 ? (
          <p className="px-3 pb-2 text-sm text-text-muted">You have no collections yet.</p>
        ) : (
          <ul className="space-y-0.5">
            {list.map((c) => {
              const has = memberOf.has(c.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={has}
                    disabled={busyId === c.id}
                    onClick={() => toggle(c)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-surface-muted disabled:opacity-60"
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-md border",
                        has ? "border-primary bg-primary text-surface" : "border-line",
                      )}
                      aria-hidden="true"
                    >
                      {has && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-1 border-t border-line pt-1">
          <button
            type="button"
            onClick={newCollection}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-primary hover:bg-surface-muted"
          >
            <Plus className="size-4" aria-hidden="true" />
            New collection…
          </button>
        </div>
      </div>

      <CollectionFormDialog
        ref={dialogRef}
        onSaved={async (created) => {
          setList((l) => [{ id: created.id, title: created.title }, ...l]);
          const res = await apiFetch(`/api/collections/${created.id}/items`, {
            method: "POST",
            body: { resourceId },
          });
          if (!res.success) return toast.error(res.error);
          setMemberOf((s) => new Set(s).add(created.id));
          toast.success(`Created “${created.title}” and added this resource.`);
          startTransition(() => router.refresh());
        }}
      />
    </>
  );
}
