"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Code2,
  Eraser,
  Globe2,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Lock,
  Palette,
  Quote,
  Redo2,
  Save,
  Strikethrough,
  Trash2,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { noteExtensions } from "@/lib/notes/extensions";
import {
  EMPTY_NOTE,
  NOTE_FONTS,
  NOTE_HIGHLIGHTS,
  NOTE_MAX_CHARS,
  NOTE_TEXT_COLORS,
} from "@/lib/notes/format";
import type { MyNote } from "@/types/note";

const timeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/**
 * My private note on a resource: a small rich-text editor (Tiptap) with Save, Delete and a
 * "Share publicly" switch. Ctrl/Cmd + S saves. Leaving with unsaved changes asks first.
 */
export function NoteEditor({
  resourceId,
  resourceTitle,
  initialNote,
}: {
  resourceId: string;
  resourceTitle: string;
  initialNote: MyNote | null;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const switchId = useId();
  const [saved, setSaved] = useState<MyNote | null>(initialNote);
  const [isPublic, setIsPublic] = useState(initialNote?.isPublic ?? false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  // The save function changes every render; the editor's key handler reads the latest one.
  const saveRef = useRef<() => void>(() => {});

  const editor = useEditor({
    extensions: [
      ...noteExtensions,
      Placeholder.configure({ placeholder: "Write your notes: key ideas, timestamps, questions…" }),
      CharacterCount.configure({ limit: NOTE_MAX_CHARS }),
    ],
    content: initialNote?.content ?? EMPTY_NOTE,
    immediatelyRender: false, // rendered on the server first; avoids a hydration mismatch
    onUpdate: () => setDirty(true),
    editorProps: {
      attributes: {
        class: "note-content min-h-56 px-4 py-3 focus:outline-none",
        "aria-label": `Your note on ${resourceTitle}`,
        "aria-multiline": "true",
        role: "textbox",
      },
      handleKeyDown: (_view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
          event.preventDefault();
          saveRef.current();
          return true;
        }
        return false;
      },
    },
  });

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    if (!editor || busy) return;
    if (editor.isEmpty) return toast.error("Write something before saving.");
    setBusy("save");
    const res = await apiFetch<MyNote>(`/api/resources/${resourceId}/note`, {
      method: "PUT",
      body: { content: editor.getJSON(), isPublic },
    });
    setBusy(null);
    if (!res.success) return toast.error(res.error);
    setSaved(res.data);
    setDirty(false);
    toast.success(res.data.isPublic ? "Note saved and shared publicly." : "Note saved. Only you can see it.");
    startTransition(() => router.refresh());
  }
  // Keep the Ctrl/Cmd + S handler pointing at the latest save (it closes over this render's state).
  useEffect(() => {
    saveRef.current = save;
  });

  async function remove() {
    if (!editor || busy || !saved) return;
    if (!window.confirm("Delete your note on this resource? This cannot be undone.")) return;
    setBusy("delete");
    const res = await apiFetch(`/api/resources/${resourceId}/note`, { method: "DELETE" });
    setBusy(null);
    if (!res.success) return toast.error(res.error);
    editor.commands.setContent(EMPTY_NOTE, { emitUpdate: false });
    setSaved(null);
    setIsPublic(false);
    setDirty(false);
    toast.success("Note deleted.");
    startTransition(() => router.refresh());
  }

  const status = dirty
    ? "Unsaved changes"
    : saved
      ? `Saved ${timeFormat.format(new Date(saved.updatedAt))}`
      : "Not saved yet";

  return (
    <div>
      <div
        className={cn(
          "overflow-hidden rounded-2xl border bg-surface transition-colors focus-within:border-brand",
          dirty ? "border-primary-mist" : "border-line",
        )}
      >
        {editor ? (
          <Toolbar editor={editor} />
        ) : (
          <div className="h-12 border-b border-line bg-surface-muted/60" aria-hidden="true" />
        )}
        <EditorContent editor={editor} />
        <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-muted/60 px-4 py-2 text-xs text-text-muted">
          <span aria-live="polite" className={cn(dirty && "font-semibold text-pending")}>
            {status}
          </span>
          {editor && <CharCount editor={editor} />}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            id={switchId}
            type="button"
            role="switch"
            aria-checked={isPublic}
            onClick={() => {
              setIsPublic((v) => !v);
              setDirty(true);
            }}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
              isPublic ? "bg-brand" : "bg-line",
            )}
          >
            <span className="visually-hidden">Share this note publicly</span>
            <span
              aria-hidden="true"
              className={cn(
                "inline-block size-5 rounded-full bg-surface shadow-sm transition-transform",
                isPublic ? "translate-x-5.5" : "translate-x-0.5",
              )}
            />
          </button>
          <label htmlFor={switchId} className="cursor-pointer text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-text-main">
              {isPublic ? (
                <Globe2 className="size-4 text-brand" aria-hidden="true" />
              ) : (
                <Lock className="size-4 text-text-muted" aria-hidden="true" />
              )}
              {isPublic ? "Public" : "Private"}
            </span>
            <span className="block text-xs text-text-muted">
              {isPublic
                ? "Anyone can read it under Public notes, with your name."
                : "Only you can see this note."}
            </span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <Button
              variant="ghost"
              size="sm"
              onClick={remove}
              loading={busy === "delete"}
              className="text-rejected hover:bg-rejected-soft hover:text-rejected"
            >
              {busy !== "delete" && <Trash2 className="size-4" aria-hidden="true" />}
              Delete
            </Button>
          )}
          <Button onClick={save} loading={busy === "save"} aria-keyshortcuts="Control+S Meta+S">
            {busy !== "save" && <Save className="size-4" aria-hidden="true" />}
            Save note
          </Button>
        </div>
      </div>
    </div>
  );
}

/** "123 / 20,000" under the editor. Mounted only once the editor exists, so it subscribes to it. */
function CharCount({ editor }: { editor: Editor }) {
  const chars = useEditorState({
    editor,
    selector: ({ editor: e }) => e.storage.characterCount.characters(),
  });
  return (
    <span className="tabular-nums">
      {chars.toLocaleString("en")} / {NOTE_MAX_CHARS.toLocaleString("en")}
    </span>
  );
}

// ---------------------------------------------------------------- Toolbar

function Toolbar({ editor }: { editor: Editor }) {
  // Re-render the toolbar only when the active formatting changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) return null;
      const style = e.getAttributes("textStyle");
      return {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        h2: e.isActive("heading", { level: 2 }),
        h3: e.isActive("heading", { level: 3 }),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        quote: e.isActive("blockquote"),
        codeBlock: e.isActive("codeBlock"),
        link: e.isActive("link"),
        color: (style.color as string | undefined) ?? null,
        highlight: (style.backgroundColor as string | undefined) ?? null,
        font: (style.fontFamily as string | undefined) ?? null,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      };
    },
  });

  const fontId = useId();
  if (!state) return null;
  const chain = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface-muted/60 px-2 py-1.5"
    >
      <ToolButton icon={Undo2} label="Undo" onClick={() => chain().undo().run()} disabled={!state.canUndo} />
      <ToolButton icon={Redo2} label="Redo" onClick={() => chain().redo().run()} disabled={!state.canRedo} />
      <Divider />

      <label className="visually-hidden" htmlFor={fontId}>
        Font
      </label>
      <select
        id={fontId}
        value={state.font ?? ""}
        onChange={(e) =>
          e.target.value ? chain().setFontFamily(e.target.value).run() : chain().unsetFontFamily().run()
        }
        className="h-8 select-chevron rounded-lg border border-line bg-surface pr-8 pl-2 text-sm text-text-main focus:border-brand focus:outline-none"
        style={{ backgroundPosition: "right 0.5rem center" }}
      >
        {NOTE_FONTS.map((f) => (
          <option key={f.name} value={f.value ?? ""}>
            {f.name}
          </option>
        ))}
      </select>
      <Divider />

      <ToolButton
        icon={Bold}
        label="Bold"
        shortcut="Ctrl+B"
        active={state.bold}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolButton
        icon={Italic}
        label="Italic"
        shortcut="Ctrl+I"
        active={state.italic}
        onClick={() => chain().toggleItalic().run()}
      />
      <ToolButton
        icon={Underline}
        label="Underline"
        shortcut="Ctrl+U"
        active={state.underline}
        onClick={() => chain().toggleUnderline().run()}
      />
      <ToolButton
        icon={Strikethrough}
        label="Strikethrough"
        active={state.strike}
        onClick={() => chain().toggleStrike().run()}
      />
      <SwatchMenu
        icon={Palette}
        label="Text colour"
        current={state.color}
        swatches={NOTE_TEXT_COLORS}
        mode="text"
        onPick={(value) => (value ? chain().setColor(value).run() : chain().unsetColor().run())}
      />
      <SwatchMenu
        icon={Highlighter}
        label="Highlight"
        current={state.highlight}
        swatches={NOTE_HIGHLIGHTS}
        mode="background"
        onPick={(value) =>
          value ? chain().setBackgroundColor(value).run() : chain().unsetBackgroundColor().run()
        }
      />
      <Divider />

      <ToolButton
        icon={Heading2}
        label="Heading"
        active={state.h2}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      />
      <ToolButton
        icon={Heading3}
        label="Subheading"
        active={state.h3}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      />
      <ToolButton
        icon={List}
        label="Bullet list"
        active={state.bullet}
        onClick={() => chain().toggleBulletList().run()}
      />
      <ToolButton
        icon={ListOrdered}
        label="Numbered list"
        active={state.ordered}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <ToolButton
        icon={Quote}
        label="Quote"
        active={state.quote}
        onClick={() => chain().toggleBlockquote().run()}
      />
      <ToolButton
        icon={Code2}
        label="Code block"
        active={state.codeBlock}
        onClick={() => chain().toggleCodeBlock().run()}
      />
      <LinkMenu editor={editor} active={state.link} />
      <Divider />

      <ToolButton
        icon={Eraser}
        label="Clear formatting"
        onClick={() => chain().unsetAllMarks().clearNodes().run()}
      />
    </div>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;
}

function ToolButton({
  icon: Icon,
  label,
  shortcut,
  active,
  disabled,
  onClick,
  ...rest
}: {
  icon: LucideIcon;
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active === undefined ? undefined : active}
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      // Keep the text selection in the editor while clicking the toolbar.
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        "grid size-8 place-items-center rounded-lg transition-colors disabled:opacity-40",
        active ? "bg-brand text-surface" : "text-text-muted hover:bg-primary-soft hover:text-primary-deep",
      )}
      {...rest}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

/** A small menu that closes on Escape or a click outside. */
function useMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, wrapRef };
}

function SwatchMenu({
  icon: Icon,
  label,
  current,
  swatches,
  mode,
  onPick,
}: {
  icon: LucideIcon;
  label: string;
  current: string | null;
  swatches: readonly { name: string; value: string }[];
  mode: "text" | "background";
  onPick: (value: string | null) => void;
}) {
  const { open, setOpen, wrapRef } = useMenu();
  const menuId = useId();
  const pick = (value: string | null) => {
    onPick(value);
    setOpen(false);
  };
  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={menuId}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative grid size-8 place-items-center rounded-lg transition-colors",
          open
            ? "bg-primary-soft text-primary-deep"
            : "text-text-muted hover:bg-primary-soft hover:text-primary-deep",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute inset-x-1.5 bottom-1 h-0.5 rounded-full"
          style={{ backgroundColor: current ?? "transparent" }}
        />
      </button>
      {open && (
        <div
          id={menuId}
          role="group"
          aria-label={label}
          className="absolute top-full left-0 z-20 mt-1 w-max rounded-xl border border-line bg-surface p-2 shadow-lg"
        >
          <div className="flex gap-1.5">
            {swatches.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-label={s.name}
                title={s.name}
                aria-pressed={current === s.value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(s.value)}
                className={cn(
                  "grid size-7 place-items-center rounded-full border text-xs font-bold transition-transform hover:scale-110",
                  current === s.value ? "border-text-main ring-2 ring-primary-soft" : "border-line",
                )}
                style={
                  mode === "text"
                    ? { backgroundColor: s.value }
                    : { backgroundColor: s.value, color: "#0f172a" }
                }
              >
                {mode === "background" && <span aria-hidden="true">A</span>}
              </button>
            ))}
          </div>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(null)}
            className="mt-2 w-full rounded-lg px-2 py-1 text-left text-xs font-semibold text-text-muted hover:bg-surface-muted hover:text-text-main"
          >
            {mode === "text" ? "Default colour" : "No highlight"}
          </button>
        </div>
      )}
    </div>
  );
}

function LinkMenu({ editor, active }: { editor: Editor; active: boolean }) {
  const { open, setOpen, wrapRef } = useMenu();
  const inputId = useId();
  const [url, setUrl] = useState("");

  function openMenu() {
    setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    setOpen(true);
  }

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const href = url.trim();
    if (!href) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const withProtocol = /^https?:\/\//i.test(href) ? href : `https://${href}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href: withProtocol }).run();
    }
    setOpen(false);
  }

  return (
    <div ref={wrapRef} className="relative">
      <ToolButton
        icon={Link2}
        label="Link"
        active={active}
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-expanded={open}
      />
      {open && (
        <form
          onSubmit={apply}
          className="absolute top-full left-0 z-20 mt-1 flex w-72 items-center gap-1.5 rounded-xl border border-line bg-surface p-2 shadow-lg"
        >
          <label htmlFor={inputId} className="visually-hidden">
            Link address
          </label>
          <input
            id={inputId}
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            // The menu opens on purpose, so moving focus into it is expected.
            autoFocus
            className="h-8 min-w-0 flex-1 rounded-lg border border-line px-2 text-sm focus:border-brand focus:outline-none"
          />
          <Button type="submit" size="sm">
            {url.trim() ? "Apply" : "Remove"}
          </Button>
        </form>
      )}
    </div>
  );
}
