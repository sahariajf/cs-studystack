import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import type { Difficulty, ResourceFormat, ResourceStatus } from "@/generated/prisma/enums";
import type { ResourceCardData, SearchSuggestions } from "@/types/resource";
import type { ResourceSort } from "@/lib/validation/resource";

/**
 * The fields every resource card needs. Teammates: reuse this select for any list of
 * resources (bookmarks, collections, dashboard …) so all lists return ResourceCardData.
 */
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
  /** Approved resources whose title contains the text (any case), most reviewed first. */
  suggestApproved(q: string, take: number): Promise<SearchSuggestions["resources"]>;
  findStatus(id: string): Promise<ResourceStatus | null>;
  /** PENDING or APPROVED resources whose link starts with this origin (for the duplicate check). */
  findActiveUrlsByOrigin(origin: string): Promise<{ id: string; url: string }[]>;
  create(data: CreateResourceData): Promise<ResourceCardData>;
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
    const [items, total] = await prisma.$transaction([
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
}

export const resourceDao: ResourceDao = new PrismaResourceDao();
