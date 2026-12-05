import Link from "next/link";
import { ArrowRight, BookOpenCheck, FolderHeart, ShieldCheck, Users } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/motion";
import { categoryService } from "@/server/services/category.service";
import { resourceService } from "@/server/services/resource.service";
import { statsService } from "@/server/services/stats.service";
import { getCurrentUser } from "@/server/auth/session";
import { cardStateFor } from "@/server/card-state";
import { ResourceActions } from "@/components/resources/ResourceActions";
import type { ResourceCardData } from "@/types/resource";
import { CategoryIcon } from "@/components/resources/CategoryIcon";
import { ResourceGrid } from "@/components/resources/ResourceGrid";
import { WelcomeToast } from "./WelcomeToast";
import { HomeSearch } from "./HomeSearch";
import { StatsSection } from "./StatsSection";

/** Home page: hero, highlights, then categories and the newest and best rated resources. */
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { welcome } = await searchParams;
  const [categories, latest, topRated, stats] = await Promise.all([
    categoryService.listWithCounts(),
    resourceService.latest(6),
    resourceService.topRated(6),
    statsService.publicStats(),
  ]);
  // Saved / progress / collections, loaded once for both lists, not once per card.
  const cardState = await cardStateFor(
    await getCurrentUser(),
    [...latest, ...topRated].map((r) => r.id),
  );
  const cardActions = (r: ResourceCardData) => <ResourceActions resource={r} state={cardState} />;

  return (
    <>
      {welcome === "1" && <WelcomeToast />}

      <section className="relative overflow-hidden bg-linear-to-b from-primary-soft/70 to-canvas">
        <div aria-hidden="true" className="tech-grid absolute inset-0" />
        <div className="relative mx-auto max-w-4xl px-4 pt-20 pb-16 text-center sm:px-6 sm:pt-28">
          <FadeIn>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-primary-deep shadow-xs">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Every resource checked by an admin
            </span>
            <h1 className="mt-6 text-4xl font-display font-normal tracking-wide text-balance sm:text-6xl">
              The CS resources worth your time, <span className="text-brand">in one stack.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-text-muted">
              Tutorials, videos and courses shared by students, checked by admins and ranked by real
              reviews. Stop searching. Start learning.
            </p>
          </FadeIn>

          <FadeIn delay={0.1} className="relative z-20 mx-auto mt-10 max-w-2xl">
            <HomeSearch />
          </FadeIn>

          <FadeIn delay={0.2} className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/browse" className={buttonClasses({ variant: "secondary", size: "lg" })}>
              Browse all resources
            </Link>
            <Link href="/submit" className={buttonClasses({ variant: "ghost", size: "lg" })}>
              Share a resource
            </Link>
          </FadeIn>
        </div>
      </section>

      <StatsSection stats={stats} />

      <section aria-label="Why CS StudyStack" className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {[
          { icon: ShieldCheck, title: "Checked by admins", text: "Every link is reviewed before it goes live." },
          { icon: Users, title: "Rated by students", text: "Star ratings and reviews show what really helps." },
          { icon: FolderHeart, title: "Collections", text: "Group resources into study playlists and share them." },
          { icon: BookOpenCheck, title: "Track progress", text: "Bookmark resources and tick off what you finish." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary-deep">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-text-muted">{text}</p>
          </div>
        ))}
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pb-24 sm:px-6">
        <section aria-labelledby="categories-heading">
          <SectionHeader
            id="categories-heading"
            title="Explore by category"
            href="/browse"
            linkText="Browse all"
          />
          {categories.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-text-muted">
              No categories yet.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/browse?category=${c.slug}`}
                    className="flex h-full flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary-mist hover:shadow-md motion-reduce:hover:translate-y-0"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-deep">
                      <CategoryIcon slug={c.slug} className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm leading-snug font-semibold sm:text-base">{c.name}</span>
                      <span className="mt-0.5 block text-sm text-text-muted">
                        {c.resourceCount} resource{c.resourceCount === 1 ? "" : "s"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="latest-heading">
          <SectionHeader id="latest-heading" title="Recently added" href="/browse" linkText="See all" />
          <ResourceGrid resources={latest} renderActions={cardActions} emptyText="Nothing has been shared yet." />
        </section>

        <section aria-labelledby="top-heading">
          <SectionHeader
            id="top-heading"
            title="Top rated"
            href="/browse?sort=top-rated"
            linkText="See all"
          />
          <ResourceGrid
            resources={topRated}
            renderActions={cardActions}
            emptyText="No ratings yet. Open a resource and be the first to rate it."
            emptyAction={{ href: "/browse", label: "Browse resources" }}
          />
        </section>
      </div>
    </>
  );
}

function SectionHeader({
  id,
  title,
  href,
  linkText,
}: {
  id: string;
  title: string;
  href: string;
  linkText: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 id={id} className="font-display text-2xl font-normal tracking-wide text-brand sm:text-3xl">
        {title}
      </h2>
      <Link
        href={href}
        className="inline-flex items-center gap-1 text-sm font-semibold text-brand underline-offset-4 hover:underline"
      >
        {linkText}
        <span className="visually-hidden"> ({title.toLowerCase()})</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
