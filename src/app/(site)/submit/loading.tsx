import { PageSkeleton } from "@/components/ui/skeleton";

/** Shown at once while this page loads its data on the server. */
export default function Loading() {
  return <PageSkeleton variant="form" className="mx-auto max-w-3xl px-4 py-12 sm:px-6" />;
}
