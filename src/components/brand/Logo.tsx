import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The StudyStack logo picture (laptop, "Study Stack"). The name is in the picture, so no text goes next to it. */
export function LogoFull({ className, priority = true }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo-full.png"
      alt="CS StudyStack"
      width={600}
      height={491}
      priority={priority}
      className={cn("h-auto w-48", className)}
    />
  );
}

/** The logo picture without its "Study Stack" lettering (laptop and doodles). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo-mark.png"
      alt=""
      width={400}
      height={263}
      priority
      className={cn("h-11 w-auto shrink-0", className)}
    />
  );
}

/** Navbar logo: the picture, then "Study Stack" in Norwester in the logo's own teal. */
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("flex shrink-0 items-center gap-2.5 rounded-lg", className)}
      aria-label="CS StudyStack home"
    >
      <LogoMark />
      <span className="font-display text-2xl leading-none font-normal tracking-wide whitespace-nowrap text-brand">
        Study Stack
      </span>
    </Link>
  );
}
