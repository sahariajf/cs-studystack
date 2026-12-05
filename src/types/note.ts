import type { ResourceStatus } from "@/generated/prisma/enums";
import type { NoteDoc } from "@/lib/notes/format";

/** My note on one resource (GET /api/resources/[id]/note). */
export interface MyNote {
  id: string;
  content: NoteDoc;
  isPublic: boolean;
  updatedAt: Date | string;
}

/** A note someone shared publicly, shown under a resource. */
export interface PublicNote {
  id: string;
  content: NoteDoc;
  updatedAt: Date | string;
  author: { id: string; name: string };
}

/** One row of "My notes" on the dashboard (GET /api/notes). */
export interface NoteListItem {
  id: string;
  /** The start of the note, without formatting. */
  preview: string;
  isPublic: boolean;
  updatedAt: Date | string;
  resource: { id: string; title: string; status: ResourceStatus; category: { name: string } };
}
