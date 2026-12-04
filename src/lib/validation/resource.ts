import { z } from "zod";
import { Difficulty, ResourceFormat } from "@/generated/prisma/enums";
import { normalizeUrl } from "@/lib/url";

export const RESOURCE_SORTS = ["newest", "top-rated", "most-reviewed"] as const;
export type ResourceSort = (typeof RESOURCE_SORTS)[number];

/** Empty form fields ("") count as "not set". */
const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

/**
 * GET /api/resources and the /browse page. Lenient on purpose: a broken or old shared link
 * drops the bad filter instead of showing an error page.
 */
export const listResourcesQuery = z.object({
  q: z.preprocess(blankToUndefined, z.string().trim().max(100).optional()).catch(undefined),
  category: z.preprocess(blankToUndefined, z.string().trim().max(120).optional()).catch(undefined),
  topic: z.preprocess(blankToUndefined, z.coerce.number().int().positive().optional()).catch(undefined),
  difficulty: z.preprocess(blankToUndefined, z.enum(Difficulty).optional()).catch(undefined),
  format: z.preprocess(blankToUndefined, z.enum(ResourceFormat).optional()).catch(undefined),
  sort: z.enum(RESOURCE_SORTS).catch("newest").default("newest"),
  page: z.coerce.number().int().min(1).catch(1).default(1),
});

export type ListResourcesQuery = z.infer<typeof listResourcesQuery>;

/** GET /api/resources/suggest?q= (home page search box). Blank or too long gives no suggestions. */
export const suggestQuery = z.object({
  q: z.string().trim().max(100).catch(""),
});

/** A public web link (http or https only). */
export const urlRule = z
  .string({ error: "Enter the link." })
  .trim()
  .min(1, "Enter the link.")
  .max(2000, "This link is too long.")
  .refine((v) => normalizeUrl(v) !== null, "Enter a full link that starts with http:// or https://.");

/** POST /api/resources — share a new resource. */
export const createResourceSchema = z.object({
  title: z
    .string({ error: "Enter a title." })
    .trim()
    .min(5, "Use at least 5 characters for the title.")
    .max(200, "Use at most 200 characters for the title."),
  url: urlRule,
  summary: z.preprocess(
    blankToUndefined,
    z.string().trim().max(1000, "Use at most 1000 characters for the summary.").optional(),
  ),
  difficulty: z.enum(Difficulty, { error: "Choose a difficulty." }),
  format: z.enum(ResourceFormat, { error: "Choose a format." }),
  categoryId: z.coerce.number({ error: "Choose a category." }).int().positive("Choose a category."),
  topicId: z.preprocess(blankToUndefined, z.coerce.number().int().positive("Choose a valid topic.").optional()),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
