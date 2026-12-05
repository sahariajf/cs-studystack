import "server-only";
import { statsDao, type StatsDao } from "@/server/dao/stats.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import { STUDY_TIME_ZONE } from "@/lib/study-day";
import type { AdminCharts, WeeklySubmissions } from "@/types/stats";

export const CHART_WEEKS = 8;
export const TOP_CATEGORIES = 8;
export const TOP_CONTRIBUTORS = 5;

const DAY_MS = 24 * 60 * 60 * 1000;
const weekLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: STUDY_TIME_ZONE });

/** Read-only numbers for the admin overview, the navigation badges and the home page. */
export class StatsService {
  constructor(private readonly stats: StatsDao) {}

  adminOverview() {
    return this.stats.overview();
  }

  /** Data for the four charts on the admin overview. */
  async adminCharts(): Promise<AdminCharts> {
    const [weekRows, statuses, categories, contributors] = await Promise.all([
      this.stats.submissionsByWeek(CHART_WEEKS),
      this.stats.statusCounts(),
      this.stats.approvedByCategory(),
      this.stats.topContributors(TOP_CONTRIBUTORS),
    ]);

    // Oldest window first; window 0 is the last 7 days up to now.
    const now = Date.now();
    const weekly: WeeklySubmissions[] = Array.from({ length: CHART_WEEKS }, (_, i) => {
      const week = CHART_WEEKS - 1 - i;
      return {
        label: weekLabel.format(new Date(now - (week + 1) * 7 * DAY_MS + DAY_MS)),
        approved: 0,
        pending: 0,
        rejected: 0,
        other: 0,
      };
    });
    for (const row of weekRows) {
      const slot = weekly[CHART_WEEKS - 1 - row.week];
      if (!slot) continue;
      if (row.status === "APPROVED") slot.approved += row.count;
      else if (row.status === "PENDING") slot.pending += row.count;
      else if (row.status === "REJECTED") slot.rejected += row.count;
      else slot.other += row.count;
    }

    return {
      weekly,
      statuses,
      categories: categories.slice(0, TOP_CATEGORIES),
      otherCategories: Math.max(0, categories.length - TOP_CATEGORIES),
      contributors,
    };
  }

  /** Public: approved resources, categories, registered users and reviews. */
  publicStats() {
    return this.stats.publicStats();
  }

  navCounts(user: PublicUser) {
    return this.stats.navCounts(user.id, user.role === "ADMIN");
  }
}

export const statsService = new StatsService(statsDao);
