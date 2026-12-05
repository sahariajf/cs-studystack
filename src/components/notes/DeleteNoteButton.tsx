"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

/** Deletes a note by id: my own anywhere, or (as an admin) someone's public note. */
export function DeleteNoteButton({
  noteId,
  label,
  confirmText,
}: {
  noteId: string;
  label: string;
  confirmText: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function remove() {
    if (busy || !window.confirm(confirmText)) return;
    setBusy(true);
    const res = await apiFetch(`/api/notes/${noteId}`, { method: "DELETE" });
    setBusy(false);
    if (!res.success) return toast.error(res.error);
    toast.success("Note deleted.");
    startTransition(() => router.refresh());
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={remove}
      loading={busy}
      className="text-rejected hover:bg-rejected-soft hover:text-rejected"
    >
      <Trash2 className="size-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
