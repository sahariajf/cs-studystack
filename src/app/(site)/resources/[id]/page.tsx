import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Calendar, ExternalLink, UserRound } from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { resourceService } from "@/server/services/resource.service";
import { reviewService } from "@/server/services/review.service";
import { cardStateFor } from "@/server/card-state";
import { AppError } from "@/server/errors";
import { buttonClasses } from "@/components/ui/button";
import { FormatBadge } from "@/components/resources/FormatBadge";
import { DifficultyBadge } from "@/components/resources/DifficultyBadge";
import { StatusBadge } from "@/components/resources/StatusBadge";
import { AddToCollection } from "@/components/resources/AddToCollection";
import { BookmarkButton } from "@/components/resources/BookmarkButton";
import { ProgressControl } from "@/components/resources/ProgressControl";
import { ReportDialog } from "@/components/resources/ReportDialog";
import { ReviewsSection } from "@/components/resources/ReviewsSection";
import { NotesSection } from "@/components/notes/NotesSection";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

async function load(id: string) {
  const viewer = await getCurrentUser();
  try {
    const resource = await resourceService.getDetail(id, viewer);
    return { viewer, resource };
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: PageProps<"/resources/[id]">): Promise<Metadata> {
  const { resource } = await load((await params).id);
  return { title: resource.title };
}

export default async function ResourceDetailPage({ params }: PageProps<"/resources/[id]">) {
  const { viewer, resource } = await load((await params).id);
  const [{ items: reviews, myReview }, cardState] = await Promise.all([
    reviewService.listForResource(resource.id, "helpful", viewer),
    cardStateFor(viewer, [resource.id]),
  ]);

  const isSubmitter = viewer !== null && resource.submitter?.id === viewer.id;
  const isApproved = resource.status === "APPROVED";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/browse"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to Browse
      </Link>

      {!isApproved && (
        <div
          role="status"
          className="mt-4 flex items-start gap-3 rounded-2xl border border-pending/40 bg-pending-soft px-4 py-3.5 text-sm text-text-main"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-pending" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {resource.status === "PENDING" && "Waiting for review"}
              {resource.status === "FLAGGED" && "Flagged for admin review"}
              {resource.status === "REJECTED" && "This submission was rejected"}
              {resource.status === "ARCHIVED" && "This resource is archived"}
            </p>
            <p className="mt-0.5 text-text-muted">
              {resource.status === "PENDING" &&
                "Only you and admins can see this page until it is approved."}
              {resource.status === "FLAGGED" &&
                "This link is temporarily hidden from Browse while admins check reports."}
              {resource.status === "REJECTED" &&
                (resource.rejectionReason
                  ? `Reason: ${resource.rejectionReason}`
                  : "This link did not meet the portal guidelines.")}
              {resource.status === "ARCHIVED" && "This resource is no longer listed in Browse."}
            </p>
          </div>
        </div>
      )}

      <article className="mt-4 rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <FormatBadge format={resource.format} />
          <DifficultyBadge difficulty={resource.difficulty} />
          {!isApproved && <StatusBadge status={resource.status} />}
        </div>

        <h1 className="mt-4 text-3xl font-display font-normal tracking-wide text-balance sm:text-4xl">
          {resource.title}
        </h1>

        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-muted">
          <Link
            href={`/browse?category=${resource.category.slug}`}
            className="font-semibold text-brand hover:underline"
          >
            {resource.category.name}
          </Link>
          {resource.topic && (
            <>
              <span aria-hidden="true">·</span>
              <Link
                href={`/browse?category=${resource.category.slug}&topic=${resource.topic.id}`}
                className="font-medium text-primary hover:underline"
              >
                {resource.topic.name}
              </Link>
            </>
          )}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="size-4" aria-hidden="true" />
            Shared by{" "}
            <span className="font-semibold text-text-main">
              {resource.submitter?.name ?? "Community member"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-4" aria-hidden="true" />
            {dateFormat.format(new Date(resource.createdAt))}
          </span>
        </div>

        {resource.summary && (
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-text-main">{resource.summary}</p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({
              variant: "primary",
              size: "lg",
              className: "rounded-full px-7 shadow-md shadow-primary/20",
            })}
          >
            Go to resource
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>

          {isApproved && (
            <>
              <BookmarkButton
                resourceId={resource.id}
                resourceTitle={resource.title}
                saved={cardState.saved.has(resource.id)}
                loggedIn={cardState.loggedIn}
              />
              <AddToCollection
                resourceId={resource.id}
                resourceTitle={resource.title}
                collections={cardState.collections}
              />
            </>
          )}

          {isApproved && (
            <div className="ml-auto">
              <ReportDialog
                resourceId={resource.id}
                resourceTitle={resource.title}
                loggedIn={Boolean(viewer)}
              />
            </div>
          )}
        </div>

        {isApproved && cardState.loggedIn && (
          <div className="mt-5 max-w-sm">
            <p className="mb-1.5 text-xs font-bold tracking-wide text-text-muted uppercase">My progress</p>
            <ProgressControl
              resourceId={resource.id}
              resourceTitle={resource.title}
              status={cardState.progress.get(resource.id) ?? null}
            />
          </div>
        )}
      </article>

      {isApproved && <NotesSection resourceId={resource.id} resourceTitle={resource.title} viewer={viewer} />}

      <ReviewsSection
        resourceId={resource.id}
        isApproved={isApproved}
        isSubmitter={isSubmitter}
        loggedIn={Boolean(viewer)}
        ratingAverage={resource.ratingAverage}
        ratingCount={resource.ratingCount}
        ratingDistribution={resource.ratingDistribution}
        initialReviews={reviews}
        initialMyReview={myReview}
      />
    </div>
  );
}
