import type { ReviewSort } from "@/lib/validation/review";

export interface ReviewItem {
  id: string;
  rating: number;
  content: string | null;
  helpfulCount: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: { id: string; name: string };
  votedByMe: boolean;
  isMine: boolean;
}

export interface ReviewsResult {
  sort: ReviewSort;
  items: ReviewItem[];
  myReview: ReviewItem | null;
}

export interface HelpfulVoteResult {
  reviewId: string;
  helpfulCount: number;
  voted: boolean;
}
