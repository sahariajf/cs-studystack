import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { notificationIdParam } from "@/lib/validation/notification";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { AppError } from "@/server/errors";
import { notificationService } from "@/server/services/notification.service";

/** PUT /api/notifications/[id]/read — mark one of my notifications read (404 if not mine). */
export async function PUT(_req: NextRequest, ctx: RouteContext<"/api/notifications/[id]/read">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const parsed = notificationIdParam.safeParse((await ctx.params).id);
    if (!parsed.success) throw new AppError("Notification not found.", 404);
    return ok(await notificationService.markRead(user.id, parsed.data));
  } catch (error) {
    return handleRouteError(error);
  }
}
