import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { moderateResourceSchema } from "@/lib/validation/moderation";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { moderationService } from "@/server/services/moderation.service";

/** PUT /api/admin/resources/[id]/status — approve, restore, reject, or archive (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/resources/[id]/status">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const input = moderateResourceSchema.parse(await req.json());
    return ok(await moderationService.updateStatus(id, input, user));
  } catch (error) {
    return handleRouteError(error);
  }
}
