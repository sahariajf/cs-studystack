import "server-only";
import { prisma } from "@/server/db";

export interface OverviewCounts {
  users: number;
  suspendedUsers: number;
  resourcesApproved: number;
  resourcesPending: number;
  reportsPending: number;
  categories: number;
}

/** Counts for the admin overview cards. */
export interface StatsDao {
  overview(): Promise<OverviewCounts>;
}

class PrismaStatsDao implements StatsDao {
  async overview(): Promise<OverviewCounts> {
    const [users, suspendedUsers, resourcesApproved, resourcesPending, reportsPending, categories] =
      await prisma.$transaction([
        prisma.user.count(),
        prisma.user.count({ where: { isSuspended: true } }),
        prisma.resource.count({ where: { status: "APPROVED" } }),
        prisma.resource.count({ where: { status: "PENDING" } }),
        prisma.report.count({ where: { status: "PENDING" } }),
        prisma.category.count(),
      ]);
    return { users, suspendedUsers, resourcesApproved, resourcesPending, reportsPending, categories };
  }
}

export const statsDao: StatsDao = new PrismaStatsDao();
