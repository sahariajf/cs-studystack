import { z } from "zod";

export const PROGRESS_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] as const;

/** PUT /api/progress/[resourceId] */
export const updateProgressSchema = z.object({
  status: z.enum(PROGRESS_STATUSES, { error: "Choose Not started, In progress or Done." }),
});

export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;
