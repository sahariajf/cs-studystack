import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { ReviewSort } from "@/lib/validation/review";
import type { ReviewItem } from "@/types/review";

const reviewSelect = {
  id: true,
  rating: true,
  content: true,
  helpfulCount: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true } },
} satisfies Prisma.ReviewSelect;

// Inside a transaction we select only plain columns and load the author with a second,
// sequential query: Prisma loads nested relations in parallel on the transaction's single
// connection, which pg warns about ("client is already executing a query").
const reviewColumnsSelect = {
  id: true,
  rating: true,
  content: true,
  helpfulCount: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
} satisfies Prisma.ReviewSelect;

async function withAuthor(
  tx: Prisma.TransactionClient,
  row: Prisma.ReviewGetPayload<{ select: typeof reviewColumnsSelect }>,
): Promise<ReviewItem> {
  const { userId, ...rest } = row;
  const author = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, name: true } });
  return { ...rest, user: author, votedByMe: false, isMine: true };
}

/** Data access for resource reviews and helpful votes. */
export interface ReviewDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
  listByResource(resourceId: string, sort: ReviewSort, viewerId: string | null): Promise<ReviewItem[]>;
  findByUserAndResource(
    userId: string,
    resourceId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<{ id: string } | null>;
  findReviewAuthor(
    reviewId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<{ id: string; userId: string; helpfulCount: number } | null>;
  createReview(
    tx: Prisma.TransactionClient,
    data: { userId: string; resourceId: string; rating: number; content: string | null },
  ): Promise<ReviewItem>;
  updateReview(
    tx: Prisma.TransactionClient,
    id: string,
    data: { rating: number; content: string | null },
  ): Promise<ReviewItem>;
  deleteReview(tx: Prisma.TransactionClient, id: string): Promise<void>;
  recalculateResourceRating(
    tx: Prisma.TransactionClient,
    resourceId: string,
  ): Promise<{ ratingAverage: number; ratingCount: number }>;
  addVoteOnce(tx: Prisma.TransactionClient, reviewId: string, userId: string): Promise<boolean>;
  removeVote(tx: Prisma.TransactionClient, reviewId: string, userId: string): Promise<boolean>;
  syncHelpfulCount(tx: Prisma.TransactionClient, reviewId: string): Promise<number>;
}

class PrismaReviewDao implements ReviewDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(fn);
  }

  async listByResource(resourceId: string, sort: ReviewSort, viewerId: string | null): Promise<ReviewItem[]> {
    const orderBy: Prisma.ReviewOrderByWithRelationInput[] =
      sort === "helpful"
        ? [{ helpfulCount: "desc" }, { createdAt: "desc" }, { id: "asc" }]
        : [{ createdAt: "desc" }, { id: "asc" }];

    const rows = await prisma.review.findMany({
      where: { resourceId },
      orderBy,
      select: {
        ...reviewSelect,
        ...(viewerId
          ? {
              votes: {
                where: { userId: viewerId },
                select: { userId: true },
                take: 1,
              },
            }
          : {}),
      },
    });

    return rows.map((row) => {
      const votedByMe = "votes" in row && Array.isArray(row.votes) && row.votes.length > 0;
      return {
        id: row.id,
        rating: row.rating,
        content: row.content,
        helpfulCount: row.helpfulCount,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        user: row.user,
        votedByMe,
        isMine: viewerId !== null && row.user.id === viewerId,
      };
    });
  }

  findByUserAndResource(userId: string, resourceId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.review.findUnique({
      where: { userId_resourceId: { userId, resourceId } },
      select: { id: true },
    });
  }

  findReviewAuthor(reviewId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.review.findUnique({
      where: { id: reviewId },
      select: { id: true, userId: true, helpfulCount: true },
    });
  }

  async createReview(
    tx: Prisma.TransactionClient,
    data: { userId: string; resourceId: string; rating: number; content: string | null },
  ): Promise<ReviewItem> {
    const row = await tx.review.create({ data, select: reviewColumnsSelect });
    return withAuthor(tx, row);
  }

  async updateReview(
    tx: Prisma.TransactionClient,
    id: string,
    data: { rating: number; content: string | null },
  ): Promise<ReviewItem> {
    const row = await tx.review.update({ where: { id }, data, select: reviewColumnsSelect });
    return withAuthor(tx, row);
  }

  async deleteReview(tx: Prisma.TransactionClient, id: string) {
    await tx.review.delete({ where: { id } });
  }

  async recalculateResourceRating(tx: Prisma.TransactionClient, resourceId: string) {
    const agg = await tx.review.aggregate({
      where: { resourceId },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const ratingCount = agg._count._all;
    const ratingAverage =
      ratingCount === 0 || agg._avg.rating === null ? 0 : Math.round(agg._avg.rating * 100) / 100;

    await tx.resource.update({
      where: { id: resourceId },
      data: { ratingAverage, ratingCount },
    });
    return { ratingAverage, ratingCount };
  }

  async addVoteOnce(tx: Prisma.TransactionClient, reviewId: string, userId: string) {
    const result = await tx.reviewVote.createMany({
      data: [{ reviewId, userId }],
      skipDuplicates: true,
    });
    return result.count > 0;
  }

  async removeVote(tx: Prisma.TransactionClient, reviewId: string, userId: string) {
    const result = await tx.reviewVote.deleteMany({
      where: { reviewId, userId },
    });
    return result.count > 0;
  }

  async syncHelpfulCount(tx: Prisma.TransactionClient, reviewId: string) {
    const helpfulCount = await tx.reviewVote.count({ where: { reviewId } });
    await tx.review.update({ where: { id: reviewId }, data: { helpfulCount } });
    return helpfulCount;
  }
}

export const reviewDao: ReviewDao = new PrismaReviewDao();
