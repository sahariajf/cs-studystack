import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink, LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About CS StudyStack",
    body: (
      <>
        <p>
          CS StudyStack (“we”, “us”) is a free website where computer science students find, share, rate and
          organise learning resources. It is a university course project built by {SITE.team}. It is not a
          commercial service and it is not run by the university.
        </p>
        <p>
          By creating an account or using the site, you agree to these Terms, our{" "}
          <Link href="/privacy">Privacy Policy</Link> and our <Link href="/guidelines">Community Guidelines</Link>.
          If you do not agree, please do not use the site.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>You must be at least 13 years old to create an account.</li>
        <li>Give your real name or a name you are happy to show publicly, and an email address you can use.</li>
        <li>
          Keep your password secret and use one you do not use anywhere else. You are responsible for what happens
          under your account.
        </li>
        <li>One person, one account. Do not share accounts or create accounts to get around a suspension.</li>
        <li>
          There is no automatic “forgot password” option. If you lose access, contact us at <ContactLink /> from the
          email address on your account.
        </li>
      </ul>
    ),
  },
  {
    id: "content",
    title: "What you share",
    body: (
      <>
        <p>
          You can submit links to resources, write reviews, report problems, build collections and write notes.
          You keep ownership of what you write. By posting it, you allow us to store it and show it on the site
          (for example your reviews, your public collections and your public notes, with your name).
        </p>
        <ul>
          <li>Only share links to material that is legally and freely available. Do not share pirated or paid content.</li>
          <li>Do not post anything illegal, hateful, harassing, sexual, misleading or spam.</li>
          <li>Reviews and ratings must be honest and based on the resource itself.</li>
          <li>
            Follow the <Link href="/guidelines">Community Guidelines</Link>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "moderation",
    title: "Moderation",
    body: (
      <ul>
        <li>Every submitted link is checked by an admin before it goes live. Admins may approve, reject or archive it.</li>
        <li>A resource reported by several students may be hidden until an admin checks it.</li>
        <li>
          We may remove content, change a role, or suspend an account that breaks these Terms or the Community
          Guidelines. A suspended account cannot log in. If you think a decision is wrong, contact us at{" "}
          <ContactLink />.
        </li>
      </ul>
    ),
  },
  {
    id: "external",
    title: "Links to other websites",
    body: (
      <p>
        Most resources are links to other websites (for example video sites, online courses and documentation).
        We do not control those sites and are not responsible for their content, availability, accuracy or privacy
        practices. Their own terms apply when you visit them.
      </p>
    ),
  },
  {
    id: "points",
    title: "Points, badges and the leaderboard",
    body: (
      <p>
        Points and badges reward helpful activity, such as approved submissions and helpful reviews. They have no
        money value and cannot be exchanged. We may adjust points that were earned by breaking the rules.
      </p>
    ),
  },
  {
    id: "disclaimer",
    title: "No guarantees",
    body: (
      <>
        <p>
          The site is provided “as is” for learning purposes, as part of a student project. We try to keep it
          working and useful, but we do not promise that it will always be available, error-free, or that any
          resource is complete, correct or up to date. Always check important information with your teachers and
          official course material.
        </p>
        <p>
          To the extent the law allows, we are not responsible for any loss that comes from using the site or the
          resources linked from it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes and ending your use",
    body: (
      <ul>
        <li>We may change these Terms. When we do, we will update the date at the top of this page.</li>
        <li>You can stop using the site at any time. To delete your account, email <ContactLink />.</li>
        <li>We may pause or close the site, for example when the course project ends.</li>
      </ul>
    ),
  },
  {
    id: "law",
    title: "Law and contact",
    body: (
      <p>
        These Terms are governed by the laws of Bangladesh. Questions about these Terms: <ContactLink />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      current="/terms"
      intro={
        <p>
          These Terms explain the rules for using CS StudyStack. They are written in plain English. Please read
          them before creating an account.
        </p>
      }
      sections={sections}
    />
  );
}
