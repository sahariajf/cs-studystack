import { z } from "zod";

export const MODERATION_STATUSES = ["PENDING", "FLAGGED", "REJECTED", "ARCHIVED"] as const;
export type ModerationQueueStatus = (typeof MODERATION_STATUSES)[number];

const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

/** GET /api/admin/resources?status=PENDING|FLAGGED|REJECTED|ARCHIVED&page= */
export const listAdminResourcesQuery = z.object({
  status: z.enum(MODERATION_STATUSES).catch("PENDING").default("PENDING"),
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

export type ListAdminResourcesQuery = z.infer<typeof listAdminResourcesQuery>;

/** PUT /api/admin/resources/[id]/status */
export const moderateResourceSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED", "ARCHIVED"], {
      error: "Choose APPROVED, REJECTED, or ARCHIVED.",
    }),
    rejectionReason: z.preprocess(
      blankToUndefined,
      z.string().trim().max(255, "Use at most 255 characters for the rejection reason.").optional(),
    ),
  })
  .superRefine((val, ctx) => {
    if (val.status === "REJECTED") {
      if (!val.rejectionReason || val.rejectionReason.length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["rejectionReason"],
          message: "Give a rejection reason of 5 to 255 characters.",
        });
      }
    }
  });

export type ModerateResourceInput = z.infer<typeof moderateResourceSchema>;
