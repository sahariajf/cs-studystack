import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { updateCollectionSchema } from "@/lib/validation/collection";
import { authorizeApi, getCurrentUser } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/** GET /api/collections/[id] — the owner always; others only if public (otherwise 404). */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/collections/[id]">) {
  try {
    const { id } = await ctx.params;
    return ok(await collectionService.get(id, await getCurrentUser()));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PUT /api/collections/[id]  body: { title?, description?, isPublic? } — owner only. */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/collections/[id]">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const input = updateCollectionSchema.parse(await req.json());
    return ok(await collectionService.update(id, input, user));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/collections/[id] — owner only. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/collections/[id]">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    await collectionService.delete(id, user);
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
