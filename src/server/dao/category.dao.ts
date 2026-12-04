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

/** Admin view: one topic, approved or still a suggestion. */
export interface AdminTopic {
  id: number;
  name: string;
  isApproved: boolean;
  resourceCount: number;
  suggestedBy: { name: string } | null;
}

/** Admin view: one category with all its topics and its resource count (every status). */
export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  resourceCount: number;
  topics: AdminTopic[];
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

  // ---- Admin ----
  listForAdmin(): Promise<AdminCategory[]>;
  /** Case-insensitive name check, or exact slug check, ignoring one category (when editing). */
  nameOrSlugTaken(name: string, slug: string, excludeId?: number): Promise<boolean>;
  create(data: { name: string; slug: string; description: string | null }): Promise<{ id: number; name: string }>;
  update(id: number, data: { name: string; slug: string; description: string | null }): Promise<{ id: number; name: string }>;
  delete(id: number): Promise<void>;
  /** Resources of any status (pending ones too) that point at this category. */
  countResources(id: number): Promise<number>;
  updateTopic(id: number, data: { name?: string; isApproved?: boolean }): Promise<TopicRow>;
  deleteTopic(id: number): Promise<void>;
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

  // ---- Admin ----

  async listForAdmin() {
    const rows = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: { select: { resources: true } },
        topics: {
          // Suggestions first, so admins see what is waiting.
          orderBy: [{ isApproved: "asc" }, { name: "asc" }],
          select: {
            id: true,
            name: true,
            isApproved: true,
            suggestedBy: { select: { name: true } },
            _count: { select: { resources: true } },
          },
        },
      },
    });
    return rows.map(({ _count, topics, ...c }) => ({
      ...c,
      resourceCount: _count.resources,
      topics: topics.map(({ _count: t, ...topic }) => ({ ...topic, resourceCount: t.resources })),
    }));
  }

  async nameOrSlugTaken(name: string, slug: string, excludeId?: number) {
    const count = await prisma.category.count({
      where: {
        OR: [{ name: { equals: name, mode: "insensitive" } }, { slug }],
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }

  create(data: { name: string; slug: string; description: string | null }) {
    return prisma.category.create({ data, select: { id: true, name: true } });
  }

  update(id: number, data: { name: string; slug: string; description: string | null }) {
    return prisma.category.update({ where: { id }, data, select: { id: true, name: true } });
  }

  async delete(id: number) {
    // Its topics go with it (onDelete: Cascade in the schema).
    await prisma.category.delete({ where: { id } });
  }

  countResources(id: number) {
    return prisma.resource.count({ where: { categoryId: id } });
  }

  updateTopic(id: number, data: { name?: string; isApproved?: boolean }) {
    return prisma.topic.update({ where: { id }, data, select: topicSelect });
  }

  async deleteTopic(id: number) {
    // Resources keep existing with topicId = null (onDelete: SetNull in the schema).
    await prisma.topic.delete({ where: { id } });
  }
}

export const categoryDao: CategoryDao = new PrismaCategoryDao();
