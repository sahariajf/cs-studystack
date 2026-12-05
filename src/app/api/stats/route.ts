import { ok } from "@/lib/api-response";
import { handleRouteError } from "@/server/handle-error";
import { statsService } from "@/server/services/stats.service";

/** GET /api/stats (public) — { resources (approved), categories, students, reviews }. */
export async function GET() {
  try {
    return ok(await statsService.publicStats());
  } catch (error) {
    return handleRouteError(error);
  }
}
