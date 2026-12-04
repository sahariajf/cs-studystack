import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { numericId, updateTopicSchema } from "@/lib/validation/category";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** PUT /api/admin/topics/[id]  body: { name? , isApproved?: true } — rename or approve (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/topics/[id]">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const id = numericId.parse((await ctx.params).id);
    const input = updateTopicSchema.parse(await req.json());
    return ok(await categoryService.updateTopic(id, input));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/admin/topics/[id] — its resources keep existing without a topic (admin only). */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/admin/topics/[id]">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const id = numericId.parse((await ctx.params).id);
    await categoryService.deleteTopic(id);
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
