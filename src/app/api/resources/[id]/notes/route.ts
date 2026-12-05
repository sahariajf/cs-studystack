import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resourceIdParam } from "@/lib/validation/bookmark";
import { handleRouteError } from "@/server/handle-error";
import { noteService } from "@/server/services/note.service";

/** GET /api/resources/[id]/notes — notes people shared publicly on this resource (public). */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/resources/[id]/notes">) {
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).id);
    return ok(await noteService.listPublic(resourceId));
  } catch (error) {
    return handleRouteError(error);
  }
}
