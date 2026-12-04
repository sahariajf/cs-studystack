import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** GET /api/categories/[slug]/topics — the approved topics of one category (public). */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/categories/[slug]/topics">) {
  try {
    const { slug } = await ctx.params;
    return ok(await categoryService.approvedTopicsBySlug(slug));
  } catch (error) {
    return handleRouteError(error);
  }
}
