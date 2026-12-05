import type { ProgressStatus } from "@/generated/prisma/enums";
import type { PickerCollection } from "@/types/collection";
import { AddToCollection } from "./AddToCollection";
import { BookmarkButton } from "./BookmarkButton";
import { ProgressControl } from "./ProgressControl";

/** Per-page state for the card buttons, built once on the server with cardStateFor(). */
export interface ResourceCardState {
  loggedIn: boolean;
  saved: Set<string>;
  progress: Map<string, ProgressStatus>;
  /** null when logged out. */
  collections: PickerCollection[] | null;
}

/**
 * The standard buttons for the ResourceCard `actions` slot: Save, Add to collection and,
 * when logged in, the progress control on its own row.
 */
export function ResourceActions({
  resource,
  state,
  showCollections = true,
}: {
  resource: { id: string; title: string };
  state: ResourceCardState;
  /** Hidden on an owner's own collection page, which has its own buttons. */
  showCollections?: boolean;
}) {
  return (
    <>
      <BookmarkButton
        resourceId={resource.id}
        resourceTitle={resource.title}
        saved={state.saved.has(resource.id)}
        loggedIn={state.loggedIn}
      />
      {showCollections && (
        <AddToCollection resourceId={resource.id} resourceTitle={resource.title} collections={state.collections} />
      )}
      {state.loggedIn && (
        <ProgressControl
          resourceId={resource.id}
          resourceTitle={resource.title}
          status={state.progress.get(resource.id) ?? null}
        />
      )}
    </>
  );
}
