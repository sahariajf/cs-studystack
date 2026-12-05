import { Archive, CheckCircle2, Clock, Flag, XCircle, type LucideIcon } from "lucide-react";
import type { ResourceStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<ResourceStatus, { label: string; tone: string; icon: LucideIcon }> = {
  PENDING: { label: "Pending review", tone: "bg-pending-soft text-text-main", icon: Clock },
  APPROVED: { label: "Approved", tone: "bg-approved-soft text-primary-deep", icon: CheckCircle2 },
  REJECTED: { label: "Rejected", tone: "bg-rejected-soft text-rejected", icon: XCircle },
  ARCHIVED: { label: "Archived", tone: "bg-surface-muted text-text-muted", icon: Archive },
  FLAGGED: { label: "Flagged", tone: "bg-rejected-soft text-rejected", icon: Flag },
};

/** Resource moderation status pill (icon + word, never colour alone). */
export function StatusBadge({ status, className }: { status: ResourceStatus; className?: string }) {
  const { label, tone, icon: Icon } = STATUS_STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tone,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
