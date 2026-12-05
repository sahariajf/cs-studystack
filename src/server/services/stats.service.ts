import "server-only";
import { statsDao, type StatsDao } from "@/server/dao/stats.dao";
import type { PublicUser } from "@/server/dao/user.dao";

/** Read-only numbers for the admin overview, the navigation badges and the home page. */
export class StatsService {
  constructor(private readonly stats: StatsDao) {}

  adminOverview() {
    return this.stats.overview();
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
