"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Lightbulb, Link2, Send, Type } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, useFormA11y } from "@/components/ui/form";
import { DIFFICULTIES, DIFFICULTY_LABEL, FORMATS, FORMAT_LABEL } from "@/components/resources/labels";
import { cn } from "@/lib/utils";
import { SuggestTopicDialog, type SuggestTopicHandle } from "./SuggestTopicDialog";

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
}

const SUMMARY_MAX = 1000;
const labelClass = "text-xs font-bold tracking-wide text-text-muted uppercase";
const controlClass =
  "block w-full rounded-xl border border-line bg-surface px-4 text-sm text-text-main transition-colors hover:border-primary-mist focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none";

/** Share-a-link form. Posts to /api/resources; the link waits as PENDING for an admin. */
export function SubmitForm({ categories }: { categories: CategoryOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const suggestRef = useRef<SuggestTopicHandle>(null);
  useFormA11y(formRef);

  const [categoryId, setCategoryId] = useState("");
  const [topics, setTopics] = useState<{ id: number; name: string }[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [summaryLength, setSummaryLength] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [urlError, setUrlError] = useState<string>();

  const category = categories.find((c) => String(c.id) === categoryId) ?? null;

  async function changeCategory(id: string) {
    setCategoryId(id);
    setTopics([]);
    const slug = categories.find((c) => String(c.id) === id)?.slug;
    if (!slug) return;
    setLoadingTopics(true);
    const res = await apiFetch<{ id: number; name: string }[]>(`/api/categories/${slug}/topics`);
    setLoadingTopics(false);
    if (res.success) setTopics(res.data);
    else toast.error(res.error);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError(undefined);
    setUrlError(undefined);
    setSaving(true);
    const res = await apiFetch("/api/resources", {
      method: "POST",
      body: {
        title: data.get("title"),
        url: data.get("url"),
        summary: data.get("summary"),
        difficulty: data.get("difficulty"),
        format: data.get("format"),
        categoryId: data.get("categoryId"),
        topicId: data.get("topicId"),
      },
    });
    setSaving(false);
    if (!res.success) {
      // Link problems (duplicate or invalid) show under the URL field; the rest at the top.
      if (res.error.toLowerCase().includes("link")) {
        setUrlError(res.error);
        form.querySelector<HTMLInputElement>("input[name=url]")?.focus();
      } else {
        setError(res.error);
      }
      return;
    }
    toast.success("Thanks! Your link is waiting for an admin to check it.");
    form.reset();
    setCategoryId("");
    setTopics([]);
    setSummaryLength(0);
    // Clear the "touched" state so fresh empty fields do not show errors.
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.setAttribute("aria-invalid", "false"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <form ref={formRef} onSubmit={onSubmit} className="space-y-5" noValidate={false}>
        <FormMessage>{error}</FormMessage>

        <Field
          label="Title"
          name="title"
          icon={Type}
          required
          minLength={5}
          maxLength={200}
          autoComplete="off"
          placeholder="e.g. Harvard CS50: Introduction to Computer Science"
          clientError="Use 5 to 200 characters."
        />

        <Field
          label="Link"
          name="url"
          type="url"
          icon={Link2}
          required
          maxLength={2000}
          autoComplete="off"
          spellCheck={false}
          placeholder="https://…"
          hint="The page people should open. It must start with http:// or https://."
          clientError="Enter a full link that starts with http:// or https://."
          serverError={urlError}
          onInput={() => urlError && setUrlError(undefined)}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="summary" className={labelClass}>
              Summary <span className="font-medium normal-case">(optional)</span>
            </label>
            <span
              id="summary-count"
              className={cn(
                "text-xs tabular-nums",
                summaryLength > SUMMARY_MAX * 0.9 ? "text-rejected" : "text-text-muted",
              )}
            >
              {summaryLength} / {SUMMARY_MAX}
            </span>
          </div>
          <textarea
            id="summary"
            name="summary"
            rows={4}
            maxLength={SUMMARY_MAX}
            onChange={(e) => setSummaryLength(e.target.value.length)}
            aria-describedby="summary-count"
            placeholder="One or two sentences: what is it, and who is it for?"
            className={cn(controlClass, "resize-y py-3")}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="categoryId" className={labelClass}>
              Category
            </label>
            <select
              id="categoryId"
              name="categoryId"
              required
              value={categoryId}
              onChange={(e) => changeCategory(e.target.value)}
              className={cn(controlClass, "h-12 pr-10 select-chevron")}
            >
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="topicId" className={labelClass}>
              Topic <span className="font-medium normal-case">(optional)</span>
            </label>
            <select
              id="topicId"
              name="topicId"
              disabled={!category || loadingTopics}
              aria-busy={loadingTopics || undefined}
              className={cn(controlClass, "h-12 pr-10 select-chevron disabled:opacity-60")}
            >
              <option value="">
                {!category
                  ? "Choose a category first"
                  : loadingTopics
                    ? "Loading topics…"
                    : "No specific topic"}
              </option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => suggestRef.current?.open()}
              disabled={!category}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover hover:underline disabled:pointer-events-none disabled:opacity-50"
            >
              <Lightbulb className="size-3.5" aria-hidden="true" />
              Suggest a new topic
            </button>
          </div>
        </div>

        <fieldset>
          <legend className={labelClass}>Difficulty</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {DIFFICULTIES.map((d, i) => (
              <label key={d} className="cursor-pointer">
                <input
                  type="radio"
                  name="difficulty"
                  value={d}
                  required={i === 0}
                  defaultChecked={d === "BEGINNER"}
                  className="peer visually-hidden"
                />
                <span className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-text-muted transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary-mist">
                  {DIFFICULTY_LABEL[d]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="format" className={labelClass}>
            Format
          </label>
          <select
            id="format"
            name="format"
            required
            defaultValue="ARTICLE"
            className={cn(controlClass, "h-12 pr-10 select-chevron sm:w-1/2")}
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {FORMAT_LABEL[f]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end border-t border-line pt-5">
          <Button type="submit" variant="primary" size="lg" loading={saving} className="rounded-full px-6">
            {!saving && <Send className="size-4" aria-hidden="true" />}
            Share for review
          </Button>
        </div>
      </form>

      <SuggestTopicDialog ref={suggestRef} category={category} />
    </>
  );
}
