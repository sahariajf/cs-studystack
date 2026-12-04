import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createUserSchema, listUsersQuery } from "@/lib/validation/user";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { userService } from "@/server/services/user.service";

/** GET /api/admin/users?q=&role=&page= — list users (admin only). */
export async function GET(req: NextRequest) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const query = listUsersQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    return ok(await userService.listUsers(query));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST /api/admin/users  body: { name, email, role, password } — add a user (admin only). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const input = createUserSchema.parse(await req.json());
    return ok(await userService.createUser(input), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
