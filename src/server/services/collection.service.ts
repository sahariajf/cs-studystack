import "server-only";
import { AppError } from "@/server/errors";
import { collectionDao, type CollectionDao, type CollectionSummary } from "@/server/dao/collection.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import type { CreateCollectionInput, UpdateCollectionInput } from "@/lib/validation/collection";
import { collectionIdSchema } from "@/lib/validation/collection";

export const POPULAR_COLLECTIONS_LIMIT = 24;

// Same answer for "does not exist" and "private and not yours", so private collections stay secret.
const NOT_FOUND = "Collection not found.";

/** Rules for Collections (study playlists). */
export class CollectionService {
  constructor(
    private readonly collections: CollectionDao,
    private readonly resources: ResourceDao,
  ) {}

  listMine(user: PublicUser) {
    return this.collections.listByOwner(user.id);
  }

  listSaved(user: PublicUser) {
    return this.collections.listSavedBy(user.id);
  }

  /** Public collections, most saved first. */
  listPopular() {
    return this.collections.listPopular(POPULAR_COLLECTIONS_LIMIT);
  }

  /** Throws 404 unless the viewer may see it: the owner always, others only when it is public. */
  private async visibleSummary(id: string, viewer: PublicUser | null): Promise<CollectionSummary> {
    if (!collectionIdSchema.safeParse(id).success) throw new AppError(NOT_FOUND, 404);
    const collection = await this.collections.findSummary(id);
    if (!collection || (!collection.isPublic && collection.owner.id !== viewer?.id)) {
      throw new AppError(NOT_FOUND, 404);
    }
    return collection;
  }

  /** Changes are for the owner only. A private collection stays a 404 for everyone else. */
  private async ownedSummary(id: string, user: PublicUser) {
    const collection = await this.visibleSummary(id, user);
    if (collection.owner.id !== user.id)
      throw new AppError("Only the owner can change this collection.", 403);
    return collection;
  }

  async get(id: string, viewer: PublicUser | null) {
    await this.visibleSummary(id, viewer);
    const detail = await this.collections.findDetail(id);
    if (!detail) throw new AppError(NOT_FOUND, 404);
    const isOwner = detail.owner.id === viewer?.id;
    const isSaved = viewer && !isOwner ? await this.collections.isSaved(viewer.id, id) : false;
    return { ...detail, isOwner, isSaved };
  }

  create(input: CreateCollectionInput, user: PublicUser) {
    return this.collections.create(user.id, {
      title: input.title,
      description: input.description ?? null,
      isPublic: input.isPublic,
    });
  }

  async update(id: string, input: UpdateCollectionInput, user: PublicUser) {
    await this.ownedSummary(id, user);
    return this.collections.update(id, input);
  }

  async delete(id: string, user: PublicUser) {
    await this.ownedSummary(id, user);
    await this.collections.delete(id);
  }

  async addItem(id: string, resourceId: string, user: PublicUser) {
    await this.ownedSummary(id, user);
    const status = await this.resources.findStatus(resourceId);
    if (status !== "APPROVED")
      throw new AppError("Only approved resources can be added to a collection.", 400);
    await this.collections.addItem(id, resourceId);
  }

  async removeItem(id: string, resourceId: string, user: PublicUser) {
    await this.ownedSummary(id, user);
    await this.collections.removeItem(id, resourceId);
  }

  /**
   * The ids the owner sees, in their new order. Items hidden from the list (no longer approved)
   * are kept after them, in their old order, so nothing is lost.
   */
  async reorder(id: string, resourceIds: string[], user: PublicUser) {
    await this.ownedSummary(id, user);
    const current = await this.collections.itemIds(id);
    const known = new Set(current);
    if (resourceIds.some((r) => !known.has(r))) {
      throw new AppError("The list has changed. Refresh the page and try again.", 400);
    }
    const given = new Set(resourceIds);
    await this.collections.setOrder(id, [...resourceIds, ...current.filter((r) => !given.has(r))]);
  }

  /** Save someone else's public collection. Saving twice is harmless. */
  async save(id: string, user: PublicUser) {
    const collection = await this.visibleSummary(id, user);
    if (collection.owner.id === user.id) throw new AppError("This is your own collection.", 400);
    if (!collection.isPublic) throw new AppError(NOT_FOUND, 404);
    await this.collections.save(user.id, id);
  }

  /** Always allowed (even if the collection became private), so a user can tidy up. */
  async unsave(id: string, user: PublicUser) {
    if (!collectionIdSchema.safeParse(id).success) throw new AppError(NOT_FOUND, 404);
    await this.collections.unsave(user.id, id);
  }

  /** Data for every "Add to collection" button on one page, loaded once. */
  pickerFor(user: PublicUser | null, resourceIds: string[]) {
    if (!user) return Promise.resolve(null);
    return this.collections.listForPicker(user.id, resourceIds);
  }
}

export const collectionService = new CollectionService(collectionDao, resourceDao);
