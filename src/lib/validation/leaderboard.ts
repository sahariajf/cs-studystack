import { z } from "zod";

export const LEADERBOARD_PERIODS = ["week", "all"] as const;
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];

/** GET /api/leaderboard?period=week|all */
export const leaderboardQuery = z.object({
  period: z.enum(LEADERBOARD_PERIODS).catch("week").default("week"),
});
