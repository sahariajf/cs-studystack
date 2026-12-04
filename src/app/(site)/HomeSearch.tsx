"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, Folder, Search } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { FORMAT_LABEL } from "@/components/resources/labels";
import type { SearchSuggestions } from "@/types/resource";

type Option =
  | { kind: "resource"; key: string; resource: SearchSuggestions["resources"][number] }
  | { kind: "category"; key: string; category: SearchSuggestions["categories"][number] }
  | { kind: "all"; key: string };

const EMPTY: SearchSuggestions = { resources: [], categories: [] };

/**
 * The home page search box. Typing shows matching resources and categories under the box
 * (an ARIA combobox: arrow keys move, Enter picks, Escape closes). Nothing opens until you pick:
 * a resource opens its link in a new tab, a category or "See all results" goes to Browse.
 */
export function HomeSearch() {
  const router = useRouter();
  const baseId = useId();
  const listId = `${baseId}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  // The last answer from the server, with the text it was for.
  const [answer, setAnswer] = useState<{ q: string; data: SearchSuggestions }>({ q: "", data: EMPTY });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const text = query.trim();
  const ready = text.length >= 2;
  const results = ready ? answer.data : EMPTY; // keeps the old list on screen while the new one loads
  const loading = ready && answer.q !== text;

  // Ask the server 200 ms after the last key press; an older answer never replaces a newer one.
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const res = await apiFetch<SearchSuggestions>(`/api/resources/suggest?q=${encodeURIComponent(text)}`);
      if (stale) return;
      setAnswer({ q: text, data: res.success ? res.data : EMPTY });
      setActive(-1);
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [text, ready]);

  // Close when clicking anywhere else.
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const options: Option[] = ready
    ? [
        ...results.resources.map((r) => ({ kind: "resource" as const, key: `r-${r.id}`, resource: r })),
        ...results.categories.map((c) => ({ kind: "category" as const, key: `c-${c.slug}`, category: c })),
        { kind: "all" as const, key: "all" },
      ]
    : [];
  const showList = open && ready;
  const found = results.resources.length + results.categories.length;

  function browseAll() {
    router.push(`/browse?q=${encodeURIComponent(text)}`);
  }

  function pick(option: Option) {
    setOpen(false);
    if (option.kind === "resource") window.open(option.resource.url, "_blank", "noopener,noreferrer");
    else if (option.kind === "category")
      router.push(`/browse?category=${encodeURIComponent(option.category.slug)}`);
    else browseAll();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      // Cycle through the options and back to the text box (-1).
      const slots = options.length + 1;
      setActive((i) => ((i + 1 + step + slots) % slots) - 1);
    } else if (e.key === "Escape") {
      if (showList) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    } else if (e.key === "Enter" && showList && active >= 0 && options[active]) {
      e.preventDefault();
      pick(options[active]);
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <form
        action="/browse"
        method="get"
        role="search"
        aria-label="Search resources"
        onSubmit={(e) => {
          // A blank search goes nowhere; otherwise the form still works without JavaScript.
          if (!text) {
            e.preventDefault();
            inputRef.current?.focus();
          }
        }}
        className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-lg shadow-primary-deep/5 focus-within:border-primary"
      >
        <Search className="ml-2 size-5 shrink-0 text-primary" aria-hidden="true" />
        <label htmlFor={`${baseId}-input`} className="visually-hidden">
          Search resources
        </label>
        <input
          ref={inputRef}
          id={`${baseId}-input`}
          name="q"
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${baseId}-opt-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Search tutorials, videos, courses…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-text-main placeholder:text-text-muted/80 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover"
        >
          Search
        </button>
      </form>

      <p aria-live="polite" className="visually-hidden">
        {showList && !loading
          ? found
            ? `${found} suggestions. Use the arrow keys to pick one.`
            : "No matches yet."
          : ""}
      </p>

      <ul
        id={listId}
        role="listbox"
        aria-label="Suggestions"
        hidden={!showList}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-[min(26rem,60vh)] overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 text-left shadow-xl shadow-primary-deep/10"
      >
        {!loading && found === 0 && (
          <li role="presentation" className="px-3 py-2.5 text-sm text-text-muted">
            No titles match “{text}”.
          </li>
        )}
        {options.map((option, i) => (
          <li
            key={option.key}
            id={`${baseId}-opt-${i}`}
            role="option"
            aria-selected={i === active}
            onPointerDown={(e) => e.preventDefault()} // keep focus in the box
            onClick={() => pick(option)}
            onPointerMove={() => setActive(i)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm",
              i === active ? "bg-primary-soft" : "",
              option.kind === "all" && found > 0 && "mt-1 border-t border-line",
            )}
          >
            <OptionBody option={option} text={text} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function OptionBody({ option, text }: { option: Option; text: string }) {
  if (option.kind === "resource") {
    const r = option.resource;
    return (
      <>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-text-main">
            <Highlight value={r.title} text={text} />
          </span>
          <span className="block truncate text-xs text-text-muted">
            {FORMAT_LABEL[r.format]} · {r.category.name}
          </span>
        </span>
        <ExternalLink className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <span className="visually-hidden">(opens in a new tab)</span>
      </>
    );
  }
  if (option.kind === "category") {
    const c = option.category;
    return (
      <>
        <Folder className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-text-main">
          <Highlight value={c.name} text={text} />
          <span className="text-text-muted"> · category</span>
        </span>
        <span className="shrink-0 text-xs text-text-muted tabular-nums">
          {c.resourceCount} {c.resourceCount === 1 ? "resource" : "resources"}
        </span>
      </>
    );
  }
  return (
    <>
      <Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate font-semibold text-primary">See all results for “{text}”</span>
      <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
    </>
  );
}

/** Bolds the part of the title that matches what was typed. */
function Highlight({ value, text }: { value: string; text: string }) {
  const at = value.toLowerCase().indexOf(text.toLowerCase());
  if (at < 0 || !text) return <>{value}</>;
  return (
    <>
      {value.slice(0, at)}
      <mark className="rounded-sm bg-sage/60 px-0.5 text-text-main">{value.slice(at, at + text.length)}</mark>
      {value.slice(at + text.length)}
    </>
  );
}
