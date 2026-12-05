import { Archive, CheckCircle2, Clock, Flag, XCircle, type LucideIcon } from "lucide-react";
import type { ResourceStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<ResourceStatus, { label: string; tone: string; icon: LucideIcon }> = {
  PENDING: { label: "Waiting for review", tone: "bg-pending-soft text-text-main", icon: Clock },
  APPROVED: { label: "Approved", tone: "bg-approved-soft text-primary-deep", icon: CheckCircle2 },
  REJECTED: { label: "Rejected", tone: "bg-rejected-soft text-rejected", icon: XCircle },
  ARCHIVED: { label: "Archived", tone: "bg-surface-muted text-text-muted", icon: Archive },
  FLAGGED: { label: "Flagged", tone: "bg-surface-muted text-text-main", icon: Flag },
};

export interface StatusBadgeProps {
  status: ResourceStatus;
  /** Shown under a REJECTED badge so the submitter knows what to fix. */
  rejectionReason?: string | null;
  className?: string;
}

/**
 * Resource moderation status pill (icon + word, never colour alone).
 * Used on the dashboard ("My submissions"), the details page and the admin queue.
 */
export function StatusBadge({ status, rejectionReason, className }: StatusBadgeProps) {
  const { label, tone, icon: Icon } = STATUS_STYLE[status];
  const badge = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
  if (status !== "REJECTED" || !rejectionReason) return badge;
  return (
    <span className="inline-flex flex-col items-start gap-1 max-md:items-end">
      {badge}
      <span className="max-w-xs text-xs text-text-muted max-md:text-right">
        <span className="font-semibold text-rejected">Reason:</span> {rejectionReason}
      </span>
    </span>
  );
}
