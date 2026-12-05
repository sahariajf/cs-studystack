"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { BookmarkButton } from "@/components/resources/BookmarkButton";
import { ProgressControl } from "@/components/resources/ProgressControl";
import type { ProgressStatus } from "@/generated/prisma/enums";
import type { ResourceCardData } from "@/types/resource";

/**
 * The owner's view of the items: Move up / Move down / Remove on every card.
 * Buttons instead of drag and drop, so it works with a keyboard and screen readers.
 */
export function CollectionItems({
  collectionId,
  items,
  cardState,
}: {
  collectionId: string;
  items: ResourceCardData[];
  /** The owner's saved ids and progress (plain data, so it can cross to the client). */
  cardState: { saved: string[]; progress: Record<string, ProgressStatus> };
}) {
  const router = useRouter();
  const [order, setOrder] = useState(items);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [focusAfterMove, setFocusAfterMove] = useState<{ id: string; dir: "up" | "down" } | null>(null);
  const [, startTransition] = useTransition();

  // Keep keyboard focus on the moved item: same arrow if it can still move, otherwise the other one.
  useEffect(() => {
    if (!focusAfterMove) return;
    const { id, dir } = focusAfterMove;
    const same = document.querySelector<HTMLButtonElement>(`[data-move="${id}-${dir}"]`);
    const other = document.querySelector<HTMLButtonElement>(
      `[data-move="${id}-${dir === "up" ? "down" : "up"}"]`,
    );
    (same && !same.disabled ? same : other)?.focus();
  }, [focusAfterMove]);

  async function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (busy || target < 0 || target >= order.length) return;
    const previous = order;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next); // optimistic
    setFocusAfterMove({ id: order[index].id, dir: delta === -1 ? "up" : "down" });
    setBusy(true);
    const res = await apiFetch(`/api/collections/${collectionId}/items/order`, {
      method: "PUT",
      body: { resourceIds: next.map((r) => r.id) },
    });
    setBusy(false);
    if (!res.success) {
      setOrder(previous);
      return toast.error(res.error);
    }
    setAnnouncement(`${next[target].title} moved to position ${target + 1} of ${next.length}.`);
  }

  async function remove(resource: ResourceCardData) {
    const previous = order;
    setOrder(order.filter((r) => r.id !== resource.id));
    const res = await apiFetch(`/api/collections/${collectionId}/items/${resource.id}`, { method: "DELETE" });
    if (!res.success) {
      setOrder(previous);
      return toast.error(res.error);
    }
    toast.success(`Removed “${resource.title}”.`);
    startTransition(() => router.refresh());
  }

  return (
    <>
      <p aria-live="polite" className="visually-hidden">
        {announcement}
      </p>
      <ItemList
        items={order}
        renderActions={(r, i) => (
          <>
            <span className="mr-auto text-xs font-bold text-text-muted tabular-nums">#{i + 1}</span>
            <Button
              size="sm"
              variant="ghost"
              // Not disabled while saving: a disabled button would drop keyboard focus.
              disabled={i === 0}
              aria-disabled={busy || undefined}
              data-move={`${r.id}-up`}
              onClick={() => move(i, -1)}
              aria-label={`Move “${r.title}” up`}
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={i === order.length - 1}
              aria-disabled={busy || undefined}
              data-move={`${r.id}-down`}
              onClick={() => move(i, 1)}
              aria-label={`Move “${r.title}” down`}
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => remove(r)}
              className="text-rejected hover:bg-rejected-soft hover:text-rejected"
            >
              <X className="size-4" aria-hidden="true" /> Remove
              <span className="visually-hidden"> “{r.title}”</span>
            </Button>
            <BookmarkButton
              resourceId={r.id}
              resourceTitle={r.title}
              saved={cardState.saved.includes(r.id)}
              loggedIn
            />
            <ProgressControl resourceId={r.id} resourceTitle={r.title} status={cardState.progress[r.id] ?? null} />
          </>
        )}
      />
    </>
  );
}

/** Ordered grid of cards (an <ol>, because the order matters in a collection). */
function ItemList({
  items,
  renderActions,
}: {
  items: ResourceCardData[];
  renderActions?: (resource: ResourceCardData, index: number) => React.ReactNode;
}) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((r, i) => (
        <li key={r.id}>
          <ResourceCard resource={r} actions={renderActions?.(r, i)} />
        </li>
      ))}
    </ol>
  );
}
