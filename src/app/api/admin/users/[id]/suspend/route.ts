import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { suspendSchema } from "@/lib/validation/user";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { userService } from "@/server/services/user.service";

/** PUT /api/admin/users/[id]/suspend  body: { suspended } — suspend or re-activate (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/users/[id]/suspend">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const { suspended } = suspendSchema.parse(await req.json());
    return ok(await userService.setSuspended(user, id, suspended));
  } catch (error) {
    return handleRouteError(error);
  }
}
