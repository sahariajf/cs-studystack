import { z } from "zod";
import { ReportReason, ReportStatus } from "@/generated/prisma/enums";

const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

/** POST /api/resources/[id]/reports */
export const createReportSchema = z.object({
  reason: z.enum(ReportReason, { error: "Choose a reason." }),
  customReason: z.preprocess(
    blankToUndefined,
    z.string().trim().max(255, "Use at most 255 characters for details.").optional(),
  ),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

/** GET /api/admin/reports?status=PENDING|RESOLVED|DISMISSED */
export const listAdminReportsQuery = z.object({
  status: z.enum(ReportStatus).catch("PENDING").default("PENDING"),
});

export type ListAdminReportsQuery = z.infer<typeof listAdminReportsQuery>;

/** PUT /api/admin/reports/[id] */
export const resolveReportSchema = z.object({
  status: z.enum(["RESOLVED", "DISMISSED"], { error: "Choose RESOLVED or DISMISSED." }),
  archiveResource: z.boolean().optional().default(false),
});

export type ResolveReportInput = z.infer<typeof resolveReportSchema>;
