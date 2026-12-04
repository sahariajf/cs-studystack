import { z } from "zod";

const title = z
  .string({ error: "Enter a title." })
  .trim()
  .min(2, "Use at least 2 characters for the title.")
  .max(120, "Use at most 120 characters for the title.");

const description = z.preprocess(
  (v) => (v === "" ? null : v),
  z.string().trim().max(1000, "Use at most 1000 characters for the description.").nullish(),
);

/** POST /api/collections */
export const createCollectionSchema = z.object({
  title,
  description,
  isPublic: z.boolean().default(false),
});
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;

/** PUT /api/collections/[id] — any of the fields; e.g. { isPublic: true } alone. */
export const updateCollectionSchema = z
  .object({ title: title.optional(), description, isPublic: z.boolean().optional() })
  .refine(
    (v) => v.title !== undefined || v.description !== undefined || v.isPublic !== undefined,
    "Nothing to change.",
  );
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;

export const resourceIdSchema = z.uuid("Choose a valid resource.");

/** POST /api/collections/[id]/items */
export const addItemSchema = z.object({ resourceId: resourceIdSchema });

/** PUT /api/collections/[id]/items/order — every id once, in the new order. */
export const reorderSchema = z.object({
  resourceIds: z
    .array(resourceIdSchema)
    .max(500)
    .refine((ids) => new Set(ids).size === ids.length, "Each resource can appear only once."),
});

/** GET /api/collections?scope=mine|popular */
export const listCollectionsQuery = z.object({
  scope: z.enum(["mine", "popular"]).catch("popular").default("popular"),
});

/** Collection ids are UUIDs; anything else simply does not exist. */
export const collectionIdSchema = z.uuid();
