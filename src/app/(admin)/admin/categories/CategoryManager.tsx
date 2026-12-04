"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ChevronDown, FolderTree, Lightbulb, Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import type { AdminCategory, AdminTopic } from "@/server/dao/category.dao";
import { CategoryDialog, type CategoryDialogHandle } from "./CategoryDialog";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The whole categories screen: add button, one card per category with its topics inside <details>. */
export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const router = useRouter();
  const dialog = useRef<CategoryDialogHandle>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  /** Runs one API call, shows a toast, and refreshes the server data on success. */
  async function run(key: string, call: () => ReturnType<typeof apiFetch>, success: string) {
    setBusy(key);
    const res = await call();
    setBusy(null);
    if (!res.success) {
      toast.error(res.error);
      return false;
    }
    toast.success(success);
    startTransition(() => router.refresh());
    return true;
  }

  function deleteCategory(c: AdminCategory) {
    if (c.resourceCount > 0) return toast.error("Move or remove its resources first.");
    if (!window.confirm(`Delete “${c.name}” and its ${plural(c.topics.length, "topic")}?`)) return;
    void run(
      `cat-${c.id}`,
      () => apiFetch(`/api/admin/categories/${c.id}`, { method: "DELETE" }),
      `“${c.name}” has been deleted.`,
    );
  }

  return (
    <>
      <div className="mt-6 flex justify-end">
        <Button variant="dark" onClick={() => dialog.current?.open()}>
          <Plus className="size-4" aria-hidden="true" />
          Add category
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-deep">
            <FolderTree className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-semibold">No categories yet.</p>
          <button
            type="button"
            onClick={() => dialog.current?.open()}
            className="mt-2 text-sm font-semibold text-primary hover:underline"
          >
            Add the first category
          </button>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {categories.map((c) => {
            const pending = c.topics.filter((t) => !t.isApproved);
            const approved = c.topics.filter((t) => t.isApproved);
            return (
              <li key={c.id} className="rounded-2xl border border-line bg-surface shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3 p-5">
                  <div className="min-w-0 flex-1 basis-64">
                    <h2 className="font-semibold">{c.name}</h2>
                    <p className="mt-0.5 font-mono text-xs text-text-muted">{c.slug}</p>
                    {c.description && <p className="mt-2 text-sm text-text-muted">{c.description}</p>}
                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                      <span>{plural(c.resourceCount, "resource")}</span>
                      <span className="text-text-muted" aria-hidden="true">
                        ·
                      </span>
                      <span>{plural(approved.length, "topic")}</span>
                      {pending.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-pending-soft px-2 py-px text-xs font-semibold text-text-main">
                          <Lightbulb className="size-3.5" aria-hidden="true" />
                          {plural(pending.length, "suggestion")} waiting
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        dialog.current?.open({ id: c.id, name: c.name, description: c.description })
                      }
                    >
                      <Pencil className="size-4" aria-hidden="true" /> Edit
                      <span className="visually-hidden"> {c.name}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={busy === `cat-${c.id}`}
                      onClick={() => deleteCategory(c)}
                      className="text-rejected hover:bg-rejected-soft hover:text-rejected"
                    >
                      {busy !== `cat-${c.id}` && <Trash2 className="size-4" aria-hidden="true" />} Delete
                      <span className="visually-hidden"> {c.name}</span>
                    </Button>
                  </div>
                </div>

                <details open={pending.length > 0} className="group border-t border-line">
                  <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 text-sm font-semibold text-primary-deep hover:bg-surface-muted [&::-webkit-details-marker]:hidden">
                    <ChevronDown
                      className="size-4 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                    Topics in {c.name}
                  </summary>
                  <div className="space-y-4 px-5 pt-1 pb-5">
                    {pending.length > 0 && (
                      <TopicList
                        title="Suggested topics waiting for approval"
                        topics={pending}
                        busy={busy}
                        run={run}
                      />
                    )}
                    <TopicList title="Approved topics" topics={approved} busy={busy} run={run} />
                    <AddTopicForm category={c} run={run} />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      <CategoryDialog ref={dialog} />
    </>
  );
}

type Run = (key: string, call: () => ReturnType<typeof apiFetch>, success: string) => Promise<boolean>;

function TopicList({
  title,
  topics,
  busy,
  run,
}: {
  title: string;
  topics: AdminTopic[];
  busy: string | null;
  run: Run;
}) {
  const [renamingId, setRenamingId] = useState<number | null>(null);

  function remove(t: AdminTopic) {
    const note =
      t.resourceCount > 0 ? ` Its ${plural(t.resourceCount, "resource")} will stay, without a topic.` : "";
    if (!window.confirm(`Delete the topic “${t.name}”?${note}`)) return;
    void run(
      `topic-${t.id}`,
      () => apiFetch(`/api/admin/topics/${t.id}`, { method: "DELETE" }),
      `“${t.name}” has been deleted.`,
    );
  }

  async function rename(t: AdminTopic, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (name === t.name) return setRenamingId(null);
    const done = await run(
      `topic-${t.id}`,
      () => apiFetch(`/api/admin/topics/${t.id}`, { method: "PUT", body: { name } }),
      `Renamed to “${name}”.`,
    );
    if (done) setRenamingId(null);
  }

  return (
    <section>
      <h3 className="text-xs font-bold tracking-wide text-text-muted uppercase">{title}</h3>
      {topics.length === 0 ? (
        <p className="mt-2 text-sm text-text-muted">No topics yet. Add one below.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
          {topics.map((t) => (
            <li
              key={t.id}
              className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm ${t.isApproved ? "" : "bg-pending-soft"}`}
            >
              {renamingId === t.id ? (
                <form onSubmit={(e) => rename(t, e)} className="flex flex-1 flex-wrap items-center gap-2">
                  <label htmlFor={`rename-${t.id}`} className="visually-hidden">
                    New name for {t.name}
                  </label>
                  <input
                    id={`rename-${t.id}`}
                    name="name"
                    defaultValue={t.name}
                    required
                    minLength={2}
                    maxLength={100}
                    autoFocus
                    className="h-9 min-w-40 flex-1 rounded-lg border border-line bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                  />
                  <Button size="sm" type="submit" variant="dark" loading={busy === `topic-${t.id}`}>
                    Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setRenamingId(null)}>
                    Cancel
                  </Button>
                </form>
              ) : (
                <>
                  <div className="min-w-0">
                    <span className="font-medium">{t.name}</span>
                    <span className="ml-2 text-xs text-text-muted">
                      {plural(t.resourceCount, "resource")}
                      {!t.isApproved && <> · suggested by {t.suggestedBy?.name ?? "a deleted user"}</>}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {t.isApproved ? (
                      <Button size="sm" variant="ghost" onClick={() => setRenamingId(t.id)}>
                        <Pencil className="size-3.5" aria-hidden="true" /> Rename
                        <span className="visually-hidden"> {t.name}</span>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busy === `topic-${t.id}`}
                        onClick={() =>
                          run(
                            `topic-${t.id}`,
                            () =>
                              apiFetch(`/api/admin/topics/${t.id}`, {
                                method: "PUT",
                                body: { isApproved: true },
                              }),
                            `“${t.name}” is approved.`,
                          )
                        }
                      >
                        {busy !== `topic-${t.id}` && <Check className="size-3.5" aria-hidden="true" />}{" "}
                        Approve
                        <span className="visually-hidden"> {t.name}</span>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove(t)}
                      className="text-rejected hover:bg-rejected-soft hover:text-rejected"
                    >
                      <X className="size-3.5" aria-hidden="true" /> Delete
                      <span className="visually-hidden"> {t.name}</span>
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AddTopicForm({ category, run }: { category: AdminCategory; run: Run }) {
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    setSaving(true);
    const done = await run(
      `add-${category.id}`,
      () => apiFetch(`/api/admin/categories/${category.id}/topics`, { method: "POST", body: { name } }),
      `“${name}” has been added.`,
    );
    setSaving(false);
    if (done) form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <label htmlFor={`add-topic-${category.id}`} className="visually-hidden">
        New topic for {category.name}
      </label>
      <input
        id={`add-topic-${category.id}`}
        name="name"
        required
        minLength={2}
        maxLength={100}
        autoComplete="off"
        placeholder="New topic name"
        className="h-9 min-w-40 flex-1 rounded-lg border border-line bg-surface px-3 text-sm focus:border-primary focus:outline-none"
      />
      <Button size="sm" type="submit" variant="secondary" loading={saving}>
        {!saving && <Plus className="size-3.5" aria-hidden="true" />} Add topic
      </Button>
    </form>
  );
}
