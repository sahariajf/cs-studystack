import Link from "next/link";
import { Globe2, Lock, NotebookPen } from "lucide-react";
import { noteService } from "@/server/services/note.service";
import { buttonClasses } from "@/components/ui/button";
import { DeleteNoteButton } from "@/components/notes/DeleteNoteButton";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/** Dashboard "My notes": every note I wrote, newest first, each linking back to its resource. */
export async function NotesTab({ userId }: { userId: string }) {
  const notes = await noteService.listMine(userId);

  return (
    <section aria-labelledby="notes-tab-heading">
      <h2 id="notes-tab-heading" className="visually-hidden">
        My notes
      </h2>
      {notes.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-brand">
            <NotebookPen className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-3 font-semibold text-text-main">No notes yet</p>
          <p className="mt-1 max-w-sm text-sm text-text-muted">
            Open any resource and write in the “My note” tab. Your notes stay private unless you share them.
          </p>
          <Link href="/browse" className={buttonClasses({ size: "sm", className: "mt-4" })}>
            Browse resources
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => {
            const listed = note.resource.status === "APPROVED";
            return (
              <li
                key={note.id}
                className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs transition hover:border-brand/30 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg leading-snug font-bold tracking-tight text-brand">
                      {listed ? (
                        <Link
                          href={`/resources/${note.resource.id}#notes`}
                          className="underline-offset-4 hover:underline"
                        >
                          {note.resource.title}
                        </Link>
                      ) : (
                        note.resource.title
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {note.resource.category.name} · Updated {dateFormat.format(new Date(note.updatedAt))}
                      {!listed && " · resource no longer listed"}
                    </p>
                  </div>
                  <span
                    className={
                      note.isPublic
                        ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-approved-soft px-2.5 py-0.5 text-xs font-semibold text-primary-deep"
                        : "inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-text-muted"
                    }
                  >
                    {note.isPublic ? (
                      <Globe2 className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Lock className="size-3.5" aria-hidden="true" />
                    )}
                    {note.isPublic ? "Public" : "Private"}
                  </span>
                </div>
                <p className="mt-3 line-clamp-4 text-sm whitespace-pre-line text-text-main">{note.preview}</p>
                <div className="mt-4 mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                  {listed ? (
                    <Link
                      href={`/resources/${note.resource.id}#notes`}
                      className="text-sm font-semibold text-brand underline-offset-4 hover:underline"
                    >
                      Open and edit
                      <span className="visually-hidden"> your note on {note.resource.title}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  <DeleteNoteButton
                    noteId={note.id}
                    label="Delete"
                    confirmText={`Delete your note on “${note.resource.title}”? This cannot be undone.`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
