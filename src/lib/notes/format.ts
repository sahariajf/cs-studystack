/**
 * What a note may contain. Shared by the editor (client), the cleaner (server) and the renderer,
 * so the toolbar can only offer what the server will keep.
 *
 * Colours are stored inside the note itself, so they are plain hex values, not palette classes.
 * They are picked to stay readable on a white card (WCAG AA for normal text).
 */
export const NOTE_TEXT_COLORS = [
  { name: "Teal", value: "#12676a" },
  { name: "Slate", value: "#3d5a6b" },
  { name: "Red", value: "#b91c1c" },
  { name: "Amber", value: "#b45309" },
  { name: "Green", value: "#047857" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Purple", value: "#6d28d9" },
] as const;

/** Soft highlight colours, behind the text. */
export const NOTE_HIGHLIGHTS = [
  { name: "Yellow", value: "#fef3c7" },
  { name: "Green", value: "#d1fae5" },
  { name: "Blue", value: "#dbeafe" },
  { name: "Pink", value: "#fce7f3" },
  { name: "Grey", value: "#e2e8f0" },
] as const;

/** Fonts a user can pick. `value` is the CSS font-family that is stored in the note. */
export const NOTE_FONTS = [
  { name: "Serif", value: null }, // the site font (default)
  { name: "Sans", value: "ui-sans-serif, system-ui, sans-serif" },
  { name: "Mono", value: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { name: "Norwester", value: "var(--font-norwester), sans-serif" },
] as const;

/** Limits for one note. */
export const NOTE_MAX_CHARS = 20_000;
export const NOTE_MAX_JSON_BYTES = 400_000;

/** A Tiptap document in JSON form. */
export interface NoteNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NoteNode[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}
export interface NoteDoc extends NoteNode {
  type: "doc";
}

export const EMPTY_NOTE: NoteDoc = { type: "doc", content: [{ type: "paragraph" }] };
