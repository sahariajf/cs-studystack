"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, ExternalLink, Flag, X, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button, buttonClasses } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { StatusBadge } from "@/components/resources/StatusBadge";
import type { ReportReason, ReportStatus } from "@/generated/prisma/enums";
import type { AdminReportEntry, AdminReportGroup } from "@/types/report";

const REASON_LABEL: Record<ReportReason, string> = {
  BROKEN_LINK: "Broken link",
  OUTDATED: "Outdated",
  SPAM: "Spam",
  OTHER: "Other",
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export function ReportsQueue({
  groups,
  status,
}: {
  groups: AdminReportGroup[];
  status: ReportStatus;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resolveTarget, setResolveTarget] = useState<{
    report: AdminReportEntry;
    resourceTitle: string;
  } | null>(null);
  const [archiveResource, setArchiveResource] = useState(false);
  const [dialogError, setDialogError] = useState<string>();
  const [, startTransition] = useTransition();

  function openResolve(report: AdminReportEntry, resourceTitle: string) {
    setResolveTarget({ report, resourceTitle });
    setArchiveResource(false);
    setDialogError(undefined);
    dialogRef.current?.showModal();
    checkboxRef.current?.focus();
  }

  function closeResolve() {
    dialogRef.current?.close();
  }

  async function handleAction(
    reportId: string,
    nextStatus: "RESOLVED" | "DISMISSED",
    archive = false,
  ) {
    setBusyId(reportId);
    const res = await apiFetch(`/api/admin/reports/${reportId}`, {
      method: "PUT",
      body: { status: nextStatus, archiveResource: archive },
    });
    setBusyId(null);
    if (!res.success) {
      if (nextStatus === "RESOLVED") setDialogError(res.error);
      else toast.error(res.error);
      return false;
    }

    toast.success(
      nextStatus === "RESOLVED"
        ? archive
          ? "Report resolved and resource archived."
          : "Report resolved. The reporter was awarded points."
        : "Report dismissed.",
    );
    startTransition(() => router.refresh());
    return true;
  }

  async function onSubmitResolve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resolveTarget) return;
    setDialogError(undefined);
    const ok = await handleAction(resolveTarget.report.id, "RESOLVED", archiveResource);
    if (ok) closeResolve();
  }

  if (groups.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
          <Flag className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-semibold">
          {status === "PENDING" && "No open reports"}
          {status === "RESOLVED" && "No resolved reports yet"}
          {status === "DISMISSED" && "No dismissed reports yet"}
        </p>
        <p className="mt-1 text-sm text-text-muted">
          {status === "PENDING"
            ? "Everything reported by students has been handled."
            : "Handled reports will show up here."}
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="mt-6 space-y-4">
        {groups.map((group) => (
          <li
            key={group.resource.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div className="min-w-0 flex-1 basis-64">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={group.resource.status} />
                  <span className="text-xs font-semibold text-text-muted tabular-nums">
                    {group.resource.reportCount} total report
                    {group.resource.reportCount === 1 ? "" : "s"}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold tracking-tight">
                  <Link
                    href={`/resources/${group.resource.id}`}
                    className="text-brand underline-offset-4 hover:underline"
                  >
                    {group.resource.title}
                  </Link>
                </h2>
              </div>

              <a
                href={group.resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                Open link
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>

            <ul className="mt-4 divide-y divide-line">
              {group.reports.map((report) => {
                const busy = busyId === report.id;
                return (
                  <li
                    key={report.id}
                    className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="text-sm font-semibold">
                        {REASON_LABEL[report.reason]}
                        <span className="ml-2 font-normal text-text-muted">
                          reported by {report.reporter.name} ·{" "}
                          {dateFormat.format(new Date(report.createdAt))}
                        </span>
                      </p>
                      {report.customReason && (
                        <p className="mt-1 text-sm text-text-muted">{report.customReason}</p>
                      )}
                      {report.resolvedAt && (
                        <p className="mt-1 text-xs text-text-muted">
                          Handled on {dateFormat.format(new Date(report.resolvedAt))}
                        </p>
                      )}
                    </div>

                    {status === "PENDING" && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busy}
                          onClick={() => openResolve(report, group.resource.title)}
                        >
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                          Resolve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          loading={busy}
                          onClick={() => handleAction(report.id, "DISMISSED")}
                        >
                          {!busy && <XCircle className="size-4" aria-hidden="true" />}
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby="resolve-report-title"
        className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-text-main shadow-2xl ring-1 ring-text-main/5 backdrop:bg-primary-deep/50"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-4">
          <div className="min-w-0">
            <h1 id="resolve-report-title" className="text-xl font-bold tracking-tight">
              Resolve report
            </h1>
            {resolveTarget && (
              <p className="mt-1 truncate text-sm text-text-muted">{resolveTarget.resourceTitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={closeResolve}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text-main"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={onSubmitResolve} className="space-y-4 px-6 py-5">
          <FormMessage>{dialogError}</FormMessage>

          <p className="text-sm text-text-muted">
            Resolving this report rewards the reporter (+3 points) and sends them a thank-you
            notification.
          </p>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-muted/60 p-3.5 text-sm">
            <input
              ref={checkboxRef}
              type="checkbox"
              autoFocus
              checked={archiveResource}
              onChange={(e) => setArchiveResource(e.target.checked)}
              className="mt-0.5 size-4 rounded border-line accent-primary"
            />
            <span>
              <span className="block font-semibold text-text-main">Also archive this resource</span>
              <span className="block text-xs text-text-muted">
                Removes the link from Browse if it is permanently broken or spam.
              </span>
            </span>
          </label>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="secondary" onClick={closeResolve}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={resolveTarget !== null && busyId === resolveTarget.report.id}
            >
              Confirm resolve
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
