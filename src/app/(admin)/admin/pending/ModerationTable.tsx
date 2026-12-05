"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Archive, Check, ExternalLink, RotateCcw, ShieldCheck, X, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button, buttonClasses } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { FormatBadge } from "@/components/resources/FormatBadge";
import { DifficultyBadge } from "@/components/resources/DifficultyBadge";
import { StatusBadge } from "@/components/resources/StatusBadge";
import type { ModerationResourceItem } from "@/types/resource";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const REASON_MAX = 255;

export function ModerationTable({
  items,
  queue,
}: {
  items: ModerationResourceItem[];
  queue: "PENDING" | "FLAGGED";
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ModerationResourceItem | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string>();
  const [, startTransition] = useTransition();

  async function moderate(
    item: ModerationResourceItem,
    status: "APPROVED" | "REJECTED" | "ARCHIVED",
    rejectionReason?: string,
  ) {
    setBusyId(item.id);
    const res = await apiFetch<{ status: string; alreadySet: boolean }>(
      `/api/admin/resources/${item.id}/status`,
      {
        method: "PUT",
        body: { status, rejectionReason },
      },
    );
    setBusyId(null);
    if (!res.success) {
      if (status === "REJECTED") setReasonError(res.error);
      else toast.error(res.error);
      return false;
    }

    if (status === "APPROVED") {
      toast.success(
        queue === "FLAGGED"
          ? `“${item.title}” has been restored.`
          : `“${item.title}” is now live.`,
      );
    } else if (status === "ARCHIVED") {
      toast.success(`“${item.title}” has been archived.`);
    } else {
      toast.success(`“${item.title}” was rejected.`);
    }
    startTransition(() => router.refresh());
    return true;
  }

  function openReject(item: ModerationResourceItem) {
    setRejectTarget(item);
    setReason("");
    setReasonError(undefined);
    dialogRef.current?.showModal();
    textareaRef.current?.focus();
  }

  function closeReject() {
    dialogRef.current?.close();
  }

  async function submitReject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rejectTarget) return;
    const trimmed = reason.trim();
    if (trimmed.length < 5 || trimmed.length > REASON_MAX) {
      setReasonError("Give a rejection reason of 5 to 255 characters.");
      return;
    }
    setReasonError(undefined);
    const ok = await moderate(rejectTarget, "REJECTED", trimmed);
    if (ok) closeReject();
  }

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-approved-soft text-primary-deep">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-semibold">
          {queue === "PENDING" ? "No pending links right now" : "No flagged links right now"}
        </p>
        <p className="mt-1 text-sm text-text-muted">
          {queue === "PENDING"
            ? "Every student submission has been reviewed."
            : "No approved resources are currently flagged."}
        </p>
      </div>
    );
  }

  const cell =
    "px-4 py-3 align-middle max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:before:text-xs max-md:before:font-semibold max-md:before:text-text-muted max-md:before:content-[attr(data-label)]";

  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="moderation-caption"
        className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface shadow-xs max-md:border-0 max-md:bg-transparent max-md:shadow-none"
      >
        <table className="w-full text-left text-sm max-md:block">
          <caption id="moderation-caption" className="visually-hidden">
            {queue === "PENDING" ? "Pending resources for review" : "Flagged resources for review"}
          </caption>
          <thead className="sticky top-0 bg-surface-muted text-xs font-semibold tracking-wide text-text-muted uppercase max-md:hidden">
            <tr>
              <th scope="col" className="px-4 py-3">Resource</th>
              <th scope="col" className="px-4 py-3">Submitter</th>
              <th scope="col" className="px-4 py-3">Category / Topic</th>
              <th scope="col" className="px-4 py-3">Format &amp; level</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Submitted</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line max-md:block max-md:space-y-3 max-md:divide-y-0">
            {items.map((item) => {
              const busy = busyId === item.id;
              return (
                <tr
                  key={item.id}
                  className="hover:bg-surface-muted/60 max-md:block max-md:rounded-2xl max-md:border max-md:border-line max-md:bg-surface max-md:p-4"
                >
                  <th scope="row" className="px-4 py-3 text-left font-normal max-md:block max-md:px-0 max-md:pb-2">
                    <div className="min-w-0">
                      <Link
                        href={`/resources/${item.id}`}
                        className="font-semibold text-brand underline-offset-4 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClasses({ variant: "secondary", size: "sm", className: "h-7 px-2.5 text-xs" })}
                        >
                          Open link
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </th>

                  <td data-label="Submitter" className={cell}>
                    <span>{item.submitter?.name ?? "Deleted user"}</span>
                  </td>

                  <td data-label="Category / Topic" className={cell}>
                    <div className="text-right md:text-left">
                      <p className="font-medium">{item.category.name}</p>
                      {item.topic && <p className="text-xs text-text-muted">{item.topic.name}</p>}
                    </div>
                  </td>

                  <td data-label="Format & level" className={cell}>
                    <div className="flex flex-wrap justify-end gap-1.5 md:justify-start">
                      <FormatBadge format={item.format} />
                      <DifficultyBadge difficulty={item.difficulty} />
                    </div>
                  </td>

                  <td data-label="Status" className={cell}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={item.status} />
                      {item.reportCount > 0 && (
                        <span className="text-xs font-semibold text-rejected tabular-nums">
                          {item.reportCount} report{item.reportCount === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </td>

                  <td data-label="Submitted" className={`${cell} whitespace-nowrap text-text-muted`}>
                    {dateFormat.format(new Date(item.createdAt))}
                  </td>

                  <td className="px-4 py-3 text-right max-md:block max-md:px-0 max-md:pt-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {queue === "PENDING" ? (
                        <Button
                          size="sm"
                          variant="primary"
                          loading={busy}
                          onClick={() => moderate(item, "APPROVED")}
                        >
                          {!busy && <Check className="size-4" aria-hidden="true" />}
                          Approve
                        </Button>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            loading={busy}
                            onClick={() => moderate(item, "APPROVED")}
                          >
                            {!busy && <RotateCcw className="size-4" aria-hidden="true" />}
                            Restore
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busy}
                            onClick={() => moderate(item, "ARCHIVED")}
                          >
                            <Archive className="size-4" aria-hidden="true" />
                            Archive
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => openReject(item)}
                        className="text-rejected hover:bg-rejected-soft hover:text-rejected"
                      >
                        <XCircle className="size-4" aria-hidden="true" />
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="reject-dialog-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
          <div className="min-w-0">
            <h1 id="reject-dialog-title" className="text-xl font-bold tracking-tight">
              Reject resource
            </h1>
            {rejectTarget && (
              <p className="mt-1 truncate text-sm text-text-muted">{rejectTarget.title}</p>
            )}
          </div>
          <button
            type="button"
            onClick={closeReject}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-main"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={submitReject} className="space-y-4 px-6 py-5">
          <FormMessage>{reasonError}</FormMessage>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="reject-reason"
                className="text-xs font-bold tracking-wide text-text-muted uppercase"
              >
                Reason for submitter
              </label>
              <span className="text-xs text-text-muted tabular-nums">
                {reason.length} / {REASON_MAX}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="reject-reason"
              name="rejectionReason"
              required
              autoFocus
              minLength={5}
              maxLength={REASON_MAX}
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(undefined);
              }}
              placeholder="Explain why this link was not approved (e.g. broken URL or paid course)…"
              className="block w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={closeReject}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              loading={rejectTarget !== null && busyId === rejectTarget.id}
            >
              Reject resource
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
