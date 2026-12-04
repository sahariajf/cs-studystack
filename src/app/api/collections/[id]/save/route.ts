import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/** POST /api/collections/[id]/save — save someone else's public collection (logged in). */
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/collections/[id]/save">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    await collectionService.save(id, user);
    return ok({ collectionId: id, saved: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/collections/[id]/save — un-save it (logged in). */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/collections/[id]/save">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    await collectionService.unsave(id, user);
    return ok({ collectionId: id, saved: false });
  } catch (error) {
    return handleRouteError(error);
  }
}
