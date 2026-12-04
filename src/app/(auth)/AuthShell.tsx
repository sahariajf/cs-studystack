import Image from "next/image";
import { BadgeCheck, Layers, PlayCircle, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { LogoFull } from "@/components/brand/Logo";
import { FadeIn } from "@/components/ui/motion";

export interface Perk {
  icon: LucideIcon;
  label: string;
}

/**
 * Login / register layout: picture with branding on the left
 * (desktop; phones get a compact brand strip) and the form on the right.
 */
export function AuthShell({
  image,
  headline,
  perks,
  children,
}: {
  /** Picture for the left panel; null shows the drawn illustration. */
  image: { src: string; alt: string } | null;
  headline: React.ReactNode;
  perks: Perk[];
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-primary-soft px-4 py-8 sm:px-6">
      <div aria-hidden="true" className="tech-grid absolute inset-0" />

      <FadeIn className="relative flex w-full max-w-5xl flex-col gap-3 overflow-hidden rounded-[2rem] bg-surface p-3 shadow-[0_40px_80px_-40px] shadow-primary-deep/50 ring-1 ring-text-main/5 md:flex-row">
        <aside className="relative w-full overflow-hidden rounded-3xl md:w-1/2">
          {/* Phones: compact brand strip (a tall picture does not crop well here) */}
          <div className="flex items-center gap-3 bg-linear-to-br from-primary to-primary-deep px-5 py-4 md:hidden">
            <span className="grid size-11 place-items-center rounded-2xl bg-surface/15 text-surface ring-1 ring-surface/25">
              <Layers className="size-[22px]" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg leading-tight font-extrabold text-surface">CS StudyStack</span>
              <span className="block text-xs text-primary-soft">Free CS resources, checked by admins</span>
            </span>
          </div>

          {/* Desktop: the picture, with branding over its dark lower part */}
          <div className="relative hidden h-full min-h-[600px] bg-primary-deep md:block">
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 500px"
                className="object-cover object-top"
              />
            ) : (
              <ResourceStackIllustration />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-primary-deep via-primary-deep/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 lg:p-10">
              <p className="flex items-center gap-2 text-surface">
                <span className="grid size-8 place-items-center rounded-full bg-sage text-primary-deep">
                  <Layers className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xl font-extrabold tracking-tight">CS StudyStack</span>
              </p>
              <h2 className="mt-3 text-2xl leading-snug font-bold text-balance text-surface">{headline}</h2>
              <ul className="mt-5 space-y-2.5">
                {perks.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-primary-soft">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface/10 text-sage ring-1 ring-surface/15">
                      <Icon className="size-[15px]" aria-hidden="true" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <section className="flex w-full items-center justify-center px-3 py-8 sm:px-8 md:w-1/2 md:py-10">
          <div className="w-full max-w-sm">
            <Link href="/" aria-label="CS StudyStack home" className="mx-auto mb-6 hidden w-fit rounded-lg md:block">
              <LogoFull className="w-40" />
            </Link>
            {children}
          </div>
        </section>
      </FadeIn>
    </main>
  );
}

/** Shown until a real picture is added: tilted "resource cards" drawn with CSS. */
function ResourceStackIllustration() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute top-16 left-1/2 w-[17rem] -translate-x-1/2">
        <div className="absolute top-12 -left-6 h-28 w-60 -rotate-6 rounded-2xl bg-surface/10 ring-1 ring-surface/15" />
        <div className="absolute top-5 left-4 h-32 w-64 rotate-3 rounded-2xl bg-surface/15 ring-1 ring-surface/20" />
        <div className="relative top-0 left-10 w-64 rounded-2xl bg-surface p-4 text-text-main shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary-deep">
              <PlayCircle className="size-3" /> Video
            </span>
            <span className="rounded-full bg-approved-soft px-2 py-0.5 text-[11px] font-semibold text-primary-deep">
              Beginner
            </span>
          </div>
          <p className="mt-3 text-sm leading-snug font-semibold">Operating Systems: CPU Scheduling Explained</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-0.5 text-pending">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </span>
            <span className="text-[11px] text-text-muted">4.9 · 128 reviews</span>
          </div>
        </div>
        <div className="relative mt-4 ml-24 inline-flex items-center gap-1.5 rounded-lg bg-sage px-3 py-1.5 text-xs font-semibold text-primary-deep shadow-lg">
          <BadgeCheck className="size-3.5" /> Approved by admin
        </div>
      </div>
    </div>
  );
}
