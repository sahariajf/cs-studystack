import { getCurrentUser } from "@/server/auth/session";
import { statsService } from "@/server/services/stats.service";
import { Navbar, type NavUser } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

/**
 * Every normal page (login/register and the admin panel have their own layouts):
 * fixed top bar, mobile bottom app bar, light footer.
 */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  let navUser: NavUser | null = null;
  if (user) {
    const { unreadNotifications } = await statsService.navCounts(user);
    navUser = { name: user.name, email: user.email, role: user.role, unreadNotifications };
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar user={navUser} />
      {/* Top padding clears the fixed top bar; bottom padding clears the mobile bottom bar. */}
      <main id="main" className="flex-1 pt-16 pb-20 lg:pb-0">
        {children}
      </main>
      <Footer />
    </div>
  );
}
