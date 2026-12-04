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

export interface NavCounts {
  unreadNotifications: number;
  /** Only filled for admins (0 otherwise). */
  pendingResources: number;
  openReports: number;
}

/** Counts for the admin overview cards and the badges in the navigation. */
export interface StatsDao {
  overview(): Promise<OverviewCounts>;
  navCounts(userId: string, isAdmin: boolean): Promise<NavCounts>;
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

  async navCounts(userId: string, isAdmin: boolean): Promise<NavCounts> {
    const unreadNotifications = await prisma.notification.count({
      where: { recipientId: userId, isRead: false },
    });
    if (!isAdmin) return { unreadNotifications, pendingResources: 0, openReports: 0 };
    const [pendingResources, openReports] = await prisma.$transaction([
      prisma.resource.count({ where: { status: "PENDING" } }),
      prisma.report.count({ where: { status: "PENDING" } }),
    ]);
    return { unreadNotifications, pendingResources, openReports };
  }
}

export const statsDao: StatsDao = new PrismaStatsDao();
