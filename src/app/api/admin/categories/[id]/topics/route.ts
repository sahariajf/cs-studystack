import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createTopicSchema, numericId } from "@/lib/validation/category";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** POST /api/admin/categories/[id]/topics  body: { name } — add an approved topic (admin only). */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/admin/categories/[id]/topics">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const id = numericId.parse((await ctx.params).id);
    const { name } = createTopicSchema.parse(await req.json());
    return ok(await categoryService.addTopic(id, name), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
