import Link from "next/link";
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";

/** The square "stack" mark on its own (favicon look). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-primary to-primary-deep text-surface shadow-sm",
        className,
      )}
    >
      <Layers className="size-5" strokeWidth={2.25} aria-hidden="true" />
    </span>
  );
}

/** Mark + "CS StudyStack" wordmark. Use `inverted` on dark backgrounds. */
export function Logo({
  href = "/",
  inverted = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2.5 rounded-lg", className)}
      aria-label="CS StudyStack home"
    >
      <LogoMark />
      <span
        className={cn(
          "text-lg font-extrabold tracking-tight whitespace-nowrap",
          inverted ? "text-surface" : "text-text-main",
        )}
      >
        <span className={inverted ? "text-primary-mist" : "text-primary"}>CS</span> StudyStack
      </span>
    </Link>
  );
}
