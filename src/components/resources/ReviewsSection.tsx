"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MessageSquare, Star, ThumbsUp, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button, buttonClasses } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { RatingDistributionItem } from "@/types/resource";
import type { ReviewSort } from "@/lib/validation/review";
import type { HelpfulVoteResult, ReviewItem, ReviewsResult } from "@/types/review";

const CONTENT_MAX = 2000;
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export interface ReviewsSectionProps {
  resourceId: string;
  isApproved: boolean;
  isSubmitter: boolean;
  loggedIn: boolean;
  ratingAverage: number;
  ratingCount: number;
  ratingDistribution: RatingDistributionItem[];
  initialReviews: ReviewItem[];
  initialMyReview: ReviewItem | null;
}

export function ReviewsSection({
  resourceId,
  isApproved,
  isSubmitter,
  loggedIn,
  ratingAverage,
  ratingCount,
  ratingDistribution,
  initialReviews,
  initialMyReview,
}: ReviewsSectionProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [sort, setSort] = useState<ReviewSort>("helpful");
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [loadingSort, setLoadingSort] = useState(false);

  const [myReview, setMyReview] = useState<ReviewItem | null>(initialMyReview);
  const [rating, setRating] = useState<number>(initialMyReview?.rating ?? 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [content, setContent] = useState<string>(initialMyReview?.content ?? "");
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [votingId, setVotingId] = useState<string | null>(null);

  async function loadReviews(nextSort: ReviewSort) {
    setSort(nextSort);
    setLoadingSort(true);
    const res = await apiFetch<ReviewsResult>(`/api/resources/${resourceId}/reviews?sort=${nextSort}`);
    setLoadingSort(false);
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    setReviews(res.data.items);
    setMyReview(res.data.myReview);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    if (rating < 1 || rating > 5) {
      setFormError("Choose a star rating from 1 to 5.");
      return;
    }
    setSaving(true);
    const res = await apiFetch<{ review: ReviewItem; ratingAverage: number; ratingCount: number }>(
      `/api/resources/${resourceId}/reviews/mine`,
      {
        method: "PUT",
        body: { rating, content: content.trim() || undefined },
      },
    );
    setSaving(false);
    if (!res.success) {
      setFormError(res.error);
      return;
    }
    toast.success(myReview ? "Your review has been updated." : "Thanks for your review!");
    setMyReview(res.data.review);
    await loadReviews(sort);
    startTransition(() => router.refresh());
  }

  async function onDelete() {
    if (!myReview) return;
    if (!window.confirm("Delete your review?")) return;
    setFormError(undefined);
    setDeleting(true);
    const res = await apiFetch(`/api/resources/${resourceId}/reviews/mine`, { method: "DELETE" });
    setDeleting(false);
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success("Your review has been deleted.");
    setMyReview(null);
    setRating(0);
    setContent("");
    await loadReviews(sort);
    startTransition(() => router.refresh());
  }

  async function toggleHelpful(review: ReviewItem) {
    if (!loggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/resources/${resourceId}`)}`);
      return;
    }
    setVotingId(review.id);
    const res = await apiFetch<HelpfulVoteResult>(`/api/reviews/${review.id}/helpful`, {
      method: review.votedByMe ? "DELETE" : "POST",
    });
    setVotingId(null);
    if (!res.success) {
      toast.error(res.error);
      return;
    }
    setReviews((prev) =>
      prev.map((item) =>
        item.id === review.id
          ? { ...item, helpfulCount: res.data.helpfulCount, votedByMe: res.data.voted }
          : item,
      ),
    );
    startTransition(() => router.refresh());
  }

  const displayStars = hoverRating || rating;

  return (
    <section aria-labelledby="reviews-heading" className="mt-10 space-y-8">
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        {/* Rating summary + 5->1 star distribution bars */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <h2 id="reviews-heading" className="font-display text-2xl font-normal tracking-wide text-brand">
            Ratings & reviews
          </h2>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold tracking-tight tabular-nums">
              {ratingCount > 0 ? ratingAverage.toFixed(1) : "—"}
            </span>
            <div className="text-sm text-text-muted">
              <StarRow rating={Math.round(ratingAverage)} />
              <p className="mt-1">
                {ratingCount} review{ratingCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <ul aria-label="Rating distribution" className="mt-5 space-y-2 text-xs">
            {ratingDistribution.map(({ stars, count }) => {
              const pct = ratingCount > 0 ? Math.round((count / ratingCount) * 100) : 0;
              return (
                <li key={stars} className="flex items-center gap-2.5">
                  <span className="w-12 shrink-0 font-semibold text-text-muted tabular-nums">
                    {stars} star{stars === 1 ? "" : "s"}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-pending transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-text-muted tabular-nums">{count}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Write / edit a review */}
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <h3 className="text-lg font-bold tracking-tight">
            {myReview ? "Your review" : "Write a review"}
          </h3>

          {!isApproved ? (
            <p className="mt-2 text-sm text-text-muted">
              Reviews open once this resource is approved and live.
            </p>
          ) : !loggedIn ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-muted p-4">
              <p className="text-sm text-text-muted">Log in to rate this resource and help other students.</p>
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/resources/${resourceId}`)}`}
                className={buttonClasses({ variant: "primary", size: "sm", className: "rounded-full" })}
              >
                Log in to review
              </Link>
            </div>
          ) : isSubmitter ? (
            <p className="mt-2 text-sm text-text-muted">
              You shared this resource, so you cannot review your own submission.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="mt-4 space-y-4">
              <FormMessage>{formError}</FormMessage>

              <fieldset>
                <legend className="text-xs font-bold tracking-wide text-text-muted uppercase">
                  Star rating
                </legend>
                <div
                  className="mt-2 inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const filled = value <= displayStars;
                    return (
                      <label
                        key={value}
                        onMouseEnter={() => setHoverRating(value)}
                        className="cursor-pointer rounded-lg p-1.5 transition-transform hover:scale-110 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary"
                      >
                        <input
                          type="radio"
                          name="rating"
                          value={value}
                          checked={rating === value}
                          onChange={() => {
                            setRating(value);
                            setFormError(undefined);
                          }}
                          className="visually-hidden"
                        />
                        <Star
                          className={cn(
                            "size-7 transition-colors",
                            filled ? "fill-pending text-pending" : "text-line hover:text-pending/70",
                          )}
                          aria-hidden="true"
                        />
                        <span className="visually-hidden">
                          {value} star{value === 1 ? "" : "s"}
                        </span>
                      </label>
                    );
                  })}
                  {rating > 0 && (
                    <span className="ml-2 text-sm font-semibold text-text-muted tabular-nums">
                      {rating} / 5
                    </span>
                  )}
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="review-content"
                    className="text-xs font-bold tracking-wide text-text-muted uppercase"
                  >
                    Comment <span className="font-medium normal-case">(optional)</span>
                  </label>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      content.length > CONTENT_MAX * 0.9 ? "text-rejected" : "text-text-muted",
                    )}
                  >
                    {content.length} / {CONTENT_MAX}
                  </span>
                </div>
                <textarea
                  id="review-content"
                  name="content"
                  rows={3}
                  maxLength={CONTENT_MAX}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What did you like? Who would benefit from this resource?"
                  className="block w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {myReview ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={deleting}
                    onClick={onDelete}
                    className="text-rejected hover:bg-rejected-soft hover:text-rejected"
                  >
                    {!deleting && <Trash2 className="size-4" aria-hidden="true" />}
                    Delete review
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" variant="primary" loading={saving} className="rounded-full px-5">
                  {myReview ? "Update review" : "Post review"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Reviews list */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold tracking-tight">
            Student reviews ({reviews.length})
          </h3>
          <div className="inline-flex rounded-xl border border-line bg-surface p-1 shadow-xs">
            {(
              [
                { value: "helpful", label: "Most helpful" },
                { value: "newest", label: "Newest" },
              ] as const
            ).map((opt) => {
              const active = sort === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  disabled={loadingSort}
                  onClick={() => loadReviews(opt.value)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-primary text-surface"
                      : "text-text-muted hover:bg-surface-muted hover:text-text-main",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
              <MessageSquare className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 font-semibold">No reviews yet.</p>
            <p className="mt-1 text-sm text-text-muted">
              Be the first student to share what you thought of this resource.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-line bg-surface p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{r.user.name}</span>
                      {r.isMine && (
                        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-deep">
                          You
                        </span>
                      )}
                      <span className="text-xs text-text-muted">
                        {dateFormat.format(new Date(r.createdAt))}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <StarRow rating={r.rating} />
                    </div>
                  </div>

                  {!r.isMine && (
                    <Button
                      size="sm"
                      variant={r.votedByMe ? "dark" : "secondary"}
                      aria-pressed={r.votedByMe}
                      loading={votingId === r.id}
                      onClick={() => toggleHelpful(r)}
                      className="rounded-full"
                    >
                      {votingId !== r.id && <ThumbsUp className="size-3.5" aria-hidden="true" />}
                      Helpful
                      <span className="tabular-nums">({r.helpfulCount})</span>
                    </Button>
                  )}
                  {r.isMine && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-muted tabular-nums">
                      <ThumbsUp className="size-3.5" aria-hidden="true" />
                      {r.helpfulCount} helpful
                    </span>
                  )}
                </div>

                {r.content && (
                  <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-text-main">
                    {r.content}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn("size-4", i <= rating ? "fill-pending text-pending" : "text-line")}
          aria-hidden="true"
        />
      ))}
      <span className="visually-hidden">{rating} out of 5 stars</span>
    </span>
  );
}
