import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { createReportSchema } from "@/lib/validation/report";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reportService } from "@/server/services/report.service";

/** POST /api/resources/[id]/reports — report a problem on an approved resource (logged in). */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/resources/[id]/reports">) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const input = createReportSchema.parse(await req.json());
    return ok(await reportService.submitReport(id, input, user), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
