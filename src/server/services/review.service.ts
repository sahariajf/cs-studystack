import "server-only";
import { AppError } from "@/server/errors";
import type { PublicUser } from "@/server/dao/user.dao";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import { reviewDao, type ReviewDao } from "@/server/dao/review.dao";
import { gamificationService, type GamificationService } from "@/server/services/gamification.service";
import { uuidParamSchema, type ReviewSort, type UpsertReviewInput } from "@/lib/validation/review";
import type { HelpfulVoteResult, ReviewItem, ReviewsResult } from "@/types/review";

/** Business rules for resource reviews, rating recalculation, and helpful votes. */
export class ReviewService {
  constructor(
    private readonly reviews: ReviewDao,
    private readonly resources: ResourceDao,
    private readonly gamification: GamificationService,
  ) {}

  async listForResource(
    resourceId: string,
    sort: ReviewSort,
    viewer: PublicUser | null,
  ): Promise<ReviewsResult> {
    if (!uuidParamSchema.safeParse(resourceId).success) {
      throw new AppError("Resource not found.", 404);
    }
    const resource = await this.resources.findModerationTarget(resourceId);
    if (!resource) throw new AppError("Resource not found.", 404);

    const canSee =
      resource.status === "APPROVED" ||
      viewer?.role === "ADMIN" ||
      (viewer !== null && resource.submitterId === viewer.id);
    if (!canSee) throw new AppError("Resource not found.", 404);

    const items = await this.reviews.listByResource(resourceId, sort, viewer?.id ?? null);
    const myReview = items.find((r) => r.isMine) ?? null;
    return { sort, items, myReview };
  }

  async upsertMyReview(
    resourceId: string,
    input: UpsertReviewInput,
    user: PublicUser,
  ): Promise<{ review: ReviewItem; ratingAverage: number; ratingCount: number }> {
    if (!uuidParamSchema.safeParse(resourceId).success) {
      throw new AppError("Resource not found.", 404);
    }

    return this.reviews.runInTransaction(async (tx) => {
      const resource = await this.resources.findModerationTarget(resourceId, tx);
      if (!resource) throw new AppError("Resource not found.", 404);

      const canSee =
        resource.status === "APPROVED" ||
        user.role === "ADMIN" ||
        resource.submitterId === user.id;
      if (!canSee) throw new AppError("Resource not found.", 404);

      if (resource.submitterId === user.id) {
        throw new AppError("You cannot review your own submission.", 403);
      }
      if (resource.status !== "APPROVED") {
        throw new AppError("Only approved resources can be reviewed.", 400);
      }

      const existing = await this.reviews.findByUserAndResource(user.id, resourceId, tx);
      const data = { rating: input.rating, content: input.content ?? null };
      const review = existing
        ? await this.reviews.updateReview(tx, existing.id, data)
        : await this.reviews.createReview(tx, { userId: user.id, resourceId, ...data });

      const stats = await this.reviews.recalculateResourceRating(tx, resourceId);

      if (!existing) {
        await this.gamification.awardPoints(tx, {
          userId: user.id,
          action: "REVIEW_WRITTEN",
          refId: review.id,
        });
      }

      return { review, ...stats };
    });
  }

  async deleteMyReview(
    resourceId: string,
    user: PublicUser,
  ): Promise<{ ratingAverage: number; ratingCount: number }> {
    if (!uuidParamSchema.safeParse(resourceId).success) {
      throw new AppError("Resource not found.", 404);
    }

    return this.reviews.runInTransaction(async (tx) => {
      const existing = await this.reviews.findByUserAndResource(user.id, resourceId, tx);
      if (!existing) throw new AppError("You have not reviewed this resource.", 404);

      await this.reviews.deleteReview(tx, existing.id);
      return this.reviews.recalculateResourceRating(tx, resourceId);
    });
  }

  async markHelpful(reviewId: string, user: PublicUser): Promise<HelpfulVoteResult> {
    if (!uuidParamSchema.safeParse(reviewId).success) {
      throw new AppError("Review not found.", 404);
    }

    return this.reviews.runInTransaction(async (tx) => {
      const review = await this.reviews.findReviewAuthor(reviewId, tx);
      if (!review) throw new AppError("Review not found.", 404);
      if (review.userId === user.id) {
        throw new AppError("You cannot vote on your own review.", 400);
      }

      const added = await this.reviews.addVoteOnce(tx, reviewId, user.id);
      const helpfulCount = added
        ? await this.reviews.syncHelpfulCount(tx, reviewId)
        : review.helpfulCount;

      if (added) {
        // refId = review.id so at most 1 point is ever awarded per review.
        await this.gamification.awardPoints(tx, {
          userId: review.userId,
          action: "REVIEW_MARKED_HELPFUL",
          refId: review.id,
        });
        await this.gamification.checkTopReviewerBadge(tx, review.userId);
      }

      return { reviewId, helpfulCount, voted: true };
    });
  }

  async unmarkHelpful(reviewId: string, user: PublicUser): Promise<HelpfulVoteResult> {
    if (!uuidParamSchema.safeParse(reviewId).success) {
      throw new AppError("Review not found.", 404);
    }

    return this.reviews.runInTransaction(async (tx) => {
      const review = await this.reviews.findReviewAuthor(reviewId, tx);
      if (!review) throw new AppError("Review not found.", 404);

      const removed = await this.reviews.removeVote(tx, reviewId, user.id);
      const helpfulCount = removed
        ? await this.reviews.syncHelpfulCount(tx, reviewId)
        : review.helpfulCount;

      return { reviewId, helpfulCount, voted: false };
    });
  }
}

export const reviewService = new ReviewService(reviewDao, resourceDao, gamificationService);
