import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { categorySchema } from "@/lib/validation/category";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** POST /api/admin/categories  body: { name, description? } — add a category (admin only). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const input = categorySchema.parse(await req.json());
    return ok(await categoryService.createCategory(input), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
