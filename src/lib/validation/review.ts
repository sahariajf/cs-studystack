import { z } from "zod";

export const REVIEW_SORTS = ["helpful", "newest"] as const;
export type ReviewSort = (typeof REVIEW_SORTS)[number];

const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

export const uuidParamSchema = z.uuid();

/** GET /api/resources/[id]/reviews?sort=helpful|newest */
export const listReviewsQuery = z.object({
  sort: z.enum(REVIEW_SORTS).catch("helpful").default("helpful"),
});

/** PUT /api/resources/[id]/reviews/mine */
export const upsertReviewSchema = z.object({
  rating: z.coerce
    .number({ error: "Choose a star rating from 1 to 5." })
    .int("Choose a whole star rating from 1 to 5.")
    .min(1, "Choose 1 to 5 stars.")
    .max(5, "Choose 1 to 5 stars."),
  content: z.preprocess(
    blankToUndefined,
    z.string().trim().max(2000, "Use at most 2000 characters for your review.").optional(),
  ),
});

export type UpsertReviewInput = z.infer<typeof upsertReviewSchema>;
