import { BookOpen, FileText, GraduationCap, Link2, PlayCircle, Wrench, type LucideIcon } from "lucide-react";
import type { ResourceFormat } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { FORMAT_LABEL } from "./labels";

const FORMAT_ICON: Record<ResourceFormat, LucideIcon> = {
  VIDEO: PlayCircle,
  ARTICLE: FileText,
  BOOK: BookOpen,
  TOOL: Wrench,
  COURSE_LINK: GraduationCap,
  OTHER: Link2,
};

/** Small pill with the resource format (icon + word, so it never relies on colour). */
export function FormatBadge({ format, className }: { format: ResourceFormat; className?: string }) {
  const Icon = FORMAT_ICON[format];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary-deep",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {FORMAT_LABEL[format]}
    </span>
  );
}
