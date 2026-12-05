import type { ProgressStatus } from "@/generated/prisma/enums";

export interface HeatmapDay {
  /** "YYYY-MM-DD" in Bangladesh time. */
  day: string;
  count: number;
}

export interface CategoryProgress {
  category: { id: number; name: string; slug: string };
  completed: number;
  /** How many resources in this category I track (any status). */
  total: number;
}

/** GET /api/progress/summary */
export interface ProgressSummary {
  counts: Record<ProgressStatus, number>;
  perCategory: CategoryProgress[];
  /** The last 16 weeks, oldest first, one entry per day up to today. */
  heatmap: HeatmapDay[];
  currentStreak: number;
  longestStreak: number;
}
