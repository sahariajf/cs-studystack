"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Flag, X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button, buttonClasses } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import type { ReportReason } from "@/generated/prisma/enums";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "BROKEN_LINK", label: "Broken link (page does not load)" },
  { value: "OUTDATED", label: "Outdated content" },
  { value: "SPAM", label: "Spam or misleading" },
  { value: "OTHER", label: "Other problem" },
];

const DETAIL_MAX = 255;

export interface ReportDialogProps {
  resourceId: string;
  resourceTitle: string;
  loggedIn: boolean;
}

/** "Report a problem" button + native modal <dialog>. */
export function ReportDialog({ resourceId, resourceTitle, loggedIn }: ReportDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const [reason, setReason] = useState<ReportReason>("BROKEN_LINK");
  const [customReason, setCustomReason] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(`/resources/${resourceId}`)}`}
        className={buttonClasses({ variant: "ghost", size: "sm" })}
      >
        <Flag className="size-4" aria-hidden="true" />
        Report a problem
      </Link>
    );
  }

  function open() {
    setReason("BROKEN_LINK");
    setCustomReason("");
    setError(undefined);
    dialogRef.current?.showModal();
    selectRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setSaving(true);
    const res = await apiFetch<{ resourceStatus: string }>(`/api/resources/${resourceId}/reports`, {
      method: "POST",
      body: { reason, customReason: customReason.trim() || undefined },
    });
    setSaving(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    close();
    toast.success("Thanks for letting us know. Admins will review your report.");
    startTransition(() => router.refresh());
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={open}>
        <Flag className="size-4" aria-hidden="true" />
        Report a problem
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby="report-dialog-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
          <div className="min-w-0">
            <h1 id="report-dialog-title" className="text-xl font-bold tracking-tight">
              Report a problem
            </h1>
            <p className="mt-1 truncate text-sm text-text-muted">{resourceTitle}</p>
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

        <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
          <FormMessage>{error}</FormMessage>

          <div className="space-y-1.5">
            <label
              htmlFor="report-reason"
              className="text-xs font-bold tracking-wide text-text-muted uppercase"
            >
              Reason
            </label>
            <select
              ref={selectRef}
              id="report-reason"
              name="reason"
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="block h-12 w-full rounded-xl border border-line bg-surface pr-10 pl-4 text-sm select-chevron focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="report-detail"
                className="text-xs font-bold tracking-wide text-text-muted uppercase"
              >
                Details <span className="font-medium normal-case">(optional)</span>
              </label>
              <span className="text-xs text-text-muted tabular-nums">
                {customReason.length} / {DETAIL_MAX}
              </span>
            </div>
            <textarea
              id="report-detail"
              name="customReason"
              rows={3}
              maxLength={DETAIL_MAX}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Tell admins what is wrong (e.g. 404 page or outdated syllabus)…"
              className="block w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={saving}>
              Submit report
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
