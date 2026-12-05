import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { progressService } from "@/server/services/progress.service";

/** GET /api/progress/summary — my counts, per-category progress, 16-week heatmap and streaks. */
export async function GET() {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    return ok(await progressService.summary(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
