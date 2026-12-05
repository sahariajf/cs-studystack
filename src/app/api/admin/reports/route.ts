import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { listAdminReportsQuery } from "@/lib/validation/report";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { reportService } from "@/server/services/report.service";

/** GET /api/admin/reports?status=PENDING|RESOLVED|DISMISSED (admin only). */
export async function GET(req: NextRequest) {
  const { user, response } = await authorizeApi({ admin: true });
  if (!user) return response;
  try {
    const { status } = listAdminReportsQuery.parse(Object.fromEntries(req.nextUrl.searchParams));
    return ok(await reportService.listGroupedForAdmin(status));
  } catch (error) {
    return handleRouteError(error);
  }
}
