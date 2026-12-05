import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { noteService } from "@/server/services/note.service";

/** GET /api/notes — all my notes, most recently updated first (logged in). */
export async function GET() {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    return ok(await noteService.listMine(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
