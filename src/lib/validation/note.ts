import { z } from "zod";

/**
 * PUT /api/resources/[id]/note. `content` is a Tiptap document; its shape is checked and
 * cleaned by the note service (cleanNoteDoc), because a plain zod schema cannot describe a tree well.
 */
export const saveNoteSchema = z.object({
  content: z.unknown(),
  isPublic: z.boolean({ error: "Choose whether the note is public." }),
});

/** The [id] of /api/notes/[id]. */
export const noteIdParam = z.uuid({ error: "Note not found." });

export type SaveNoteInput = z.infer<typeof saveNoteSchema>;
