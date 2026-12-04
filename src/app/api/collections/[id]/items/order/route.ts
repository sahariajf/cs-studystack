import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { reorderSchema } from "@/lib/validation/collection";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/** PUT /api/collections/[id]/items/order  body: { resourceIds: string[] } — the new order (owner only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/collections/[id]/items/order">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const { resourceIds } = reorderSchema.parse(await req.json());
    await collectionService.reorder(id, resourceIds, user);
    return ok({ collectionId: id, resourceIds });
  } catch (error) {
    return handleRouteError(error);
  }
}
