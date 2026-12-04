import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resourceIdSchema } from "@/lib/validation/collection";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/** DELETE /api/collections/[id]/items/[resourceId] — remove one resource (owner only). */
export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/collections/[id]/items/[resourceId]">,
) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id, resourceId } = await ctx.params;
    await collectionService.removeItem(id, resourceIdSchema.parse(resourceId), user);
    return ok({ collectionId: id, resourceId });
  } catch (error) {
    return handleRouteError(error);
  }
}
