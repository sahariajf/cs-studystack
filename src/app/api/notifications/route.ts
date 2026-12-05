import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { listNotificationsQuery } from "@/lib/validation/notification";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { notificationService } from "@/server/services/notification.service";

/** GET /api/notifications?page= — my notifications, 20 per page, newest first. */
export async function GET(req: NextRequest) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { page } = listNotificationsQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    return ok(await notificationService.listMine(user.id, page));
  } catch (error) {
    return handleRouteError(error);
  }
}
