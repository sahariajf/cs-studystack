import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { upsertReviewSchema } from "@/lib/validation/review";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reviewService } from "@/server/services/review.service";

/** PUT /api/resources/[id]/reviews/mine — create or update my review (logged in, not own submission). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/resources/[id]/reviews/mine">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const input = upsertReviewSchema.parse(await req.json());
    return ok(await reviewService.upsertMyReview(id, input, user));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/resources/[id]/reviews/mine — delete my review and update the resource rating. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/resources/[id]/reviews/mine">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    return ok(await reviewService.deleteMyReview(id, user));
  } catch (error) {
    return handleRouteError(error);
  }
}
