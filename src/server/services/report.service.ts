import "server-only";
import { AppError } from "@/server/errors";
import type { PublicUser } from "@/server/dao/user.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import { reportDao, type ReportDao } from "@/server/dao/report.dao";
import { gamificationService, type GamificationService } from "@/server/services/gamification.service";
import { notificationService, type NotificationService } from "@/server/services/notification.service";
import type { ReportStatus } from "@/generated/prisma/enums";
import type { CreateReportInput, ResolveReportInput } from "@/lib/validation/report";
import { uuidParamSchema } from "@/lib/validation/review";

/** Business rules for user reports and admin report resolution. */
export class ReportService {
  constructor(
    private readonly reports: ReportDao,
    private readonly resources: ResourceDao,
    private readonly gamification: GamificationService,
    private readonly notifications: NotificationService,
  ) {}

  async submitReport(resourceId: string, input: CreateReportInput, user: PublicUser) {
    if (!uuidParamSchema.safeParse(resourceId).success) {
      throw new AppError("Resource not found.", 404);
    }

    return this.reports.runInTransaction(async (tx) => {
      const resource = await this.resources.findModerationTarget(resourceId, tx);
      if (!resource) throw new AppError("Resource not found.", 404);

      const canSee =
        resource.status === "APPROVED" ||
        user.role === "ADMIN" ||
        resource.submitterId === user.id;
      if (!canSee) throw new AppError("Resource not found.", 404);

      if (resource.status !== "APPROVED") {
        throw new AppError("Only approved resources can be reported.", 400);
      }

      if (await this.reports.hasUserReportedReason(tx, user.id, resourceId, input.reason)) {
        throw new AppError("You already reported this.", 409);
      }

      const report = await this.reports.createReport(tx, {
        userId: user.id,
        resourceId,
        reason: input.reason,
        customReason: input.customReason ?? null,
      });

      const updated = await this.reports.incrementResourceReportCountAndMaybeFlag(tx, resourceId);

      return {
        id: report.id,
        status: report.status,
        reportCount: updated.reportCount,
        resourceStatus: updated.status,
      };
    });
  }

  listGroupedForAdmin(status: ReportStatus) {
    return this.reports.listByStatusGrouped(status);
  }

  async resolveOrDismiss(reportId: string, input: ResolveReportInput, admin: PublicUser) {
    if (!uuidParamSchema.safeParse(reportId).success) {
      throw new AppError("Report not found.", 404);
    }

    return this.reports.runInTransaction(async (tx) => {
      const report = await this.reports.findForResolution(tx, reportId);
      if (!report) throw new AppError("Report not found.", 404);

      // Safe to repeat: an already-handled report gives no duplicate points or notifications.
      if (report.status !== "PENDING") {
        return { id: report.id, status: report.status, resourceStatus: report.resource.status };
      }

      const now = new Date();
      await this.reports.updateStatus(tx, report.id, input.status, now);

      let resourceStatus = report.resource.status;
      if (input.status === "RESOLVED") {
        await this.gamification.awardPoints(tx, {
          userId: report.userId,
          action: "REPORT_CONFIRMED",
          refId: report.id,
        });
        await this.gamification.checkBugHunterBadge(tx, report.userId);
        await this.notifications.notify(
          {
            recipientId: report.userId,
            type: "REPORT_UPDATE",
            message: `Thanks, we fixed it! Your report on “${report.resource.title}” was resolved.`,
            link: `/resources/${report.resourceId}`,
          },
          tx,
        );

        if (input.archiveResource) {
          await this.reports.archiveResource(tx, report.resourceId, admin.id, now);
          resourceStatus = "ARCHIVED";
        }
      } else {
        await this.notifications.notify(
          {
            recipientId: report.userId,
            type: "REPORT_UPDATE",
            message: `Your report on “${report.resource.title}” was reviewed and dismissed.`,
            link: `/resources/${report.resourceId}`,
          },
          tx,
        );
      }

      return { id: report.id, status: input.status, resourceStatus };
    });
  }
}

export const reportService = new ReportService(
  reportDao,
  resourceDao,
  gamificationService,
  notificationService,
);
