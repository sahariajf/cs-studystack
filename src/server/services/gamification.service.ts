import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { PointAction } from "@/generated/prisma/enums";
import { gamificationDao, type GamificationDao } from "@/server/dao/gamification.dao";
import { notificationService, type NotificationService } from "@/server/services/notification.service";
import type { LeaderboardData, LeaderboardEntry, UserGamificationSummary } from "@/types/gamification";

export const POINT_VALUES: Record<PointAction, number> = {
  SUBMISSION_APPROVED: 10,
  REVIEW_WRITTEN: 2,
  REVIEW_MARKED_HELPFUL: 1,
  REPORT_CONFIRMED: 3,
};

export const LEADERBOARD_LIMIT = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

function sevenDaysAgo() {
  return new Date(Date.now() - 7 * DAY_MS);
}

/** Computes current consecutive study days ending today or yesterday (UTC date). */
function computeConsecutiveStreak(daysDesc: Date[]): number {
  if (daysDesc.length === 0) return 0;
  const uniqueUtcDays = Array.from(
    new Set(daysDesc.map((d) => d.toISOString().slice(0, 10))),
  ).sort((a, b) => (a > b ? -1 : 1));

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
  if (uniqueUtcDays[0] !== today && uniqueUtcDays[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueUtcDays.length; i++) {
    const prev = Date.parse(`${uniqueUtcDays[i - 1]}T00:00:00Z`);
    const curr = Date.parse(`${uniqueUtcDays[i]}T00:00:00Z`);
    if (prev - curr === DAY_MS) streak++;
    else break;
  }
  return streak;
}

/** Points, badges and leaderboard rules. */
export class GamificationService {
  constructor(
    private readonly gamification: GamificationDao,
    private readonly notifications: NotificationService,
  ) {}

  /**
   * Records points for an action. The unique (userId, action, refId) key ensures
   * repeating the same action never double-counts.
   */
  async awardPoints(
    tx: Prisma.TransactionClient,
    params: { userId: string; action: PointAction; refId: string; points?: number },
  ): Promise<{ awarded: boolean }> {
    const points = params.points ?? POINT_VALUES[params.action];
    const awarded = await this.gamification.insertPointsOnce(
      { userId: params.userId, action: params.action, refId: params.refId, points },
      tx,
    );
    return { awarded };
  }

  /** Grants a badge if the user does not have it yet and notifies them when it is new. */
  async awardBadge(
    tx: Prisma.TransactionClient,
    params: { userId: string; code: string },
  ): Promise<{ awarded: boolean }> {
    const badge = await this.gamification.findBadgeIdByCode(params.code, tx);
    if (!badge) return { awarded: false };

    const awarded = await this.gamification.grantBadgeOnce(params.userId, badge.id, tx);
    if (awarded) {
      await this.notifications.notify(
        {
          recipientId: params.userId,
          type: "BADGE",
          message: `You earned the ${badge.name} badge!`,
          link: "/dashboard",
        },
        tx,
      );
    }
    return { awarded };
  }

  async checkSubmissionBadges(
    tx: Prisma.TransactionClient,
    userId: string,
    approvedCount: number,
  ) {
    if (approvedCount >= 1) {
      await this.awardBadge(tx, { userId, code: "FIRST_SUBMISSION" });
    }
    if (approvedCount >= 5) {
      await this.awardBadge(tx, { userId, code: "TRUSTED_CONTRIBUTOR" });
    }
  }

  async checkTopReviewerBadge(tx: Prisma.TransactionClient, userId: string) {
    const helpfulReviews = await this.gamification.countHelpfulReviewsByUser(userId, tx);
    if (helpfulReviews >= 10) {
      await this.awardBadge(tx, { userId, code: "TOP_REVIEWER" });
    }
  }

  async checkBugHunterBadge(tx: Prisma.TransactionClient, userId: string) {
    const confirmedReports = await this.gamification.countResolvedReportsByUser(userId, tx);
    if (confirmedReports >= 5) {
      await this.awardBadge(tx, { userId, code: "BUG_HUNTER" });
    }
  }

  /**
   * Awards STREAK_7_DAYS once a student hits a 7-day study streak.
   * Accepts an already-computed streak or derives it from study_activity.
   */
  async checkStreakBadge(userId: string, streakDays?: number) {
    const streak =
      streakDays ?? computeConsecutiveStreak(await this.gamification.listStudyDaysDesc(userId, 30));
    if (streak < 7) return { awarded: false };
    return this.gamification.runInTransaction((tx) =>
      this.awardBadge(tx, { userId, code: "STREAK_7_DAYS" }),
    );
  }

  async getLeaderboard(
    period: "week" | "all",
    viewer: { id: string; name: string } | null = null,
  ): Promise<LeaderboardData> {
    const since = period === "week" ? sevenDaysAgo() : null;
    const topRows = await this.gamification.topPointEarners(since, LEADERBOARD_LIMIT);

    const userIds = topRows.map((r) => r.userId);
    if (viewer && !userIds.includes(viewer.id)) userIds.push(viewer.id);
    const userMap = await this.gamification.findUsersWithBadges(userIds);

    const items: LeaderboardEntry[] = topRows.map((row, index) => {
      const profile = userMap.get(row.userId);
      return {
        rank: index + 1,
        user: { id: row.userId, name: profile?.name ?? "Student" },
        points: row.points,
        badges: profile?.badges ?? [],
      };
    });

    let viewerEntry: LeaderboardEntry | null = null;
    if (viewer) {
      const inTop = items.find((item) => item.user.id === viewer.id);
      if (!inTop) {
        const points = await this.gamification.sumUserPoints(viewer.id, since);
        const higher = await this.gamification.countUsersWithMorePoints(points, since);
        const profile = userMap.get(viewer.id);
        viewerEntry = {
          rank: higher + 1,
          user: { id: viewer.id, name: profile?.name ?? viewer.name },
          points,
          badges: profile?.badges ?? [],
        };
      }
    }

    return { period, items, viewer: viewerEntry };
  }

  async getUserSummary(userId: string | null): Promise<UserGamificationSummary> {
    if (!userId) {
      return {
        totalPoints: 0,
        weeklyPoints: 0,
        badges: await this.gamification.listBadgesWithUserStatus(null),
      };
    }
    const [totalPoints, weeklyPoints, badges] = await Promise.all([
      this.gamification.sumUserPoints(userId, null),
      this.gamification.sumUserPoints(userId, sevenDaysAgo()),
      this.gamification.listBadgesWithUserStatus(userId),
    ]);
    return { totalPoints, weeklyPoints, badges };
  }
}

export const gamificationService = new GamificationService(gamificationDao, notificationService);
