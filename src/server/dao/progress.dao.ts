import "server-only";
import { prisma } from "@/server/db";
import type { ProgressStatus } from "@/generated/prisma/enums";
import { resourceCardSelect } from "@/server/dao/resource.dao";
import type { ResourceCardData } from "@/types/resource";

export interface TrackedResourceRow {
  status: ProgressStatus;
  category: { id: number; name: string; slug: string };
}

/** Data access for the learning progress tracker. Only database calls live here. */
export interface ProgressDao {
  /**
   * Upserts my progress on one resource and, in the same transaction,
   * adds 1 to my study activity for `day`.
   */
  setStatusAndRecordActivity(input: {
    userId: string;
    resourceId: string;
    status: ProgressStatus;
    completedAt: Date | null;
    day: Date;
  }): Promise<{ status: ProgressStatus; completedAt: Date | null }>;
  /** My status per resource, only for the given resources (one query per page). */
  statusMap(userId: string, resourceIds?: string[]): Promise<Map<string, ProgressStatus>>;
  /** Every resource I track, with its category, for the summary counts and bars. */
  listTracked(userId: string): Promise<TrackedResourceRow[]>;
  /** My IN_PROGRESS approved resources, most recently touched first. */
  listResourcesByStatus(userId: string, status: ProgressStatus, take: number): Promise<ResourceCardData[]>;
  /** Activity rows from `since` (inclusive). */
  activitySince(userId: string, since: Date): Promise<{ day: Date; actionsCount: number }[]>;
  /** Every day I studied (only the dates), for the longest streak. */
  allActivityDays(userId: string): Promise<Date[]>;
}

class PrismaProgressDao implements ProgressDao {
  setStatusAndRecordActivity({
    userId,
    resourceId,
    status,
    completedAt,
    day,
  }: {
    userId: string;
    resourceId: string;
    status: ProgressStatus;
    completedAt: Date | null;
    day: Date;
  }) {
    return prisma.$transaction(async (tx) => {
      const progress = await tx.resourceProgress.upsert({
        where: { userId_resourceId: { userId, resourceId } },
        create: { userId, resourceId, status, completedAt },
        update: { status, completedAt },
        select: { status: true, completedAt: true },
      });
      await tx.studyActivity.upsert({
        where: { userId_day: { userId, day } },
        create: { userId, day, actionsCount: 1 },
        update: { actionsCount: { increment: 1 } },
      });
      return progress;
    });
  }

  async statusMap(userId: string, resourceIds?: string[]) {
    const rows = await prisma.resourceProgress.findMany({
      where: { userId, ...(resourceIds ? { resourceId: { in: resourceIds } } : {}) },
      select: { resourceId: true, status: true },
    });
    return new Map(rows.map((r) => [r.resourceId, r.status]));
  }

  async listTracked(userId: string) {
    const rows = await prisma.resourceProgress.findMany({
      where: { userId },
      select: {
        status: true,
        resource: { select: { category: { select: { id: true, name: true, slug: true } } } },
      },
    });
    return rows.map((r) => ({ status: r.status, category: r.resource.category }));
  }

  async listResourcesByStatus(userId: string, status: ProgressStatus, take: number) {
    const rows = await prisma.resourceProgress.findMany({
      where: { userId, status, resource: { status: "APPROVED" } },
      orderBy: { updatedAt: "desc" },
      take,
      select: { resource: { select: resourceCardSelect } },
    });
    return rows.map((r) => r.resource);
  }

  activitySince(userId: string, since: Date) {
    return prisma.studyActivity.findMany({
      where: { userId, day: { gte: since } },
      orderBy: { day: "asc" },
      select: { day: true, actionsCount: true },
    });
  }

  async allActivityDays(userId: string) {
    const rows = await prisma.studyActivity.findMany({
      where: { userId },
      orderBy: { day: "asc" },
      select: { day: true },
    });
    return rows.map((r) => r.day);
  }
}

export const progressDao: ProgressDao = new PrismaProgressDao();
