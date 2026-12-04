import { BadgeCheck, Check, PlayCircle, Star } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { FadeIn } from "@/components/ui/motion";

/**
 * Split card used by the login and register pages:
 * brand panel on the left (hidden on small screens), form on the right.
 */
export function AuthShell({
  headline,
  points,
  children,
}: {
  headline: string;
  points: string[];
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-primary-soft px-4 py-10">
      {/* soft background shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-32 size-[32rem] rounded-full bg-sage/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -bottom-40 size-[36rem] rounded-full bg-primary-mist/50 blur-3xl" />

      <FadeIn className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-surface p-2 shadow-2xl shadow-primary-deep/10 md:grid-cols-[1.05fr_1fr]">
        <BrandPanel headline={headline} points={points} />
        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12">
          <div className="mb-8 md:hidden">
            <Logo />
          </div>
          {children}
        </section>
      </FadeIn>
    </main>
  );
}

function BrandPanel({ headline, points }: { headline: string; points: string[] }) {
  return (
    <aside className="relative hidden min-h-[36rem] flex-col justify-end overflow-hidden rounded-[1.6rem] bg-linear-to-br from-primary-strong to-primary-deep p-10 text-surface md:flex">
      {/* subtle grid texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:32px_32px]"
      />
      <ResourceStackIllustration />

      <div className="relative">
        <Logo inverted />
        <h2 className="mt-5 text-[1.65rem] leading-snug font-bold tracking-tight text-balance">{headline}</h2>
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm text-primary-soft">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-surface/15">
                <Check className="size-3.5 text-sage" strokeWidth={3} aria-hidden="true" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/** Three tilted "resource cards" drawn with CSS: a picture of what the site is about. */
function ResourceStackIllustration() {
  return (
    <div aria-hidden="true" className="absolute inset-x-10 top-10 h-60">
      <div className="absolute top-14 left-6 h-28 w-60 -rotate-6 rounded-2xl bg-surface/10 ring-1 ring-surface/15 backdrop-blur-sm" />
      <div className="absolute top-6 left-16 h-32 w-64 rotate-3 rounded-2xl bg-surface/15 ring-1 ring-surface/20 backdrop-blur-sm" />
      <div className="absolute top-0 left-28 w-64 rounded-2xl bg-surface p-4 text-text-main shadow-2xl">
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
      <div className="absolute top-36 left-40 inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-xs font-semibold text-primary-deep shadow-lg">
        <BadgeCheck className="size-3.5" /> Approved by admin
      </div>
    </div>
  );
}
