import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { leaderboardQuery } from "@/lib/validation/leaderboard";
import { getCurrentUser } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { gamificationService } from "@/server/services/gamification.service";

/** GET /api/leaderboard?period=week|all — top 20 contributors by points (public). */
export async function GET(req: NextRequest) {
  try {
    const { period } = leaderboardQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    const viewer = await getCurrentUser();
    return ok(await gamificationService.getLeaderboard(period, viewer));
  } catch (error) {
    return handleRouteError(error);
  }
}
