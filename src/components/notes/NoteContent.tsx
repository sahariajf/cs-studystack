import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { noteExtensions } from "@/lib/notes/extensions";
import { toPlainText } from "@/lib/notes/clean";
import type { NoteDoc } from "@/lib/notes/format";
import { cn } from "@/lib/utils";

/**
 * A saved note, read-only. Rendered straight from the stored JSON with the same extensions as
 * the editor (no editor is loaded), so it works in server components and costs no JavaScript.
 */
export function NoteContent({ content, className }: { content: NoteDoc; className?: string }) {
  let body: React.ReactNode;
  try {
    body = renderToReactElement({ content, extensions: noteExtensions });
  } catch {
    // Never break the page over one odd note: fall back to its plain text.
    body = <p className="whitespace-pre-line">{toPlainText(content)}</p>;
  }
  return <div className={cn("note-content", className)}>{body}</div>;
}
