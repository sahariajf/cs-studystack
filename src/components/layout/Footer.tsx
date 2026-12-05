import Link from "next/link";
import { ChevronRight, GraduationCap, MapPin, Users } from "lucide-react";
import { LogoFull } from "@/components/brand/Logo";
import { FaFacebookF, FaLinkedinIn, FaYoutube } from "react-icons/fa6";

const EXPLORE = [
  { name: "Home", href: "/" },
  { name: "Browse resources", href: "/browse" },
  { name: "Collections", href: "/collections" },
  { name: "Leaderboard", href: "/leaderboard" },
  { name: "Share a resource", href: "/submit" },
];

const ACCOUNT = [
  { name: "Create an account", href: "/register" },
  { name: "Log in", href: "/login" },
  { name: "Dashboard", href: "/dashboard" },
  { name: "Account settings", href: "/settings" },
];

// Placeholder links: replace "#" with the real page addresses when they exist.
const SOCIAL = [
  { label: "CS StudyStack on Facebook", href: "#", icon: FaFacebookF },
  { label: "CS StudyStack on YouTube", href: "#", icon: FaYoutube },
  { label: "CS StudyStack on LinkedIn", href: "#", icon: FaLinkedinIn },
];

const headingClass =
  "relative mb-6 inline-block text-base font-bold text-text-main after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-8 after:rounded-full after:bg-primary";
const iconTile = "grid size-10 shrink-0 place-items-center rounded-xl bg-surface shadow-sm ring-1 ring-line";

function LinkList({ items }: { items: { name: string; href: string }[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {items.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="group inline-flex items-center text-text-muted transition-colors hover:text-primary-deep">
            <ChevronRight className="mr-1.5 size-3.5 text-primary-mist transition-colors group-hover:text-primary" aria-hidden="true" />
            <span className="transition-transform duration-300 group-hover:translate-x-1">{l.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Thin line across the top edge with three small "stacked layers" steps: the brand motif. */
function StackDivider() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-8 w-full" fill="none">
      <defs>
        <linearGradient id="footer-stack" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--primary)", stopOpacity: 0.15 }} />
          <stop offset="0.5" style={{ stopColor: "var(--primary-deep)" }} />
          <stop offset="1" style={{ stopColor: "var(--sage)", stopOpacity: 0.5 }} />
        </linearGradient>
      </defs>
      <path
        d="M0 6 H560 L572 14 L584 6 L596 14 L608 6 L620 14 L632 6 H1200"
        stroke="url(#footer-stack)"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Light footer: soft linear gradient, grid texture, three link columns. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-linear-to-br from-canvas via-primary-soft/60 to-sage/40 text-text-muted">
      <div aria-hidden="true" className="tech-grid absolute inset-0" />
      <StackDivider />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4">
            <Link href="/" aria-label="CS StudyStack home" className="inline-block rounded-lg">
              <LogoFull priority={false} className="w-44" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed">
              Free computer science resources shared by students, checked by admins and ranked by real
              reviews. Stop searching. Start learning.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Social media">
              {SOCIAL.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    title={label}
                    className="grid size-10 place-items-center rounded-xl bg-surface text-text-muted shadow-sm ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:bg-primary hover:text-surface hover:ring-primary"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Explore" className="lg:col-span-2 lg:col-start-6">
            <h2 className={headingClass}>Explore</h2>
            <LinkList items={EXPLORE} />
          </nav>

          <nav aria-label="Account" className="lg:col-span-2">
            <h2 className={headingClass}>Account</h2>
            <LinkList items={ACCOUNT} />
          </nav>

          <div className="col-span-2 lg:col-span-3">
            <h2 className={headingClass}>About the project</h2>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center gap-3.5">
                <span className={iconTile}>
                  <GraduationCap className="size-[18px] text-primary" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs">Course</span>
                  <span className="font-semibold text-text-main">CSE 3250 · Software project</span>
                </span>
              </li>
              <li className="flex items-center gap-3.5">
                <span className={iconTile}>
                  <Users className="size-[18px] text-primary" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs">Team</span>
                  <span className="font-semibold text-text-main">Group 05, Dept. of CSE</span>
                </span>
              </li>
              <li className="flex items-center gap-3.5">
                <span className={iconTile}>
                  <MapPin className="size-[18px] text-primary" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs">University</span>
                  <span className="font-semibold text-text-main">SUST, Sylhet</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-center justify-between gap-3 border-t border-primary-mist/50 py-6 text-xs sm:flex-row sm:text-sm lg:mt-14">
          <p>&copy; {year} CS StudyStack. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {[
                { href: "/terms", label: "Terms of Use" },
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/guidelines", label: "Community Guidelines" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-primary-deep hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            Sylhet, Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
