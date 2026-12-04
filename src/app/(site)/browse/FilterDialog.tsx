"use client";

import { useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Phones and tablets: a "Filters" button that opens the same filter form in a native <dialog>
 * (focus stays inside, Esc closes it, focus returns to the button).
 */
export function FilterDialog({ activeCount, children }: { activeCount: number; children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <Button variant="secondary" onClick={() => dialogRef.current?.showModal()} className="lg:hidden">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="rounded-full bg-primary px-2 py-px text-xs font-bold text-surface tabular-nums">
            {activeCount}
            <span className="visually-hidden"> active</span>
          </span>
        )}
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby="filters-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
          <h1 id="filters-title" className="text-xl font-bold tracking-tight">
            Filters
          </h1>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-main"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </dialog>
    </>
  );
}
