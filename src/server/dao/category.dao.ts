import "server-only";
import { prisma } from "@/server/db";

export interface CategoryWithCount {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  /** Approved resources only. */
  resourceCount: number;
}

export interface TopicRow {
  id: number;
  name: string;
  categoryId: number;
  isApproved: boolean;
}

/** Data access for categories and their topics (one aggregate). No business rules here. */
export interface CategoryDao {
  listWithApprovedCounts(): Promise<CategoryWithCount[]>;
  findById(id: number): Promise<{ id: number; name: string; slug: string } | null>;
  findBySlug(slug: string): Promise<{ id: number; name: string; slug: string } | null>;
  listApprovedTopics(categoryId: number): Promise<TopicRow[]>;
  findTopic(id: number): Promise<TopicRow | null>;
  /** Case-insensitive: "SQL" and "sql" are the same topic. */
  topicNameTaken(categoryId: number, name: string, excludeId?: number): Promise<boolean>;
  createTopic(data: { name: string; categoryId: number; isApproved: boolean; suggestedById?: string }): Promise<TopicRow>;
}

const topicSelect = { id: true, name: true, categoryId: true, isApproved: true } as const;

class PrismaCategoryDao implements CategoryDao {
  async listWithApprovedCounts() {
    const rows = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: { select: { resources: { where: { status: "APPROVED" } } } },
      },
    });
    return rows.map(({ _count, ...c }) => ({ ...c, resourceCount: _count.resources }));
  }

  findById(id: number) {
    return prisma.category.findUnique({ where: { id }, select: { id: true, name: true, slug: true } });
  }

  findBySlug(slug: string) {
    return prisma.category.findUnique({ where: { slug }, select: { id: true, name: true, slug: true } });
  }

  listApprovedTopics(categoryId: number) {
    return prisma.topic.findMany({
      where: { categoryId, isApproved: true },
      select: topicSelect,
      orderBy: { name: "asc" },
    });
  }

  findTopic(id: number) {
    return prisma.topic.findUnique({ where: { id }, select: topicSelect });
  }

  async topicNameTaken(categoryId: number, name: string, excludeId?: number) {
    const count = await prisma.topic.count({
      where: {
        categoryId,
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }

  createTopic(data: { name: string; categoryId: number; isApproved: boolean; suggestedById?: string }) {
    return prisma.topic.create({ data, select: topicSelect });
  }
}

export const categoryDao: CategoryDao = new PrismaCategoryDao();
