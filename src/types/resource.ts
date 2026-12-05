import type { Difficulty, ResourceFormat, ResourceStatus } from "@/generated/prisma/enums";

/**
 * The shape every list of resources uses (browse, home, dashboard, bookmarks, collections …).
 * Build it with the `resourceCardSelect` in resource.dao.ts so every list stays the same.
 * `createdAt` is a Date on the server and a string once it has gone through JSON.
 */
export interface ResourceCardData {
  id: string;
  title: string;
  url: string;
  summary: string | null;
  difficulty: Difficulty;
  format: ResourceFormat;
  ratingAverage: number;
  ratingCount: number;
  createdAt: Date | string;
  category: { id: number; name: string; slug: string };
  topic: { id: number; name: string } | null;
  submitter: { id: string; name: string } | null;
}

/** One page of results, as returned by GET /api/resources. */
export interface ResourcePage {
  items: ResourceCardData[];
  total: number;
  page: number;
  pageCount: number;
}

/** Search-as-you-type suggestions for the home page (GET /api/resources/suggest). */
export interface SearchSuggestions {
  resources: { id: string; title: string; url: string; format: ResourceFormat; category: { name: string } }[];
  categories: { name: string; slug: string; resourceCount: number }[];
}

/** A resource with its moderation fields (details page and the admin queue). */
export interface ResourceDetailRow extends ResourceCardData {
  status: ResourceStatus;
  reviewedAt: Date | string | null;
  reviewedById: string | null;
  rejectionReason: string | null;
  reportCount: number;
}

/** One row of the admin moderation queue (GET /api/admin/resources). */
export type ModerationResourceItem = ResourceDetailRow;

/** How many reviews gave this many stars. */
export interface RatingDistributionItem {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
}

/** GET /api/resources/[id]: the details page data. */
export interface ResourceDetail extends ResourceDetailRow {
  /** 5 stars first, down to 1 star. */
  ratingDistribution: RatingDistributionItem[];
}

/** One of my own submissions (GET /api/me/submissions). */
export interface MySubmission {
  id: string;
  title: string;
  status: ResourceStatus;
  rejectionReason: string | null;
  createdAt: Date | string;
  category: { id: number; name: string; slug: string };
}
