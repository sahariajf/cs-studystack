import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createCollectionSchema, listCollectionsQuery } from "@/lib/validation/collection";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { collectionService } from "@/server/services/collection.service";

/**
 * GET /api/collections?scope=popular — public collections, most saved first (anyone).
 * GET /api/collections?scope=mine    — my collections with item counts (logged in).
 */
export async function GET(req: NextRequest) {
  try {
    const { scope } = listCollectionsQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    if (scope === "popular") return ok(await collectionService.listPopular());
    const { user, response } = await authorizeApi();
    if (!user) return response;
    return ok(await collectionService.listMine(user));
  } catch (error) {
    return handleRouteError(error);
  }
}

/** POST /api/collections  body: { title, description?, isPublic } — create a collection (logged in). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const input = createCollectionSchema.parse(await req.json());
    return ok(await collectionService.create(input, user), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
