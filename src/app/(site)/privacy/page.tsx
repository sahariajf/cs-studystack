import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink, LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        CS StudyStack is a university course project run by {SITE.team}. This policy explains what personal data
        the site collects, why, and what you can do about it. Contact: <ContactLink />.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p>
          <strong>Account details:</strong> your name, email address and password. Your password is never stored as
          plain text: we store only a one-way scrambled version (an Argon2 hash) that cannot be turned back into the
          password.
        </p>
        <p>
          <strong>What you do on the site:</strong> resources you submit, reviews and star ratings, “helpful” votes,
          reports, bookmarks, collections, notes, the learning progress you mark (not started / in progress / done),
          the days you studied (for the activity heatmap and streak), notifications, points and badges.
        </p>
        <p>
          <strong>Technical data:</strong> like any website, our hosting providers receive basic request
          information (such as your IP address and browser type) to deliver pages and keep the service secure.
        </p>
        <p>
          We do <strong>not</strong> use analytics, advertising or tracking tools, and we do not collect payment
          information.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <ul>
        <li>To create your account and keep you logged in.</li>
        <li>To show your bookmarks, collections, notes, progress and notifications back to you.</li>
        <li>To let admins check submitted links and handle reports.</li>
        <li>To calculate ratings, points, badges and the leaderboard.</li>
        <li>To keep the site safe, for example by suspending accounts that break the rules.</li>
      </ul>
    ),
  },
  {
    id: "public",
    title: "What other people can see",
    body: (
      <>
        <p>
          Your <strong>name</strong> is shown next to resources you submitted, your reviews, your public
          collections, your public notes and on the leaderboard (with your points and badges).
        </p>
        <p>
          Your <strong>email address is never shown</strong> to other students. Bookmarks, progress, private
          collections and private notes are visible only to you. Admins can see account details (including email)
          to run the site.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>We use only the cookies needed for logging in. There are no advertising or tracking cookies.</p>
        <ul>
          <li>
            <strong>Session cookie</strong> (<code>authjs.session-token</code>): keeps you logged in. It is
            encrypted, cannot be read by scripts on the page, and expires after 7 days or when you log out.
          </li>
          <li>
            <strong>Security cookies</strong> (<code>authjs.csrf-token</code>, <code>authjs.callback-url</code>):
            protect the login form and remember which page to return to after logging in.
          </li>
        </ul>
        <p>Because these cookies are strictly necessary for the site to work, we do not ask for separate consent.</p>
      </>
    ),
  },
  {
    id: "where",
    title: "Where your data is stored",
    body: (
      <p>
        The website runs on <strong>Vercel</strong> and the database is hosted by <strong>Neon</strong> (PostgreSQL)
        in Singapore. These providers process data on our behalf to run the site, and their servers may be outside
        Bangladesh. We share personal data with no one else and never sell it.
      </p>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <p>
        We keep your data while your account exists. If you ask us to delete your account, we delete your account
        and the data linked to it (bookmarks, progress, notes, reviews, collections and so on). Links you submitted
        that were approved may be kept without your name, so other students can still use them.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <ul>
        <li>See and change your password in <Link href="/settings">Account settings</Link>.</li>
        <li>Make any collection or note private at any time, or delete it.</li>
        <li>
          Ask for a copy of your data, a correction, or deletion of your account by emailing <ContactLink /> from
          your account email. We aim to reply within 30 days.
        </li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Passwords are hashed, login sessions are encrypted, the site uses HTTPS, and every admin action is checked on
        the server. No system is perfectly secure, so please use a password you do not use elsewhere.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>The site is meant for university students. It is not for children under 13, and we do not knowingly collect their data.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If we change this policy, we will update the date at the top of this page.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      current="/privacy"
      intro={
        <p>
          In short: we collect only what the site needs to work, we do not track you or show ads, other students see
          your name but never your email, and you can ask us to delete your account at any time.
        </p>
      }
      sections={sections}
    />
  );
}
