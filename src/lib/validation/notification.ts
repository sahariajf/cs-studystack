import { z } from "zod";

/** GET /api/notifications?page= */
export const listNotificationsQuery = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

/** The [id] part of /api/notifications/[id]/read. */
export const notificationIdParam = z.uuid({ error: "Notification not found." });

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuery>;
