import "server-only";
import { AppError } from "@/server/errors";
import type { ProgressStatus } from "@/generated/prisma/enums";
import { progressDao, type ProgressDao } from "@/server/dao/progress.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import { gamificationService } from "@/server/services/gamification.service";
import {
  addDays,
  computeStreaks,
  dateToDayKey,
  dayKeyToDate,
  dhakaDayKey,
  weekdayOf,
} from "@/lib/study-day";
import type { ResourceCardData } from "@/types/resource";
import type { CategoryProgress, HeatmapDay, ProgressSummary } from "@/types/progress";

/** How many weeks the dashboard heatmap shows. */
export const HEATMAP_WEEKS = 16;

/** Rules for the learning progress tracker, study activity, the heatmap and streaks. */
export class ProgressService {
  constructor(
    private readonly progress: ProgressDao,
    private readonly resources: ResourceDao,
  ) {}

  /**
   * Sets my status on a resource and counts one study action for today (Dhaka time),
   * both in one transaction. completedAt is set only while the status is COMPLETED.
   */
  async setStatus(userId: string, resourceId: string, status: ProgressStatus) {
    const resourceStatus = await this.resources.findStatus(resourceId);
    if (resourceStatus !== "APPROVED") throw new AppError("Resource not found.", 404);

    const saved = await this.progress.setStatusAndRecordActivity({
      userId,
      resourceId,
      status,
      completedAt: status === "COMPLETED" ? new Date() : null,
      day: dayKeyToDate(dhakaDayKey()),
    });

    // A 7-day streak earns a badge (Task 3). Uses the same Dhaka-day streak as the dashboard.
    await gamificationService.checkStreakBadge(userId);

    return { resourceId, ...saved };
  }

  /** My status for each of these resources (absent = not tracked = "Not started"). */
  statusMap(userId: string | null | undefined, resourceIds: string[]) {
    if (!userId || resourceIds.length === 0) return Promise.resolve(new Map<string, ProgressStatus>());
    return this.progress.statusMap(userId, resourceIds);
  }

  listInProgress(userId: string, take = 6): Promise<ResourceCardData[]> {
    return this.progress.listResourcesByStatus(userId, "IN_PROGRESS", take);
  }

  /** Current and longest streak in Dhaka days. */
  async streaks(userId: string) {
    const days = await this.progress.allActivityDays(userId);
    return computeStreaks(days.map(dateToDayKey));
  }

  async summary(userId: string): Promise<ProgressSummary> {
    const today = dhakaDayKey();
    // The grid starts on the Sunday of the week 15 weeks before this one: 16 full columns.
    const start = addDays(today, -weekdayOf(today) - (HEATMAP_WEEKS - 1) * 7);

    const [tracked, activity, allDays] = await Promise.all([
      this.progress.listTracked(userId),
      this.progress.activitySince(userId, dayKeyToDate(start)),
      this.progress.allActivityDays(userId),
    ]);

    const counts: Record<ProgressStatus, number> = { NOT_STARTED: 0, IN_PROGRESS: 0, COMPLETED: 0 };
    const byCategory = new Map<number, CategoryProgress>();
    for (const row of tracked) {
      counts[row.status]++;
      const entry = byCategory.get(row.category.id) ?? { category: row.category, completed: 0, total: 0 };
      entry.total++;
      if (row.status === "COMPLETED") entry.completed++;
      byCategory.set(row.category.id, entry);
    }
    const perCategory = Array.from(byCategory.values()).sort(
      (a, b) => b.total - a.total || a.category.name.localeCompare(b.category.name),
    );

    const perDay = new Map(activity.map((a) => [dateToDayKey(a.day), a.actionsCount]));
    const heatmap: HeatmapDay[] = [];
    for (let day = start; day <= today; day = addDays(day, 1)) {
      heatmap.push({ day, count: perDay.get(day) ?? 0 });
    }

    return {
      counts,
      perCategory,
      heatmap,
      ...computeStreaks(allDays.map(dateToDayKey), today),
    };
  }
}

export const progressService = new ProgressService(progressDao, resourceDao);
