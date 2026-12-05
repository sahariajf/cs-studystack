import "server-only";
import { prisma } from "@/server/db";
import { Prisma } from "@/generated/prisma/client";
import type { PointAction } from "@/generated/prisma/enums";
import type { BadgeSummary, LeaderboardEntry, UserBadgeStatus } from "@/types/gamification";

type DbClient = Prisma.TransactionClient | typeof prisma;

/** Data access for points, badges, and leaderboard rankings. */
export interface GamificationDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
  /** Inserts one PointsLedger row if not already awarded for (userId, action, refId). Returns true if newly inserted. */
  insertPointsOnce(
    data: { userId: string; action: PointAction; refId: string; points: number },
    tx?: Prisma.TransactionClient,
  ): Promise<boolean>;
  findBadgeByCode(code: string, tx?: Prisma.TransactionClient): Promise<BadgeSummary | null>;
  /** Grants the badge if not already earned. Returns true if newly granted. */
  grantBadgeOnce(userId: string, badgeId: number, tx?: Prisma.TransactionClient): Promise<boolean>;
  findBadgeIdByCode(code: string, tx?: Prisma.TransactionClient): Promise<{ id: number; name: string } | null>;
  countHelpfulReviewsByUser(userId: string, tx?: Prisma.TransactionClient): Promise<number>;
  countResolvedReportsByUser(userId: string, tx?: Prisma.TransactionClient): Promise<number>;
  listStudyDaysDesc(userId: string, limit?: number): Promise<Date[]>;
  topPointEarners(since: Date | null, take: number): Promise<{ userId: string; points: number }[]>;
  sumUserPoints(userId: string, since: Date | null): Promise<number>;
  countUsersWithMorePoints(points: number, since: Date | null): Promise<number>;
  findUsersWithBadges(
    userIds: string[],
  ): Promise<Map<string, { id: string; name: string; badges: { code: string; name: string; icon: string }[] }>>;
  listBadgesWithUserStatus(userId: string | null): Promise<UserBadgeStatus[]>;
}

class PrismaGamificationDao implements GamificationDao {
  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(fn);
  }

  async insertPointsOnce(
    data: { userId: string; action: PointAction; refId: string; points: number },
    tx?: Prisma.TransactionClient,
  ) {
    const db: DbClient = tx ?? prisma;
    // skipDuplicates avoids throwing P2002 and keeps an enclosing Postgres transaction healthy.
    const result = await db.pointsLedger.createMany({
      data: [data],
      skipDuplicates: true,
    });
    return result.count > 0;
  }

  findBadgeByCode(code: string, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    return db.badge.findUnique({
      where: { code },
      select: { code: true, name: true, description: true, icon: true },
    });
  }

  findBadgeIdByCode(code: string, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    return db.badge.findUnique({
      where: { code },
      select: { id: true, name: true },
    });
  }

  async grantBadgeOnce(userId: string, badgeId: number, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    const result = await db.userBadge.createMany({
      data: [{ userId, badgeId }],
      skipDuplicates: true,
    });
    return result.count > 0;
  }

  countHelpfulReviewsByUser(userId: string, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    return db.review.count({ where: { userId, helpfulCount: { gte: 1 } } });
  }

  countResolvedReportsByUser(userId: string, tx?: Prisma.TransactionClient) {
    const db: DbClient = tx ?? prisma;
    return db.report.count({ where: { userId, status: "RESOLVED" } });
  }

  async listStudyDaysDesc(userId: string, limit = 30) {
    const rows = await prisma.studyActivity.findMany({
      where: { userId },
      orderBy: { day: "desc" },
      take: limit,
      select: { day: true },
    });
    return rows.map((r) => r.day);
  }

  async topPointEarners(since: Date | null, take: number) {
    const rows = await prisma.pointsLedger.groupBy({
      by: ["userId"],
      where: {
        user: { isSuspended: false },
        ...(since ? { createdAt: { gte: since } } : {}),
      },
      _sum: { points: true },
      orderBy: [{ _sum: { points: "desc" } }, { userId: "asc" }],
      take,
    });
    return rows.map((r) => ({ userId: r.userId, points: r._sum.points ?? 0 }));
  }

  async sumUserPoints(userId: string, since: Date | null) {
    const agg = await prisma.pointsLedger.aggregate({
      where: {
        userId,
        ...(since ? { createdAt: { gte: since } } : {}),
      },
      _sum: { points: true },
    });
    return agg._sum.points ?? 0;
  }

  async countUsersWithMorePoints(points: number, since: Date | null) {
    const rows = await prisma.pointsLedger.groupBy({
      by: ["userId"],
      where: {
        user: { isSuspended: false },
        ...(since ? { createdAt: { gte: since } } : {}),
      },
      _sum: { points: true },
      having: { points: { _sum: { gt: points } } },
    });
    return rows.length;
  }

  async findUsersWithBadges(userIds: string[]) {
    const map = new Map<
      string,
      { id: string; name: string; badges: { code: string; name: string; icon: string }[] }
    >();
    if (userIds.length === 0) return map;

    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true,
        name: true,
        badges: {
          orderBy: { earnedAt: "asc" },
          select: { badge: { select: { code: true, name: true, icon: true } } },
        },
      },
    });
    for (const u of users) {
      map.set(u.id, {
        id: u.id,
        name: u.name,
        badges: u.badges.map((b) => b.badge),
      });
    }
    return map;
  }

  async listBadgesWithUserStatus(userId: string | null): Promise<UserBadgeStatus[]> {
    const badges = await prisma.badge.findMany({
      orderBy: { id: "asc" },
      select: {
        code: true,
        name: true,
        description: true,
        icon: true,
        ...(userId
          ? {
              awards: {
                where: { userId },
                select: { earnedAt: true },
                take: 1,
              },
            }
          : {}),
      },
    });
    return badges.map((b) => ({
      code: b.code,
      name: b.name,
      description: b.description,
      icon: b.icon,
      earnedAt: "awards" in b && Array.isArray(b.awards) ? (b.awards[0]?.earnedAt ?? null) : null,
    }));
  }
}

export type { LeaderboardEntry };
export const gamificationDao: GamificationDao = new PrismaGamificationDao();
