import type { Metadata } from "next";
import Link from "next/link";
import { FolderHeart } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { collectionService } from "@/server/services/collection.service";
import { CollectionCard } from "@/components/collections/CollectionCard";
import type { CollectionSummary } from "@/types/collection";
import { NewCollectionButton } from "./NewCollectionButton";

export const metadata: Metadata = { title: "Collections" };

/** Collections: mine (when logged in) and the most-saved public ones. */
export default async function CollectionsPage() {
  const user = await getCurrentUser();
  const [mine, saved, popular] = await Promise.all([
    user ? collectionService.listMine(user) : Promise.resolve(null),
    user ? collectionService.listSaved(user) : Promise.resolve([]),
    collectionService.listPopular(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-display font-normal tracking-wide">Collections</h1>
        <p className="mt-1 text-text-muted">Study playlists: resources grouped in the order to learn them.</p>
      </div>

      {mine && (
        <section aria-labelledby="mine-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="mine-heading" className="font-display text-2xl font-normal tracking-wide text-brand sm:text-3xl">
              My collections
            </h2>
            <NewCollectionButton />
          </div>
          <CollectionList
            collections={mine}
            empty={
              <>
                <p className="mt-4 font-semibold">You have no collections yet.</p>
                <p className="mt-1 text-sm text-text-muted">
                  Create one here, or use “Add to collection” on any resource in{" "}
                  <Link href="/browse" className="font-semibold text-primary hover:underline">
                    Browse
                  </Link>
                  .
                </p>
              </>
            }
          />
        </section>
      )}

      {saved.length > 0 && (
        <section aria-labelledby="saved-heading">
          <h2 id="saved-heading" className="mb-5 font-display text-2xl font-normal tracking-wide text-brand sm:text-3xl">
            Saved collections
          </h2>
          <CollectionList collections={saved} empty={null} />
        </section>
      )}

      <section aria-labelledby="popular-heading">
        <h2 id="popular-heading" className="mb-5 font-display text-2xl font-normal tracking-wide text-brand sm:text-3xl">
          Popular collections
        </h2>
        <CollectionList
          collections={popular}
          empty={
            <>
              <p className="mt-4 font-semibold">No public collections yet.</p>
              <Link
                href={user ? "#mine-heading" : "/login"}
                className="mt-1 inline-block text-sm font-semibold text-primary hover:underline"
              >
                {user ? "Make one of yours public" : "Log in to create one"}
              </Link>
            </>
          }
        />
      </section>
    </div>
  );
}

function CollectionList({
  collections,
  empty,
}: {
  collections: CollectionSummary[];
  empty: React.ReactNode;
}) {
  if (collections.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
          <FolderHeart className="size-6" aria-hidden="true" />
        </span>
        {empty}
      </div>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((c) => (
        <li key={c.id}>
          <CollectionCard collection={c} />
        </li>
      ))}
    </ul>
  );
}
