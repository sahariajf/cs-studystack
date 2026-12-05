import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bookmark, FolderOpen, Layers } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { collectionService } from "@/server/services/collection.service";
import { AppError } from "@/server/errors";
import { VisibilityBadge } from "@/components/collections/CollectionCard";
import { cardStateFor } from "@/server/card-state";
import { ResourceActions } from "@/components/resources/ResourceActions";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { CollectionActions } from "./CollectionActions";
import { CollectionItems } from "./CollectionItems";

/** Loads the collection, or shows the 404 page (also for someone else's private collection). */
async function load(id: string) {
  const viewer = await getCurrentUser();
  try {
    return { viewer, collection: await collectionService.get(id, viewer) };
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps<"/collections/[id]">): Promise<Metadata> {
  const { collection } = await load((await params).id);
  return { title: collection.title };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[id]">) {
  const { viewer, collection } = await load((await params).id);
  const { isOwner, items } = collection;
  // Saved / progress / collections for every card, loaded once for the whole page.
  const cardState = await cardStateFor(
    viewer,
    items.map((r) => r.id),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/collections"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All collections
      </Link>

      <header className="mt-4 rounded-2xl border border-line bg-surface p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 basis-72">
            <VisibilityBadge isPublic={collection.isPublic} />
            <h1 className="mt-3 text-3xl font-display font-normal tracking-wide text-balance">{collection.title}</h1>
            {collection.description && (
              <p className="mt-2 max-w-3xl text-text-muted">{collection.description}</p>
            )}
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-muted">
              <span>
                by{" "}
                <span className="font-semibold text-text-main">
                  {isOwner ? "you" : collection.owner.name}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="size-4" aria-hidden="true" />
                {collection.itemCount} resource{collection.itemCount === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="size-4" aria-hidden="true" />
                {collection.saveCount} save{collection.saveCount === 1 ? "" : "s"}
              </span>
            </p>
          </div>
          <CollectionActions
            collection={{
              id: collection.id,
              title: collection.title,
              description: collection.description,
              isPublic: collection.isPublic,
            }}
            isOwner={isOwner}
            isSaved={collection.isSaved}
            loggedIn={Boolean(viewer)}
          />
        </div>
      </header>

      <section aria-labelledby="items-heading" className="mt-8">
        <h2 id="items-heading" className="visually-hidden">
          Resources in this collection
        </h2>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
              <FolderOpen className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 font-semibold">This collection is empty.</p>
            {isOwner && (
              <Link
                href="/browse"
                className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
              >
                Find resources to add in Browse
              </Link>
            )}
          </div>
        ) : isOwner ? (
          // The key resets the local order whenever the server sends a different list.
          <CollectionItems
            key={items.map((r) => r.id).join()}
            collectionId={collection.id}
            items={items}
            cardState={{
              saved: Array.from(cardState.saved),
              progress: Object.fromEntries(cardState.progress),
            }}
          />
        ) : (
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r, i) => (
              <li key={r.id}>
                <ResourceCard
                  resource={r}
                  actions={
                    <>
                      <span className="mr-auto text-xs font-bold text-text-muted tabular-nums">#{i + 1}</span>
                      <ResourceActions resource={r} state={cardState} />
                    </>
                  }
                />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
