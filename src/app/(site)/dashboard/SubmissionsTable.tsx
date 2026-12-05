import Link from "next/link";
import { Send } from "lucide-react";
import { StatusBadge } from "@/components/resources/StatusBadge";
import type { MySubmission } from "@/types/resource";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

/**
 * My submissions in every status. Same responsive pattern as the admin UsersTable:
 * a table on wide screens, one card per row on small screens (cells show their column name).
 */
export function SubmissionsTable({ submissions }: { submissions: MySubmission[] }) {
  if (submissions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
          <Send className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-semibold">You have not shared any links yet.</p>
        <Link href="/submit" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
          Share a resource
        </Link>
      </div>
    );
  }

  const cell =
    "px-4 py-3 align-middle max-md:flex max-md:items-start max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:before:shrink-0 max-md:before:text-xs max-md:before:font-semibold max-md:before:text-text-muted max-md:before:content-[attr(data-label)]";

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="submissions-caption"
      className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-xs max-md:border-0 max-md:bg-transparent max-md:shadow-none"
    >
      <table className="w-full text-left text-sm max-md:block">
        <caption id="submissions-caption" className="visually-hidden">
          My submitted links and their review status
        </caption>
        <thead className="sticky top-0 bg-surface-muted text-xs font-semibold tracking-wide text-text-muted uppercase max-md:hidden">
          <tr>
            <th scope="col" className="px-4 py-3">Title</th>
            <th scope="col" className="px-4 py-3">Category</th>
            <th scope="col" className="px-4 py-3">Submitted</th>
            <th scope="col" className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line max-md:block max-md:space-y-3 max-md:divide-y-0">
          {submissions.map((s) => (
            <tr
              key={s.id}
              className="hover:bg-surface-muted/60 max-md:block max-md:rounded-2xl max-md:border max-md:border-line max-md:bg-surface max-md:p-4"
            >
              <th scope="row" className="px-4 py-3 text-left font-semibold max-md:block max-md:px-0 max-md:pb-2">
                <Link href={`/resources/${s.id}`} className="text-brand underline-offset-4 hover:underline">
                  {s.title}
                </Link>
              </th>
              <td data-label="Category" className={cell}>
                {s.category.name}
              </td>
              <td data-label="Submitted" className={`${cell} whitespace-nowrap text-text-muted`}>
                {dateFormat.format(new Date(s.createdAt))}
              </td>
              <td data-label="Status" className={cell}>
                <StatusBadge status={s.status} rejectionReason={s.rejectionReason} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
