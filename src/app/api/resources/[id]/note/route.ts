import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resourceIdParam } from "@/lib/validation/bookmark";
import { saveNoteSchema } from "@/lib/validation/note";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { noteService } from "@/server/services/note.service";

/** GET /api/resources/[id]/note — my note on this resource, or null (logged in). */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/resources/[id]/note">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).id);
    return ok(await noteService.getMine(user.id, resourceId));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PUT /api/resources/[id]/note  body: { content, isPublic } — create or update my note (logged in). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/resources/[id]/note">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).id);
    const input = saveNoteSchema.parse(await req.json());
    return ok(await noteService.save(user.id, resourceId, input));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** DELETE /api/resources/[id]/note — delete my note on this resource (logged in). */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/resources/[id]/note">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const resourceId = resourceIdParam.parse((await ctx.params).id);
    return ok(await noteService.removeMine(user.id, resourceId));
  } catch (error) {
    return handleRouteError(error);
  }
}
