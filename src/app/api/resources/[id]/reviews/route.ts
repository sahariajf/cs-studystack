import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { listReviewsQuery } from "@/lib/validation/review";
import { getCurrentUser } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reviewService } from "@/server/services/review.service";

/** GET /api/resources/[id]/reviews?sort=helpful|newest — list reviews for one resource. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/resources/[id]/reviews">) {
  try {
    const { id } = await ctx.params;
    const { sort } = listReviewsQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    const viewer = await getCurrentUser();
    return ok(await reviewService.listForResource(id, sort, viewer));
  } catch (error) {
    return handleRouteError(error);
  }
}
