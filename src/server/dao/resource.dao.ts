import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import { ResourceStatus } from "@/generated/prisma/enums";
import type { Difficulty, ResourceFormat } from "@/generated/prisma/enums";
import type {
  RatingDistributionItem,
  ResourceCardData,
  ResourceDetailRow,
  SearchSuggestions,
} from "@/types/resource";
import type { ResourceSort } from "@/lib/validation/resource";

/** Shared select for public resource cards. */
export const resourceCardSelect = {
  id: true,
  title: true,
  url: true,
  summary: true,
  difficulty: true,
  format: true,
  ratingAverage: true,
  ratingCount: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  topic: { select: { id: true, name: true } },
  submitter: { select: { id: true, name: true } },
} satisfies Prisma.ResourceSelect;

/** Card fields plus moderation fields, for the admin queue and the details page. */
const moderationResourceSelect = {
  ...resourceCardSelect,
  status: true,
  reviewedAt: true,
  reviewedById: true,
  rejectionReason: true,
  reportCount: true,
} satisfies Prisma.ResourceSelect;

type ModerationResource = Prisma.ResourceGetPayload<{
  select: typeof moderationResourceSelect;
}>;

/** One of my own submissions, in any status (dashboard "My submissions"). */
const submissionSelect = {
  id: true,
  title: true,
  status: true,
  rejectionReason: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ResourceSelect;

export type SubmissionRow = Prisma.ResourceGetPayload<{ select: typeof submissionSelect }>;

export interface ResourceListParams {
  q?: string;
  categorySlug?: string;
  topicId?: number;
  difficulty?: Difficulty;
  format?: ResourceFormat;
  sort: ResourceSort;
  page: number;
  pageSize: number;
}

export interface CreateResourceData {
  title: string;
  url: string;
  summary: string | null;
  difficulty: Difficulty;
  format: ResourceFormat;
  categoryId: number;
  topicId: number | null;
  submitterId: string;
}

export interface ModerationListParams {
  status?: ResourceStatus | "ALL" | "all";
  page: number;
  pageSize: number;
}

export interface ModerationStatusData {
  status: ResourceStatus;
  reviewedById: string;
  reviewedAt: Date;
  rejectionReason: string | null;
  /** Set to 0 when an admin restores a flagged resource, so old reports do not re-flag it. */
  reportCount?: number;
}

export type ModerationCounts = Record<ResourceStatus, number> & { ALL: number };

// Every sort ends with createdAt + id so paging is stable when values tie.
const ORDER_BY: Record<ResourceSort, Prisma.ResourceOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { id: "asc" }],
  "top-rated": [{ ratingAverage: "desc" }, { ratingCount: "desc" }, { createdAt: "desc" }, { id: "asc" }],
  "most-reviewed": [{ ratingCount: "desc" }, { ratingAverage: "desc" }, { createdAt: "desc" }, { id: "asc" }],
};

/** Data access for resources. Only database calls live here, no business rules. */
export interface ResourceDao {
  listApproved(params: ResourceListParams): Promise<{ items: ResourceCardData[]; total: number }>;
  latestApproved(take: number): Promise<ResourceCardData[]>;
  topRatedApproved(take: number): Promise<ResourceCardData[]>;
  suggestApproved(q: string, take: number): Promise<SearchSuggestions["resources"]>;
  findStatus(id: string): Promise<ResourceStatus | null>;
  /** Card + moderation fields for the details page, in any status. */
  findDetail(id: string): Promise<ResourceDetailRow | null>;
  /** How many reviews gave 5, 4, 3, 2 and 1 stars (always 5 entries, 5 stars first). */
  ratingDistribution(id: string): Promise<RatingDistributionItem[]>;
  /** Every resource I submitted, in every status, newest first. */
  listBySubmitter(submitterId: string): Promise<SubmissionRow[]>;
  findActiveUrlsByOrigin(origin: string): Promise<{ id: string; url: string }[]>;
  create(data: CreateResourceData): Promise<ResourceCardData>;

  listByStatus(params: ModerationListParams): Promise<{ items: ModerationResource[]; total: number }>;
  moderationCounts(): Promise<ModerationCounts>;
  runInTransaction<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
  findModerationTarget(id: string, tx?: Prisma.TransactionClient): Promise<{
    id: string;
    title: string;
    status: ResourceStatus;
    submitterId: string | null;
  } | null>;
  updateModerationStatus(tx: Prisma.TransactionClient, id: string, data: ModerationStatusData): Promise<{
    id: string;
    status: ResourceStatus;
  }>;
  incrementApprovedSubmissionsAndMaybePromote(tx: Prisma.TransactionClient, userId: string): Promise<{
    approvedSubmissionsCount: number;
    promotedToTrusted: boolean;
  }>;
}

class PrismaResourceDao implements ResourceDao {
  async listApproved({ q, categorySlug, topicId, difficulty, format, sort, page, pageSize }: ResourceListParams) {
    const where: Prisma.ResourceWhereInput = {
      status: "APPROVED",
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(topicId ? { topicId } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(format ? { format } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    // Promise.all, not $transaction([...]): inside a transaction Prisma loads the card's
    // relations in parallel on one connection, which pg warns about (and pg@9 will refuse).
    const [items, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        select: resourceCardSelect,
        orderBy: ORDER_BY[sort],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.resource.count({ where }),
    ]);
    return { items, total };
  }

  latestApproved(take: number) {
    return prisma.resource.findMany({
      where: { status: "APPROVED" },
      select: resourceCardSelect,
      orderBy: ORDER_BY.newest,
      take,
    });
  }

  topRatedApproved(take: number) {
    return prisma.resource.findMany({
      where: { status: "APPROVED", ratingCount: { gte: 1 } },
      select: resourceCardSelect,
      orderBy: ORDER_BY["top-rated"],
      take,
    });
  }

  suggestApproved(q: string, take: number) {
    return prisma.resource.findMany({
      where: { status: "APPROVED", title: { contains: q, mode: "insensitive" } },
      select: { id: true, title: true, url: true, format: true, category: { select: { name: true } } },
      orderBy: [{ ratingCount: "desc" }, { createdAt: "desc" }, { id: "asc" }],
      take,
    });
  }

  async findStatus(id: string) {
    const row = await prisma.resource.findUnique({ where: { id }, select: { status: true } });
    return row?.status ?? null;
  }

  findDetail(id: string) {
    return prisma.resource.findUnique({ where: { id }, select: moderationResourceSelect });
  }

  async ratingDistribution(id: string) {
    const groups = await prisma.review.groupBy({
      by: ["rating"],
      where: { resourceId: id },
      _count: { _all: true },
    });
    const byStars = new Map(groups.map((g) => [g.rating, g._count._all]));
    return ([5, 4, 3, 2, 1] as const).map((stars) => ({ stars, count: byStars.get(stars) ?? 0 }));
  }

  listBySubmitter(submitterId: string) {
    return prisma.resource.findMany({
      where: { submitterId },
      select: submissionSelect,
      orderBy: ORDER_BY.newest,
    });
  }

  findActiveUrlsByOrigin(origin: string) {
    return prisma.resource.findMany({
      where: {
        status: { in: ["PENDING", "APPROVED"] },
        url: { startsWith: origin, mode: "insensitive" },
      },
      select: { id: true, url: true },
    });
  }

  create(data: CreateResourceData) {
    return prisma.resource.create({
      data: { ...data, status: "PENDING" },
      select: resourceCardSelect,
    });
  }

  async listByStatus({ status, page, pageSize }: ModerationListParams) {
    const where: Prisma.ResourceWhereInput =
      status && status !== "ALL" && status !== "all" ? { status } : {};

    // Promise.all for the same reason as listApproved (relations inside a transaction).
    const [items, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        select: moderationResourceSelect,
        orderBy: ORDER_BY.newest,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.resource.count({ where }),
    ]);
    return { items, total };
  }

  async moderationCounts(): Promise<ModerationCounts> {
    const grouped = await prisma.resource.groupBy({
      by: ["status"],
      _count: { _all: true },
    });
    const counts = Object.fromEntries(
      Object.values(ResourceStatus).map((status) => [status, 0]),
    ) as Record<ResourceStatus, number>;
    let total = 0;
    for (const row of grouped) {
      counts[row.status] = row._count._all;
      total += row._count._all;
    }
    return { ...counts, ALL: total };
  }

  runInTransaction<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return prisma.$transaction((tx) => work(tx));
  }

  findModerationTarget(id: string, tx?: Prisma.TransactionClient) {
    return (tx ?? prisma).resource.findUnique({
      where: { id },
      select: { id: true, title: true, status: true, submitterId: true },
    });
  }

  updateModerationStatus(tx: Prisma.TransactionClient, id: string, data: ModerationStatusData) {
    return tx.resource.update({
      where: { id },
      data,
      select: { id: true, status: true },
    });
  }

  async incrementApprovedSubmissionsAndMaybePromote(tx: Prisma.TransactionClient, userId: string) {
    const user = await tx.user.update({
      where: { id: userId },
      data: { approvedSubmissionsCount: { increment: 1 } },
      select: { approvedSubmissionsCount: true },
    });

    // Only a STUDENT is promoted: an admin's or an already trusted user's role is never changed.
    const promoted = user.approvedSubmissionsCount >= 5
      ? await tx.user.updateMany({
          where: { id: userId, role: "STUDENT" },
          data: { role: "TRUSTED_CONTRIBUTOR" },
        })
      : { count: 0 };

    return {
      approvedSubmissionsCount: user.approvedSubmissionsCount,
      promotedToTrusted: promoted.count === 1,
    };
  }
}

export const resourceDao: ResourceDao = new PrismaResourceDao();
