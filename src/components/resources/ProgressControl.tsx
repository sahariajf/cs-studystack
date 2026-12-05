"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Circle, PlayCircle, type LucideIcon } from "lucide-react";
import type { ProgressStatus } from "@/generated/prisma/enums";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ProgressStatus; label: string; icon: LucideIcon }[] = [
  { value: "NOT_STARTED", label: "Not started", icon: Circle },
  { value: "IN_PROGRESS", label: "In progress", icon: PlayCircle },
  { value: "COMPLETED", label: "Done", icon: Check },
];

export const PROGRESS_LABEL: Record<ProgressStatus, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  COMPLETED: "Done",
};

export interface ProgressControlProps {
  resourceId: string;
  resourceTitle: string;
  /** My status now (null = never tracked). Load the map once per page with progressService.statusMap(). */
  status: ProgressStatus | null;
  className?: string;
}

/**
 * Three-way segmented control: Not started / In progress / Done.
 * Real radio inputs, so arrow keys move between the choices like any radio group.
 */
export function ProgressControl({ resourceId, resourceTitle, status, className }: ProgressControlProps) {
  const router = useRouter();
  const name = `progress-${useId().replace(/:/g, "")}`;
  const [value, setValue] = useState<ProgressStatus>(status ?? "NOT_STARTED");
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function change(next: ProgressStatus) {
    // Not disabled while saving (that would drop keyboard focus); extra changes just wait.
    if (busy) return;
    const previous = value;
    setValue(next); // optimistic
    setBusy(true);
    const res = await apiFetch(`/api/progress/${resourceId}`, { method: "PUT", body: { status: next } });
    setBusy(false);
    if (!res.success) {
      setValue(previous);
      return toast.error(res.error);
    }
    toast.success(`Marked “${resourceTitle}” as ${PROGRESS_LABEL[next].toLowerCase()}.`);
    startTransition(() => router.refresh());
  }

  return (
    // @container: the icons only show when the control is wide enough for them (see Icon below).
    <fieldset className={cn("@container w-full min-w-0", className)} aria-busy={busy || undefined}>
      <legend className="visually-hidden">Progress for {resourceTitle}</legend>
      {/* Each option is as wide as its label (not equal thirds). In a narrow card a label wraps onto two lines instead of running into its neighbour. */}
      <div className="flex gap-0.5 rounded-xl border border-line bg-surface-muted p-0.5 text-xs font-semibold">
        {OPTIONS.map(({ value: option, label, icon: Icon }) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={cn(
                "flex min-w-0 flex-auto cursor-pointer items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-center leading-tight transition-colors @[17rem]:whitespace-nowrap",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-primary",
                checked
                  ? option === "COMPLETED"
                    ? "bg-primary text-surface shadow-xs"
                    : "bg-surface text-primary-deep shadow-xs"
                  : "text-text-muted hover:text-text-main",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={checked}
                onChange={() => change(option)}
                className="sr-only"
              />
              <Icon className="hidden size-3.5 shrink-0 @[19rem]:block" aria-hidden="true" />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
