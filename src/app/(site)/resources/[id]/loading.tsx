import { PageSkeleton } from "@/components/ui/skeleton";

/** Shown at once while this page loads its data on the server. */
export default function Loading() {
  return <PageSkeleton variant="detail" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8" />;
}
