import Link from "next/link";
import { Globe2, Lock, NotebookPen } from "lucide-react";
import type { PublicUser } from "@/server/dao/user.dao";
import { noteService } from "@/server/services/note.service";
import { buttonClasses } from "@/components/ui/button";
import { NoteContent } from "./NoteContent";
import { NoteEditor } from "./NoteEditor";
import { NotesTabs } from "./NotesTabs";
import { DeleteNoteButton } from "./DeleteNoteButton";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/**
 * "Notes" on a resource page: a "My note" tab (private editor) and a "Public notes" tab
 * with the notes other people chose to share. Approved resources only.
 */
export async function NotesSection({
  resourceId,
  resourceTitle,
  viewer,
}: {
  resourceId: string;
  resourceTitle: string;
  viewer: PublicUser | null;
}) {
  const [myNote, publicNotes] = await Promise.all([
    viewer ? noteService.getMine(viewer.id, resourceId) : null,
    noteService.listPublic(resourceId),
  ]);
  const loginHref = `/login?callbackUrl=${encodeURIComponent(`/resources/${resourceId}`)}`;

  const mine = viewer ? (
    <NoteEditor resourceId={resourceId} resourceTitle={resourceTitle} initialNote={myNote} />
  ) : (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-brand">
        <Lock className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-3 font-semibold text-text-main">Keep your own notes on this resource</p>
      <p className="mt-1 max-w-sm text-sm text-text-muted">
        Notes are private unless you choose to share them. Log in to start writing.
      </p>
      <Link href={loginHref} className={buttonClasses({ size: "sm", className: "mt-4" })}>
        Log in to write a note
      </Link>
    </div>
  );

  const shared =
    publicNotes.length === 0 ? (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
        <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-brand">
          <Globe2 className="size-5" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold text-text-main">No public notes yet</p>
        <p className="mt-1 max-w-sm text-sm text-text-muted">
          {viewer
            ? "Write a note in “My note” and switch it to Public to share it here."
            : "When students share their notes on this resource, they appear here."}
        </p>
      </div>
    ) : (
      <ul className="space-y-4">
        {publicNotes.map((note) => {
          const isMine = viewer?.id === note.author.id;
          const canDelete = isMine || viewer?.role === "ADMIN";
          return (
            <li key={note.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm">
                  <span
                    aria-hidden="true"
                    className="grid size-8 place-items-center rounded-full bg-primary-soft font-bold text-brand"
                  >
                    {note.author.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-semibold text-text-main">
                    {note.author.name}
                    {isMine && <span className="font-normal text-text-muted"> (you)</span>}
                  </span>
                  <span className="text-text-muted">· {dateFormat.format(new Date(note.updatedAt))}</span>
                </p>
                {canDelete && (
                  <DeleteNoteButton
                    noteId={note.id}
                    label={isMine ? "Delete" : "Remove"}
                    confirmText={
                      isMine
                        ? "Delete your note? This cannot be undone."
                        : `Remove ${note.author.name}'s public note? This cannot be undone.`
                    }
                  />
                )}
              </div>
              <NoteContent content={note.content} />
            </li>
          );
        })}
      </ul>
    );

  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="mt-8 scroll-mt-24 rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-8"
    >
      <h2
        id="notes-heading"
        className="flex items-center gap-2 font-display text-2xl font-normal tracking-wide text-brand"
      >
        <NotebookPen className="size-6" aria-hidden="true" />
        Notes
      </h2>
      <p className="mt-1 text-sm text-text-muted">
        Your study notes on this resource, and the ones others shared.
      </p>
      <div className="mt-5">
        <NotesTabs
          initial={viewer ? "mine" : "public"}
          tabs={[
            { id: "mine", label: "My note", panel: mine },
            {
              id: "public",
              label: (
                <>
                  Public notes
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-bold text-text-muted tabular-nums">
                    {publicNotes.length}
                  </span>
                </>
              ),
              panel: shared,
            },
          ]}
        />
      </div>
    </section>
  );
}
