"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { DIFFICULTIES, DIFFICULTY_LABEL, FORMATS, FORMAT_LABEL } from "@/components/resources/labels";

export interface FilterValues {
  q?: string;
  category?: string;
  topic?: number;
  difficulty?: string;
  format?: string;
  sort: string;
}

interface Props {
  /** Makes ids unique: the same fields appear in the sidebar and in the phone dialog. */
  idPrefix: string;
  categories: { slug: string; name: string; resourceCount: number }[];
  /** Topics of the category in the URL (loaded on the server). */
  initialTopics: { id: number; name: string }[];
  values: FilterValues;
}

const labelClass = "text-xs font-bold tracking-wide text-text-muted uppercase";
const selectClass =
  "mt-1.5 block h-11 w-full rounded-xl border border-line bg-surface px-3 pr-10 select-chevron text-sm text-text-main focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none";

/**
 * The browse filters. Plain named fields inside a GET form, so the URL holds every filter.
 * The only script: picking a category loads its topics into the Topic select.
 */
export function FilterFields({ idPrefix, categories, initialTopics, values }: Props) {
  const [category, setCategory] = useState(values.category ?? "");
  const [topics, setTopics] = useState(initialTopics);
  const [topic, setTopic] = useState(values.topic ? String(values.topic) : "");

  async function changeCategory(slug: string) {
    setCategory(slug);
    setTopic("");
    setTopics([]);
    if (!slug) return;
    const res = await apiFetch<{ id: number; name: string }[]>(
      `/api/categories/${encodeURIComponent(slug)}/topics`,
    );
    if (res.success) setTopics(res.data);
  }

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor={id("q")} className={labelClass}>
          Search
        </label>
        <div className="relative mt-1.5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            id={id("q")}
            name="q"
            type="search"
            defaultValue={values.q}
            maxLength={100}
            placeholder="Title or summary"
            autoComplete="off"
            className="block h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor={id("category")} className={labelClass}>
          Category
        </label>
        <select
          id={id("category")}
          name="category"
          value={category}
          onChange={(e) => changeCategory(e.target.value)}
          className={selectClass}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c.resourceCount})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={id("topic")} className={labelClass}>
          Topic
        </label>
        <select
          id={id("topic")}
          name="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={!category || topics.length === 0}
          aria-describedby={!category ? id("topic-hint") : undefined}
          className={`${selectClass} disabled:opacity-60`}
        >
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {!category && (
          <p id={id("topic-hint")} className="mt-1 text-xs text-text-muted">
            Choose a category first.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={id("difficulty")} className={labelClass}>
          Difficulty
        </label>
        <select
          id={id("difficulty")}
          name="difficulty"
          defaultValue={values.difficulty ?? ""}
          className={selectClass}
        >
          <option value="">Any difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_LABEL[d]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={id("format")} className={labelClass}>
          Format
        </label>
        <select id={id("format")} name="format" defaultValue={values.format ?? ""} className={selectClass}>
          <option value="">Any format</option>
          {FORMATS.map((f) => (
            <option key={f} value={f}>
              {FORMAT_LABEL[f]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={id("sort")} className={labelClass}>
          Sort by
        </label>
        <select id={id("sort")} name="sort" defaultValue={values.sort} className={selectClass}>
          <option value="newest">Newest first</option>
          <option value="top-rated">Top rated</option>
          <option value="most-reviewed">Most reviewed</option>
        </select>
      </div>
    </div>
  );
}
