import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink, LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Community Guidelines" };

const sections: LegalSection[] = [
  {
    id: "share",
    title: "Sharing a resource",
    body: (
      <>
        <p>Good submissions help other students learn. Before you share a link, check that it is:</p>
        <ul>
          <li><strong>About computer science</strong> and useful for learning (tutorials, videos, courses, books, documentation, tools).</li>
          <li><strong>Free and legal</strong> to access. No pirated books, leaked paid courses or download sites.</li>
          <li><strong>Working</strong> and not already on the site. Search first; duplicates are rejected.</li>
          <li><strong>Described honestly:</strong> a clear title, the right category, topic, difficulty and format, and a short summary in your own words.</li>
        </ul>
        <p>Do not share your own channel or product only to advertise it; share it if it truly helps students learn.</p>
      </>
    ),
  },
  {
    id: "review",
    title: "Writing reviews",
    body: (
      <ul>
        <li>Rate the resource itself after using it, not the person who shared it.</li>
        <li>Say what was helpful or not, and who it suits (for example “good for beginners”).</li>
        <li>Be respectful. No insults, personal attacks or off-topic posts.</li>
        <li>Do not rate your own submissions or ask friends to post fake reviews or “helpful” votes.</li>
      </ul>
    ),
  },
  {
    id: "notes",
    title: "Public notes and collections",
    body: (
      <ul>
        <li>Public notes and collections should help others study. Keep personal notes private.</li>
        <li>Write in your own words. Do not copy large parts of books or paid courses.</li>
        <li>Do not include personal information about yourself or others (phone numbers, addresses and so on).</li>
      </ul>
    ),
  },
  {
    id: "report",
    title: "Reporting problems",
    body: (
      <>
        <p>
          Use <strong>Report a problem</strong> on a resource page if a link is broken, outdated, spam, or breaks
          these guidelines. Reports are private; the person who shared the link does not see who reported it.
        </p>
        <p>Please report honestly. False or repeated reports to hide resources you dislike break these guidelines.</p>
      </>
    ),
  },
  {
    id: "points",
    title: "Points and badges",
    body: (
      <p>
        Points come from approved submissions, reviews other students find helpful, and confirmed reports. Trying to
        game them (duplicate accounts, fake votes, low-effort submissions) can lead to points being removed and the
        account being suspended.
      </p>
    ),
  },
  {
    id: "enforce",
    title: "What happens if rules are broken",
    body: (
      <>
        <p>Depending on how serious it is, admins may:</p>
        <ul>
          <li>reject or archive a submission (with a reason shown on your dashboard),</li>
          <li>remove a review, note or collection,</li>
          <li>remove points or change your role,</li>
          <li>suspend your account.</li>
        </ul>
        <p>
          If you think a decision was a mistake, email <ContactLink />. See also our{" "}
          <Link href="/terms">Terms of Use</Link>.
        </p>
      </>
    ),
  },
];

export default function GuidelinesPage() {
  return (
    <LegalPage
      title="Community Guidelines"
      current="/guidelines"
      intro={
        <p>
          CS StudyStack works because students share good resources and give honest feedback. These guidelines
          explain what belongs here and how we keep it useful for everyone.
        </p>
      }
      sections={sections}
    />
  );
}
