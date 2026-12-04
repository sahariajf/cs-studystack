import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { suggestQuery } from "@/lib/validation/resource";
import { handleRouteError } from "@/server/handle-error";
import { resourceService } from "@/server/services/resource.service";

/** GET /api/resources/suggest?q= — matching approved resources and categories for the home search box (public). */
export async function GET(req: NextRequest) {
  try {
    const { q } = suggestQuery.parse({ q: req.nextUrl.searchParams.get("q") ?? "" });
    return ok(await resourceService.suggest(q));
  } catch (error) {
    return handleRouteError(error);
  }
}
