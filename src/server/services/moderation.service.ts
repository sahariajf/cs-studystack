import "server-only";
import { AppError } from "@/server/errors";
import type { PublicUser } from "@/server/dao/user.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import { gamificationService, type GamificationService } from "@/server/services/gamification.service";
import { notificationService, type NotificationService } from "@/server/services/notification.service";
import type { ListAdminResourcesQuery, ModerateResourceInput } from "@/lib/validation/moderation";
import { uuidParamSchema } from "@/lib/validation/review";

export const MODERATION_PAGE_SIZE = 20;

/** Admin resource moderation rules (approve, restore, reject, archive). */
export class ModerationService {
  constructor(
    private readonly resources: ResourceDao,
    private readonly gamification: GamificationService,
    private readonly notifications: NotificationService,
  ) {}

  async listResources(query: ListAdminResourcesQuery) {
    const [{ items, total }, counts] = await Promise.all([
      this.resources.listByStatus({
        status: query.status,
        page: query.page,
        pageSize: MODERATION_PAGE_SIZE,
      }),
      this.resources.moderationCounts(),
    ]);
    return {
      status: query.status,
      items,
      total,
      page: query.page,
      pageCount: Math.max(1, Math.ceil(total / MODERATION_PAGE_SIZE)),
      counts,
    };
  }

  async updateStatus(resourceId: string, input: ModerateResourceInput, admin: PublicUser) {
    if (!uuidParamSchema.safeParse(resourceId).success) {
      throw new AppError("Resource not found.", 404);
    }

    return this.resources.runInTransaction(async (tx) => {
      const target = await this.resources.findModerationTarget(resourceId, tx);
      if (!target) throw new AppError("Resource not found.", 404);

      // Safe to repeat: changing to the same status changes nothing and awards no extra points.
      if (target.status === input.status) {
        return {
          id: target.id,
          status: target.status,
          alreadySet: true,
        };
      }

      const wasFlagged = target.status === "FLAGGED";
      const updated = await this.resources.updateModerationStatus(tx, resourceId, {
        status: input.status,
        reviewedById: admin.id,
        reviewedAt: new Date(),
        rejectionReason: input.status === "REJECTED" ? (input.rejectionReason ?? null) : null,
        // Restoring means the admin checked the reports: start counting again from zero.
        ...(wasFlagged && input.status === "APPROVED" ? { reportCount: 0 } : {}),
      });

      if (input.status === "APPROVED" && target.submitterId) {
        const { awarded } = await this.gamification.awardPoints(tx, {
          userId: target.submitterId,
          action: "SUBMISSION_APPROVED",
          refId: target.id,
        });

        if (awarded) {
          const sub = await this.resources.incrementApprovedSubmissionsAndMaybePromote(
            tx,
            target.submitterId,
          );
          await this.gamification.checkSubmissionBadges(
            tx,
            target.submitterId,
            sub.approvedSubmissionsCount,
          );
          if (sub.promotedToTrusted) {
            await this.notifications.notify(
              {
                recipientId: target.submitterId,
                type: "ROLE_CHANGE",
                message:
                  "You have been promoted to Trusted Contributor for having 5 approved resources!",
                link: "/dashboard",
              },
              tx,
            );
          }
        }

        await this.notifications.notify(
          {
            recipientId: target.submitterId,
            type: "APPROVAL",
            message: wasFlagged
              ? `Your link “${target.title}” has been restored.`
              : `Your link “${target.title}” is now live.`,
            link: `/resources/${target.id}`,
          },
          tx,
        );
      } else if (input.status === "REJECTED" && target.submitterId) {
        await this.notifications.notify(
          {
            recipientId: target.submitterId,
            type: "REJECTION",
            message: `Your link “${target.title}” was not approved: ${input.rejectionReason}`,
            link: "/dashboard?tab=submissions",
          },
          tx,
        );
      }

      return {
        id: updated.id,
        status: updated.status,
        alreadySet: false,
      };
    });
  }
}

export const moderationService = new ModerationService(
  resourceDao,
  gamificationService,
  notificationService,
);
