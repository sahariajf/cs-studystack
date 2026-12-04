import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createResourceSchema, listResourcesQuery } from "@/lib/validation/resource";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { resourceService } from "@/server/services/resource.service";

/** GET /api/resources?q=&category=&topic=&difficulty=&format=&sort=&page= — approved resources (public). */
export async function GET(req: NextRequest) {
  try {
    const query = listResourcesQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    return ok(await resourceService.listApproved(query));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST /api/resources  body: { title, url, summary?, difficulty, format, categoryId, topicId? } — share a link (logged in). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const input = createResourceSchema.parse(await req.json());
    return ok(await resourceService.create(input, user), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
