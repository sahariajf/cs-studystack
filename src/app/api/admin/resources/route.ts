import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { listAdminResourcesQuery } from "@/lib/validation/moderation";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { moderationService } from "@/server/services/moderation.service";

/** GET /api/admin/resources?status=PENDING|FLAGGED|REJECTED|ARCHIVED&page= (admin only). */
export async function GET(req: NextRequest) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const query = listAdminResourcesQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    return ok(await moderationService.listResources(query));
  } catch (error) {
    return handleRouteError(error);
  }
}
