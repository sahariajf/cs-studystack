import { ok } from "@/lib/api-response";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { notificationService } from "@/server/services/notification.service";

/** PUT /api/notifications/read-all — mark all my notifications read. */
export async function PUT() {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    return ok(await notificationService.markAllRead(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
