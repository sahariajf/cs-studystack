import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { addItemSchema } from "@/lib/validation/collection";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/** POST /api/collections/[id]/items  body: { resourceId } — add an approved resource at the end (owner only). */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/collections/[id]/items">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const { resourceId } = addItemSchema.parse(await req.json());
    await collectionService.addItem(id, resourceId, user);
    return ok({ collectionId: id, resourceId }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
