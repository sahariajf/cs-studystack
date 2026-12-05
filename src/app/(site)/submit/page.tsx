import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { categoryService } from "@/server/services/category.service";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = { title: "Share a resource" };

export default async function SubmitPage() {
  // The proxy already sends logged-out visitors to login; this is the real check.
  await requireUser("/submit");
  const categories = await categoryService.listWithCounts();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-display font-normal tracking-wide">Share a resource</h1>
      <p className="mt-1 text-text-muted">
        Found something that helped you learn? Share it with other students.
      </p>
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-primary-soft/60 px-4 py-3 text-sm text-primary-deep">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          An admin checks every link before it goes live. You get a notification when it is approved. Please
          follow the{" "}
          <Link href="/guidelines" className="font-semibold underline hover:text-primary-hover">
            Community Guidelines
          </Link>
          .
        </span>
      </p>

      <section
        aria-label="Resource details"
        className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-xs"
      >
        <SubmitForm categories={categories.map(({ id, name, slug }) => ({ id, name, slug }))} />
      </section>
    </div>
  );
}
