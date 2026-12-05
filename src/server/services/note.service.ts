import "server-only";
import { AppError } from "@/server/errors";
import { noteDao, type NoteDao } from "@/server/dao/note.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import type { SaveNoteInput } from "@/lib/validation/note";
import { cleanNoteDoc } from "@/lib/notes/clean";
import { NOTE_MAX_CHARS, NOTE_MAX_JSON_BYTES } from "@/lib/notes/format";
import type { MyNote, NoteListItem, PublicNote } from "@/types/note";

const PUBLIC_NOTES_SHOWN = 50;

/** Rules for personal notes: one per user and resource, private unless the owner shares it. */
export class NoteService {
  constructor(
    private readonly notes: NoteDao,
    private readonly resources: ResourceDao,
  ) {}

  /** My note on a resource, or null if I have not written one. */
  getMine(userId: string, resourceId: string): Promise<MyNote | null> {
    return this.notes.findMine(userId, resourceId);
  }

  /**
   * Saves my note (create or update). Notes go on approved resources only. The content is
   * rebuilt with only the allowed formatting before it is stored (cleanNoteDoc).
   */
  async save(userId: string, resourceId: string, input: SaveNoteInput): Promise<MyNote> {
    await this.requireApproved(resourceId);
    if (JSON.stringify(input.content ?? null).length > NOTE_MAX_JSON_BYTES) {
      throw new AppError("This note is too long. Split it up or remove some formatting.", 400);
    }
    const cleaned = cleanNoteDoc(input.content);
    if (!cleaned) throw new AppError("The note could not be read. Reload the page and try again.", 400);
    const text = cleaned.plainText.trim();
    if (!text) throw new AppError("Write something before saving.", 400);
    if (text.length > NOTE_MAX_CHARS) {
      throw new AppError(`Notes can be up to ${NOTE_MAX_CHARS.toLocaleString("en")} characters.`, 400);
    }
    return this.notes.upsert(userId, resourceId, {
      content: cleaned.doc,
      plainText: cleaned.plainText,
      isPublic: input.isPublic,
    });
  }

  /** Deleting a note that is not there is harmless (a double click). */
  async removeMine(userId: string, resourceId: string) {
    await this.notes.deleteMine(userId, resourceId);
    return { resourceId, deleted: true };
  }

  /**
   * Delete by note id: the owner can delete their own note, an admin can delete a public one.
   * Anyone else gets 404, so private notes cannot be probed.
   */
  async removeById(noteId: string, user: PublicUser) {
    const note = await this.notes.findOwner(noteId);
    const allowed = note && (note.userId === user.id || (user.role === "ADMIN" && note.isPublic));
    if (!allowed) throw new AppError("Note not found.", 404);
    await this.notes.deleteById(noteId);
    return { id: noteId, deleted: true };
  }

  /** Public notes under a resource. Notes on resources that are not approved stay hidden. */
  async listPublic(resourceId: string): Promise<PublicNote[]> {
    if ((await this.resources.findStatus(resourceId)) !== "APPROVED") return [];
    return this.notes.listPublic(resourceId, PUBLIC_NOTES_SHOWN);
  }

  listMine(userId: string): Promise<NoteListItem[]> {
    return this.notes.listByUser(userId);
  }

  countMine(userId: string) {
    return this.notes.countByUser(userId);
  }

  private async requireApproved(resourceId: string) {
    if ((await this.resources.findStatus(resourceId)) !== "APPROVED") {
      throw new AppError("Resource not found.", 404);
    }
  }
}

export const noteService = new NoteService(noteDao, resourceDao);
