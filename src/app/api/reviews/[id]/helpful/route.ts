import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reviewService } from "@/server/services/review.service";

/** POST /api/reviews/[id]/helpful — mark a review as helpful (logged in, not your own). */
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/reviews/[id]/helpful">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    return ok(await reviewService.markHelpful(id, user));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/reviews/[id]/helpful — remove my helpful vote from a review. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/reviews/[id]/helpful">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    return ok(await reviewService.unmarkHelpful(id, user));
  } catch (error) {
    return handleRouteError(error);
  }
}
