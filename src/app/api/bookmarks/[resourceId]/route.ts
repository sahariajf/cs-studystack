import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resourceIdParam } from "@/lib/validation/bookmark";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { bookmarkService } from "@/server/services/bookmark.service";

/** DELETE /api/bookmarks/[resourceId] — unsave a resource. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/bookmarks/[resourceId]">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).resourceId);
    return ok(await bookmarkService.remove(user.id, resourceId));
  } catch (error) {
    return handleRouteError(error);
  }
}
