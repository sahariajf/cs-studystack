import { ok } from "@/lib/api-response";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** GET /api/categories — every category with its number of approved resources (public). */
export async function GET() {
  try {
    return ok(await categoryService.listWithCounts());
  } catch (error) {
    return handleRouteError(error);
  }
}
