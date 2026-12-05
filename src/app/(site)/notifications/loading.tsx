import { PageSkeleton } from "@/components/ui/skeleton";

/** Shown at once while this page loads its data on the server. */
export default function Loading() {
  return <PageSkeleton variant="list" className="mx-auto max-w-3xl px-4 py-10 sm:px-6" />;
}
