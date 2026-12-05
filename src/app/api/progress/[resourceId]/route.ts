import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resourceIdParam } from "@/lib/validation/bookmark";
import { updateProgressSchema } from "@/lib/validation/progress";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { progressService } from "@/server/services/progress.service";

/** PUT /api/progress/[resourceId]  body: { status } — set my progress and count today's study. */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/progress/[resourceId]">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).resourceId);
    const { status } = updateProgressSchema.parse(await req.json());
    return ok(await progressService.setStatus(user.id, resourceId, status));
  } catch (error) {
    return handleRouteError(error);
  }
}
