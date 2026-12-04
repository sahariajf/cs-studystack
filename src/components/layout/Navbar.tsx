import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonClasses } from "@/components/ui/button";
import { getCurrentUser } from "@/server/auth/session";
import { NavLinks, MobileNav } from "./NavLinks";
import { UserMenu } from "./UserMenu";

export interface NavLink {
  href: string;
  label: string;
}

const PUBLIC_LINKS: NavLink[] = [
  { href: "/browse", label: "Browse" },
];

const MEMBER_LINKS: NavLink[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/submit", label: "Submit" },
];

export async function Navbar() {
  const user = await getCurrentUser();
  const links = user ? [...PUBLIC_LINKS, ...MEMBER_LINKS] : PUBLIC_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <div className="flex items-center gap-8">
          <Logo />
          <NavLinks links={links} />
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <UserMenu user={{ username: user.username, email: user.email, role: user.role }} />
          ) : (
            <>
              <Link href="/login" className={buttonClasses({ variant: "ghost", className: "hidden sm:inline-flex" })}>
                Log in
              </Link>
              <Link href="/register" className={buttonClasses({ variant: "primary" })}>
                Get started
              </Link>
            </>
          )}
          <MobileNav links={links} loggedIn={Boolean(user)} />
        </div>
      </nav>
    </header>
  );
}
