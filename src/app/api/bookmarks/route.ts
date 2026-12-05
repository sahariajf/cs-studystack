import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createBookmarkSchema } from "@/lib/validation/bookmark";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { bookmarkService } from "@/server/services/bookmark.service";

/** GET /api/bookmarks — my saved resources (ResourceCardData[]), newest first. */
export async function GET() {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    return ok(await bookmarkService.list(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST /api/bookmarks  body: { resourceId } — save an approved resource (saving twice is harmless). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { resourceId } = createBookmarkSchema.parse(await req.json());
    return ok(await bookmarkService.add(user.id, resourceId), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
