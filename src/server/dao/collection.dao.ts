import "server-only";
import { prisma } from "@/server/db";
import { Prisma } from "@/generated/prisma/client";
import { resourceCardSelect } from "@/server/dao/resource.dao";
import type { CollectionDetail, CollectionSummary, PickerCollection } from "@/types/collection";

export type { CollectionDetail, CollectionSummary, PickerCollection };

export interface CollectionData {
  title?: string;
  description?: string | null;
  isPublic?: boolean;
}

const summarySelect = {
  id: true,
  title: true,
  description: true,
  isPublic: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, name: true } },
  _count: {
    select: {
      items: { where: { resource: { status: "APPROVED" } } },
      saves: true,
    },
  },
} satisfies Prisma.CollectionSelect;

type SummaryRow = Prisma.CollectionGetPayload<{ select: typeof summarySelect }>;

function toSummary({ _count, ...c }: SummaryRow): CollectionSummary {
  return { ...c, itemCount: _count.items, saveCount: _count.saves };
}

/** Data access for collections, their items and saves (one aggregate). No business rules here. */
export interface CollectionDao {
  listByOwner(ownerId: string): Promise<CollectionSummary[]>;
  listPopular(take: number): Promise<CollectionSummary[]>;
  /** Public collections this user saved (a collection made private again drops out). */
  listSavedBy(userId: string): Promise<CollectionSummary[]>;
  findSummary(id: string): Promise<CollectionSummary | null>;
  findDetail(id: string): Promise<CollectionDetail | null>;
  create(ownerId: string, data: Required<CollectionData>): Promise<CollectionSummary>;
  update(id: string, data: CollectionData): Promise<CollectionSummary>;
  delete(id: string): Promise<void>;
  /** Adds at the end. Adding a resource that is already there changes nothing. */
  addItem(collectionId: string, resourceId: string): Promise<void>;
  removeItem(collectionId: string, resourceId: string): Promise<void>;
  /** All item resource ids, in order (hidden ones too). */
  itemIds(collectionId: string): Promise<string[]>;
  /** Saves the new positions in one transaction. */
  setOrder(collectionId: string, orderedResourceIds: string[]): Promise<void>;
  isSaved(userId: string, collectionId: string): Promise<boolean>;
  save(userId: string, collectionId: string): Promise<void>;
  unsave(userId: string, collectionId: string): Promise<void>;
  listForPicker(ownerId: string, resourceIds: string[]): Promise<PickerCollection[]>;
}

class PrismaCollectionDao implements CollectionDao {
  async listByOwner(ownerId: string) {
    const rows = await prisma.collection.findMany({
      where: { ownerId },
      select: summarySelect,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(toSummary);
  }

  async listSavedBy(userId: string) {
    const rows = await prisma.collection.findMany({
      where: { isPublic: true, saves: { some: { userId } } },
      select: summarySelect,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(toSummary);
  }

  async listPopular(take: number) {
    const rows = await prisma.collection.findMany({
      where: { isPublic: true },
      select: summarySelect,
      orderBy: [{ saves: { _count: "desc" } }, { updatedAt: "desc" }],
      take,
    });
    return rows.map(toSummary);
  }

  async findSummary(id: string) {
    const row = await prisma.collection.findUnique({ where: { id }, select: summarySelect });
    return row ? toSummary(row) : null;
  }

  async findDetail(id: string) {
    const row = await prisma.collection.findUnique({
      where: { id },
      select: {
        ...summarySelect,
        items: {
          where: { resource: { status: "APPROVED" } },
          orderBy: [{ position: "asc" }, { addedAt: "asc" }],
          select: { resource: { select: resourceCardSelect } },
        },
      },
    });
    if (!row) return null;
    const { items, ...summary } = row;
    return { ...toSummary(summary), items: items.map((i) => i.resource) };
  }

  async create(ownerId: string, data: Required<CollectionData>) {
    const row = await prisma.collection.create({ data: { ...data, ownerId }, select: summarySelect });
    return toSummary(row);
  }

  async update(id: string, data: CollectionData) {
    const row = await prisma.collection.update({ where: { id }, data, select: summarySelect });
    return toSummary(row);
  }

  async delete(id: string) {
    // Items and saves go with it (onDelete: Cascade).
    await prisma.collection.delete({ where: { id } });
  }

  async addItem(collectionId: string, resourceId: string) {
    try {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.collectionItem.findUnique({
          where: { collectionId_resourceId: { collectionId, resourceId } },
          select: { position: true },
        });
        if (existing) return;
        const last = await tx.collectionItem.aggregate({ where: { collectionId }, _max: { position: true } });
        await tx.collectionItem.create({
          data: { collectionId, resourceId, position: (last._max.position ?? -1) + 1 },
        });
        // Touch the collection so "recently updated" ordering stays honest.
        await tx.collection.update({ where: { id: collectionId }, data: { updatedAt: new Date() } });
      });
    } catch (error) {
      // A double click raced us and the row is already there: that is the result we wanted.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return;
      throw error;
    }
  }

  async removeItem(collectionId: string, resourceId: string) {
    await prisma.collectionItem.deleteMany({ where: { collectionId, resourceId } });
  }

  async itemIds(collectionId: string) {
    const rows = await prisma.collectionItem.findMany({
      where: { collectionId },
      orderBy: [{ position: "asc" }, { addedAt: "asc" }],
      select: { resourceId: true },
    });
    return rows.map((r) => r.resourceId);
  }

  async setOrder(collectionId: string, orderedResourceIds: string[]) {
    await prisma.$transaction(
      orderedResourceIds.map((resourceId, position) =>
        prisma.collectionItem.update({
          where: { collectionId_resourceId: { collectionId, resourceId } },
          data: { position },
        }),
      ),
    );
  }

  async isSaved(userId: string, collectionId: string) {
    const count = await prisma.collectionSave.count({ where: { userId, collectionId } });
    return count > 0;
  }

  async save(userId: string, collectionId: string) {
    // skipDuplicates makes a second click harmless.
    await prisma.collectionSave.createMany({ data: [{ userId, collectionId }], skipDuplicates: true });
  }

  async unsave(userId: string, collectionId: string) {
    await prisma.collectionSave.deleteMany({ where: { userId, collectionId } });
  }

  async listForPicker(ownerId: string, resourceIds: string[]) {
    const rows = await prisma.collection.findMany({
      where: { ownerId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        items: { where: { resourceId: { in: resourceIds } }, select: { resourceId: true } },
      },
    });
    return rows.map(({ items, ...c }) => ({ ...c, resourceIds: items.map((i) => i.resourceId) }));
  }
}

export const collectionDao: CollectionDao = new PrismaCollectionDao();
