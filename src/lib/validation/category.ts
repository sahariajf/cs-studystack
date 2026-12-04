import { z } from "zod";

const topicName = z
  .string({ error: "Enter a topic name." })
  .trim()
  .min(2, "Use at least 2 characters for the topic.")
  .max(100, "Use at most 100 characters for the topic.");

const categoryId = z.coerce.number({ error: "Choose a category." }).int().positive("Choose a category.");

/** POST /api/topics — a student suggests a topic; an admin approves it later. */
export const suggestTopicSchema = z.object({ name: topicName, categoryId });
export type SuggestTopicInput = z.infer<typeof suggestTopicSchema>;

/** Admin: add or edit a category. The slug is made from the name on the server. */
export const categorySchema = z.object({
  name: z
    .string({ error: "Enter a name." })
    .trim()
    .min(2, "Use at least 2 characters for the name.")
    .max(100, "Use at most 100 characters for the name."),
  description: z.preprocess(
    (v) => (v === "" ? null : v),
    z.string().trim().max(500, "Use at most 500 characters for the description.").nullish(),
  ),
});
export type CategoryInput = z.infer<typeof categorySchema>;

/** Admin: add an (already approved) topic to a category. */
export const createTopicSchema = z.object({ name: topicName });

/** Admin: rename a topic and/or approve a suggestion. At least one of the two. */
export const updateTopicSchema = z
  .object({ name: topicName.optional(), isApproved: z.literal(true).optional() })
  .refine((v) => v.name !== undefined || v.isApproved !== undefined, "Nothing to change.");
export type UpdateTopicInput = z.infer<typeof updateTopicSchema>;

/** Route ids for categories and topics are numbers. */
export const numericId = z.coerce.number().int().positive();
