import { cn } from "@/lib/utils";

/** One grey placeholder block. The pulse stops for users who ask for reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none", className)} />;
}

type Variant = "grid" | "detail" | "dashboard" | "list" | "form";

/**
 * Page-shaped placeholder shown by loading.tsx files while a page's data loads on the server.
 * The shape roughly matches the real page, so nothing jumps when it arrives.
 * Screen readers hear "Loading…" once (role="status").
 */
export function PageSkeleton({ variant, className }: { variant: Variant; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="visually-hidden">Loading…</span>
      {/* Page title + one line of text */}
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8">{BODIES[variant]}</div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-6 w-4/5" />
      <Skeleton className="mt-2 h-4 w-1/2" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-5 h-9 w-full" />
    </div>
  );
}

function RowSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-2 h-3 w-1/3" />
      </div>
      <Skeleton className="h-8 w-20" />
    </div>
  );
}

const repeat = (n: number, node: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => node(i));

const BODIES: Record<Variant, React.ReactNode> = {
  grid: (
    <>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-10 w-28" />
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{repeat(6, (i) => <CardSkeleton key={i} />)}</div>
    </>
  ),
  detail: (
    <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-4">
        <Skeleton className="h-12 w-48 rounded-full" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    </div>
  ),
  dashboard: (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{repeat(4, (i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      <div className="mt-8 flex gap-2">{repeat(4, (i) => <Skeleton key={i} className="h-10 w-28" />)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </>
  ),
  list: <div className="space-y-3">{repeat(6, (i) => <RowSkeleton key={i} />)}</div>,
  form: (
    <div className="space-y-6 rounded-2xl border border-line bg-surface p-6">
      {repeat(4, (i) => (
        <div key={i}>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-12 w-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-40" />
    </div>
  ),
};
