import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { roleSchema } from "@/lib/validation/user";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { userService } from "@/server/services/user.service";

/** PUT /api/admin/users/[id]/role  body: { role } — change a user's role (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/users/[id]/role">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const { role } = roleSchema.parse(await req.json());
    return ok(await userService.changeRole(user, id, role));
  } catch (error) {
    return handleRouteError(error);
  }
}
