import "server-only";
import { prisma } from "@/server/db";
import type { PublicStats } from "@/types/stats";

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


/** Counts for the admin overview cards, the badges in the navigation and the home page. */
export interface StatsDao {
  overview(): Promise<OverviewCounts>;
  publicStats(): Promise<PublicStats>;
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

  async publicStats(): Promise<PublicStats> {
    // Independent read-only counts: no transaction needed (a transaction holds a pooled
    // connection and can time out on a cold start of the shared Neon database).
    const [resources, categories, students, reviews] = await Promise.all([
      prisma.resource.count({ where: { status: "APPROVED" } }),
      prisma.category.count(),
      prisma.user.count(),
      prisma.review.count(),
    ]);
    return { resources, categories, students, reviews };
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
