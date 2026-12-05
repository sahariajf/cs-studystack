import Link from "next/link";
import { FileText } from "lucide-react";
import { SITE } from "@/lib/site";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

const OTHER_PAGES = [
  { href: "/terms", label: "Terms of Use" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/guidelines", label: "Community Guidelines" },
];

/** Shared layout for the legal pages: title, last-updated date, contents list, numbered sections. */
export function LegalPage({
  title,
  intro,
  sections,
  current,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  current: string;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
        <FileText className="size-4" aria-hidden="true" /> Legal
      </p>
      <h1 className="mt-2 text-3xl font-display font-normal tracking-wide sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-text-muted">Last updated: {SITE.legalUpdated}</p>
      <div className="mt-6 space-y-3 leading-relaxed text-text-main">{intro}</div>

      <nav aria-labelledby="contents-heading" className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-xs">
        <h2 id="contents-heading" className="text-sm font-semibold tracking-wide text-text-muted uppercase">
          Contents
        </h2>
        <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-primary hover:text-primary-hover hover:underline">
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-10">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`} className="scroll-mt-24">
            <h2 id={`${s.id}-heading`} className="text-xl font-bold tracking-tight">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-3 space-y-3 leading-relaxed text-text-main [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <aside className="mt-12 rounded-2xl border border-line bg-surface-muted p-5 text-sm">
        <p className="font-semibold">Other policies</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
          {OTHER_PAGES.filter((p) => p.href !== current).map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="font-semibold text-primary hover:underline">
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-text-muted">
          Questions? Email <a href={`mailto:${SITE.contactEmail}`} className="font-semibold text-primary hover:underline">{SITE.contactEmail}</a>.
        </p>
      </aside>
    </div>
  );
}

/** A short email link to the team, used inside policy text. */
export function ContactLink() {
  return <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>;
}
