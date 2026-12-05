import "server-only";
import { prisma } from "@/server/db";
import type { CategoryCount, PublicStats, StatusCount, TopContributor } from "@/types/stats";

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

/** Resources shared in one 7-day window (0 = the last 7 days), by their current status. */
export interface WeekStatusRow {
  week: number;
  status: StatusCount["status"];
  count: number;
}

/** Counts for the admin overview cards and charts, the badges in the navigation and the home page. */
export interface StatsDao {
  overview(): Promise<OverviewCounts>;
  submissionsByWeek(weeks: number): Promise<WeekStatusRow[]>;
  statusCounts(): Promise<StatusCount[]>;
  approvedByCategory(): Promise<CategoryCount[]>;
  topContributors(limit: number): Promise<TopContributor[]>;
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

  async submissionsByWeek(weeks: number): Promise<WeekStatusRow[]> {
    return prisma.$queryRaw<WeekStatusRow[]>`
      SELECT floor(extract(epoch FROM (now() - created_at)) / 604800)::int AS week,
             status::text AS status,
             count(*)::int AS count
      FROM resources
      WHERE created_at > now() - make_interval(days => ${weeks * 7})
      GROUP BY 1, 2`;
  }

  async statusCounts(): Promise<StatusCount[]> {
    const rows = await prisma.resource.groupBy({ by: ["status"], _count: { _all: true } });
    return rows.map((r) => ({ status: r.status, count: r._count._all }));
  }

  /** Every category with at least one approved resource, largest first. */
  async approvedByCategory(): Promise<CategoryCount[]> {
    const rows = await prisma.resource.groupBy({
      by: ["categoryId"],
      where: { status: "APPROVED" },
      _count: { _all: true },
      orderBy: { _count: { categoryId: "desc" } },
    });
    const names = await prisma.category.findMany({
      where: { id: { in: rows.map((r) => r.categoryId) } },
      select: { id: true, name: true, slug: true },
    });
    const byId = new Map(names.map((c) => [c.id, c]));
    return rows.flatMap((r) => {
      const c = byId.get(r.categoryId);
      return c ? [{ name: c.name, slug: c.slug, count: r._count._all }] : [];
    });
  }

  /** Students with the most approved links (admins are left out: they add the starter content). */
  async topContributors(limit: number): Promise<TopContributor[]> {
    const rows = await prisma.resource.groupBy({
      by: ["submitterId"],
      where: { status: "APPROVED", submitterId: { not: null }, submitter: { role: { not: "ADMIN" } } },
      _count: { _all: true },
      orderBy: [{ _count: { submitterId: "desc" } }, { submitterId: "asc" }],
      take: limit,
    });
    const users = await prisma.user.findMany({
      where: { id: { in: rows.map((r) => r.submitterId!) } },
      select: { id: true, name: true, role: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    return rows.flatMap((r) => {
      const u = byId.get(r.submitterId!);
      return u ? [{ ...u, approved: r._count._all }] : [];
    });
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
