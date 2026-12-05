import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { noteIdParam } from "@/lib/validation/note";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { noteService } from "@/server/services/note.service";

/** DELETE /api/notes/[id] — the owner deletes their note, or an admin removes a public one. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/notes/[id]">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const id = noteIdParam.parse((await ctx.params).id);
    return ok(await noteService.removeById(id, user));
  } catch (error) {
    return handleRouteError(error);
  }
}
