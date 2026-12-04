import Link from "next/link";
import { BookOpenCheck, FolderHeart, Search, ShieldCheck, Users } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/motion";
import { WelcomeToast } from "./WelcomeToast";

/**
 * Home page shell (hero + highlights).
 * Neelima adds the category grid, stats and resource sections below the hero.
 */
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { welcome } = await searchParams;

  return (
    <>
      {welcome === "1" && <WelcomeToast />}

      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-primary-soft blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 pt-20 pb-16 text-center sm:px-6 sm:pt-28">
          <FadeIn>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-primary-deep shadow-xs">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Every resource checked by an admin
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
              The CS resources worth your time, <span className="text-primary">in one stack.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-text-muted">
              Tutorials, videos and courses shared by students, checked by admins and ranked by real
              reviews. Stop searching. Start learning.
            </p>
          </FadeIn>

          <FadeIn delay={0.1} className="mx-auto mt-10 max-w-2xl">
            <form
              action="/browse"
              method="get"
              role="search"
              aria-label="Search resources"
              className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-lg shadow-primary-deep/5 focus-within:border-primary"
            >
              <Search className="ml-2 size-5 shrink-0 text-primary" aria-hidden="true" />
              <label htmlFor="home-search" className="visually-hidden">
                Search resources
              </label>
              <input
                id="home-search"
                name="q"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search tutorials, videos, courses…"
                className="h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-text-main placeholder:text-text-muted/80 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover"
              >
                Search
              </button>
            </form>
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

      <section aria-label="Why CS StudyStack" className="mx-auto grid max-w-7xl gap-4 px-4 pb-24 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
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
    </>
  );
}
