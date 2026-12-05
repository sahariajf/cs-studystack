import "server-only";
import { AppError } from "@/server/errors";
import { bookmarkDao, type BookmarkDao } from "@/server/dao/bookmark.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import type { ResourceCardData } from "@/types/resource";

/** Rules for saving (bookmarking) resources. */
export class BookmarkService {
  constructor(
    private readonly bookmarks: BookmarkDao,
    private readonly resources: ResourceDao,
  ) {}

  list(userId: string): Promise<ResourceCardData[]> {
    return this.bookmarks.listResources(userId);
  }

  count(userId: string) {
    return this.bookmarks.countApproved(userId);
  }

  /**
   * The ids I bookmarked, as a Set, loaded once per page so each card only needs `saved`.
   * Pass the ids shown on the page to keep the query small. Logged out → empty set.
   */
  async idsFor(userId: string | null | undefined, resourceIds?: string[]): Promise<Set<string>> {
    if (!userId || resourceIds?.length === 0) return new Set();
    return new Set(await this.bookmarks.listResourceIds(userId, resourceIds));
  }

  /** Only approved resources can be saved. Saving twice is harmless. */
  async add(userId: string, resourceId: string) {
    const status = await this.resources.findStatus(resourceId);
    if (status !== "APPROVED") throw new AppError("Resource not found.", 404);
    await this.bookmarks.createOnce(userId, resourceId);
    return { resourceId, saved: true };
  }

  /** Removing a bookmark that is not there is also harmless (a double click). */
  async remove(userId: string, resourceId: string) {
    await this.bookmarks.delete(userId, resourceId);
    return { resourceId, saved: false };
  }
}

export const bookmarkService = new BookmarkService(bookmarkDao, resourceDao);
