import "server-only";
import { prisma } from "@/server/db";
import { resourceCardSelect } from "@/server/dao/resource.dao";
import type { ResourceCardData } from "@/types/resource";

/** Data access for bookmarks ("Saved"). Only database calls live here, no business rules. */
export interface BookmarkDao {
  /** My bookmarked APPROVED resources, newest bookmark first. */
  listResources(userId: string): Promise<ResourceCardData[]>;
  /** Ids of every resource I bookmarked (one query per page, not one per card). */
  listResourceIds(userId: string, resourceIds?: string[]): Promise<string[]>;
  /** Creates the bookmark; does nothing when it already exists. */
  createOnce(userId: string, resourceId: string): Promise<void>;
  /** Returns true when a bookmark was removed. */
  delete(userId: string, resourceId: string): Promise<boolean>;
  countApproved(userId: string): Promise<number>;
}

class PrismaBookmarkDao implements BookmarkDao {
  async listResources(userId: string) {
    const rows = await prisma.bookmark.findMany({
      // A bookmarked link that was later flagged or archived drops out of the list.
      where: { userId, resource: { status: "APPROVED" } },
      orderBy: { createdAt: "desc" },
      select: { resource: { select: resourceCardSelect } },
    });
    return rows.map((r) => r.resource);
  }

  async listResourceIds(userId: string, resourceIds?: string[]) {
    const rows = await prisma.bookmark.findMany({
      where: { userId, ...(resourceIds ? { resourceId: { in: resourceIds } } : {}) },
      select: { resourceId: true },
    });
    return rows.map((r) => r.resourceId);
  }

  async createOnce(userId: string, resourceId: string) {
    // skipDuplicates makes a double click harmless instead of a unique-key error.
    await prisma.bookmark.createMany({ data: [{ userId, resourceId }], skipDuplicates: true });
  }

  async delete(userId: string, resourceId: string) {
    const result = await prisma.bookmark.deleteMany({ where: { userId, resourceId } });
    return result.count > 0;
  }

  countApproved(userId: string) {
    return prisma.bookmark.count({ where: { userId, resource: { status: "APPROVED" } } });
  }
}

export const bookmarkDao: BookmarkDao = new PrismaBookmarkDao();
