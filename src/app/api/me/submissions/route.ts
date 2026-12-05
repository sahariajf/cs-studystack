import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { resourceService } from "@/server/services/resource.service";

/** GET /api/me/submissions — every resource I submitted, in every status. */
export async function GET() {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    return ok(await resourceService.listMine(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
