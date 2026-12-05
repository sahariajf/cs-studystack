import type { LeaderboardPeriod } from "@/lib/validation/leaderboard";

/** A badge as defined in the `badges` table (seeded, no migration needed for new ones). */
export interface BadgeSummary {
  code: string;
  name: string;
  description: string;
  /** lucide-react icon name, e.g. "Award" (see BadgeIcon). */
  icon: string;
}

/** A badge plus whether (and when) this user earned it. earnedAt null = locked. */
export interface UserBadgeStatus extends BadgeSummary {
  earnedAt: Date | string | null;
}

/** One row of GET /api/leaderboard. */
export interface LeaderboardEntry {
  rank: number;
  user: { id: string; name: string };
  points: number;
  badges: { code: string; name: string; icon: string }[];
}

/** GET /api/leaderboard?period=week|all */
export interface LeaderboardData {
  period: LeaderboardPeriod;
  items: LeaderboardEntry[];
  /** The logged-in viewer's own position when they are not in the top 20, else null. */
  viewer: LeaderboardEntry | null;
}

/** "Your badges & points" card on the dashboard and the leaderboard. */
export interface UserGamificationSummary {
  totalPoints: number;
  weeklyPoints: number;
  badges: UserBadgeStatus[];
}
