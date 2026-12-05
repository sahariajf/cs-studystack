import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { NoteDoc } from "@/lib/notes/format";
import type { MyNote, NoteListItem, PublicNote } from "@/types/note";

const PREVIEW_CHARS = 220;

/** Data access for personal notes. Only database calls live here, no business rules. */
export interface NoteDao {
  findMine(userId: string, resourceId: string): Promise<MyNote | null>;
  /** Creates or replaces my note on the resource (one per user and resource). */
  upsert(
    userId: string,
    resourceId: string,
    data: { content: NoteDoc; plainText: string; isPublic: boolean },
  ): Promise<MyNote>;
  /** Returns true when a note was removed. */
  deleteMine(userId: string, resourceId: string): Promise<boolean>;
  findOwner(id: string): Promise<{ userId: string; isPublic: boolean } | null>;
  deleteById(id: string): Promise<void>;
  /** Public notes on a resource, most recently updated first. */
  listPublic(resourceId: string, take: number): Promise<PublicNote[]>;
  listByUser(userId: string): Promise<NoteListItem[]>;
  countByUser(userId: string): Promise<number>;
}

const myNoteSelect = { id: true, content: true, isPublic: true, updatedAt: true } satisfies Prisma.NoteSelect;

class PrismaNoteDao implements NoteDao {
  async findMine(userId: string, resourceId: string) {
    const row = await prisma.note.findUnique({
      where: { userId_resourceId: { userId, resourceId } },
      select: myNoteSelect,
    });
    return row ? toMyNote(row) : null;
  }

  async upsert(
    userId: string,
    resourceId: string,
    data: { content: NoteDoc; plainText: string; isPublic: boolean },
  ) {
    const content = data.content as unknown as Prisma.InputJsonValue;
    // upsert on the unique (user, resource) pair: a double click saves once, never twice.
    const row = await prisma.note.upsert({
      where: { userId_resourceId: { userId, resourceId } },
      create: { userId, resourceId, content, plainText: data.plainText, isPublic: data.isPublic },
      update: { content, plainText: data.plainText, isPublic: data.isPublic },
      select: myNoteSelect,
    });
    return toMyNote(row);
  }

  async deleteMine(userId: string, resourceId: string) {
    const result = await prisma.note.deleteMany({ where: { userId, resourceId } });
    return result.count > 0;
  }

  findOwner(id: string) {
    return prisma.note.findUnique({ where: { id }, select: { userId: true, isPublic: true } });
  }

  async deleteById(id: string) {
    await prisma.note.deleteMany({ where: { id } });
  }

  async listPublic(resourceId: string, take: number) {
    const rows = await prisma.note.findMany({
      where: { resourceId, isPublic: true },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take,
      select: { id: true, content: true, updatedAt: true, user: { select: { id: true, name: true } } },
    });
    return rows.map(({ user, content, ...r }) => ({
      ...r,
      content: content as unknown as NoteDoc,
      author: user,
    }));
  }

  async listByUser(userId: string) {
    const rows = await prisma.note.findMany({
      where: { userId },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        plainText: true,
        isPublic: true,
        updatedAt: true,
        resource: { select: { id: true, title: true, status: true, category: { select: { name: true } } } },
      },
    });
    return rows.map(({ plainText, ...r }) => ({ ...r, preview: plainText.slice(0, PREVIEW_CHARS) }));
  }

  countByUser(userId: string) {
    return prisma.note.count({ where: { userId } });
  }
}

function toMyNote(row: {
  id: string;
  content: Prisma.JsonValue;
  isPublic: boolean;
  updatedAt: Date;
}): MyNote {
  return { ...row, content: row.content as unknown as NoteDoc };
}

export const noteDao: NoteDao = new PrismaNoteDao();
