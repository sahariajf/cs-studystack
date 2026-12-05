import { z } from "zod";

const resourceIdRule = z.uuid({ error: "Choose a valid resource." });

/** POST /api/bookmarks */
export const createBookmarkSchema = z.object({ resourceId: resourceIdRule });

/** The [resourceId] part of /api/bookmarks/[resourceId] and /api/progress/[resourceId]. */
export const resourceIdParam = resourceIdRule;

export type CreateBookmarkInput = z.infer<typeof createBookmarkSchema>;
