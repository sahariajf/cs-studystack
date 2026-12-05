import "server-only";
import type { PublicUser } from "@/server/dao/user.dao";
import { bookmarkService } from "@/server/services/bookmark.service";
import { progressService } from "@/server/services/progress.service";
import { collectionService } from "@/server/services/collection.service";
import type { ResourceCardState } from "@/components/resources/ResourceActions";

/**
 * Everything the card buttons need (saved?, my progress, my collections) for every card on a
 * page, in three queries for the whole page instead of three per card.
 */
export async function cardStateFor(
  user: PublicUser | null,
  resourceIds: string[],
): Promise<ResourceCardState> {
  const ids = Array.from(new Set(resourceIds));
  const [saved, progress, collections] = await Promise.all([
    bookmarkService.idsFor(user?.id, ids),
    progressService.statusMap(user?.id, ids),
    collectionService.pickerFor(user, ids),
  ]);
  return { loggedIn: Boolean(user), saved, progress, collections };
}
