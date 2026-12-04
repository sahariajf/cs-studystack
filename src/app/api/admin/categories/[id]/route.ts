import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { categorySchema, numericId } from "@/lib/validation/category";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** PUT /api/admin/categories/[id]  body: { name, description? } — edit a category (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const id = numericId.parse((await ctx.params).id);
    const input = categorySchema.parse(await req.json());
    return ok(await categoryService.updateCategory(id, input));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/admin/categories/[id] — only when no resource uses it (admin only). */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/admin/categories/[id]">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const id = numericId.parse((await ctx.params).id);
    await categoryService.deleteCategory(id);
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
