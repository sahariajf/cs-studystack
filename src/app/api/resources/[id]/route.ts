import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { getCurrentUser } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { resourceService } from "@/server/services/resource.service";

/** GET /api/resources/[id] — resource details (approved for everyone; non-approved for submitter/admin). */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/resources/[id]">) {
  try {
    const { id } = await ctx.params;
    const viewer = await getCurrentUser();
    return ok(await resourceService.getDetail(id, viewer));
  } catch (error) {
    return handleRouteError(error);
  }
}
