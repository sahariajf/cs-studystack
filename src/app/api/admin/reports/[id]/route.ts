import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { resolveReportSchema } from "@/lib/validation/report";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reportService } from "@/server/services/report.service";

/** PUT /api/admin/reports/[id] — resolve (optionally archiving the resource) or dismiss (admin only). */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/admin/reports/[id]">) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const { id } = await ctx.params;
    const input = resolveReportSchema.parse(await req.json());
    return ok(await reportService.resolveOrDismiss(id, input, user));
  } catch (error) {
    return handleRouteError(error);
  }
}
