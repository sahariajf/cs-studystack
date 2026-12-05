import {
  NOTE_FONTS,
  NOTE_HIGHLIGHTS,
  NOTE_MAX_CHARS,
  NOTE_TEXT_COLORS,
  type NoteDoc,
  type NoteNode,
} from "./format";

/**
 * Rebuilds a note from scratch, keeping only the formatting we allow (see format.ts).
 * Anything else (unknown blocks, unknown attributes, other colours or fonts, javascript: links)
 * is dropped, so a public note can never carry markup or styles we did not plan for.
 * Returns null when the input is not a document at all.
 */
export function cleanNoteDoc(input: unknown): { doc: NoteDoc; plainText: string } | null {
  if (!isObject(input) || input.type !== "doc") return null;
  const budget = { nodes: 0 };
  const content = cleanChildren(input.content, BLOCK_IN_DOC, 0, budget);
  const doc: NoteDoc = { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
  return { doc, plainText: toPlainText(doc).slice(0, NOTE_MAX_CHARS + 1) };
}

/** The note's text without formatting: one line per block. */
export function toPlainText(node: NoteNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  const inner = (node.content ?? []).map(toPlainText);
  return BLOCKS.has(node.type) || node.type === "doc"
    ? inner.join(
        node.type === "paragraph" || node.type === "heading" || node.type === "codeBlock" ? "" : "\n",
      )
    : inner.join("");
}

// ---- Rules ----

const MAX_DEPTH = 12;
const MAX_NODES = 5_000;

const BLOCK = [
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "blockquote",
  "codeBlock",
  "horizontalRule",
];
const BLOCK_IN_DOC = new Set(BLOCK);
const BLOCKS = new Set([...BLOCK, "listItem"]);
const INLINE = new Set(["text", "hardBreak"]);

/** Which children each node may hold. */
const CHILDREN: Record<string, Set<string>> = {
  paragraph: INLINE,
  heading: INLINE,
  codeBlock: new Set(["text"]),
  blockquote: BLOCK_IN_DOC,
  bulletList: new Set(["listItem"]),
  orderedList: new Set(["listItem"]),
  listItem: BLOCK_IN_DOC,
  horizontalRule: new Set(),
};

const SIMPLE_MARKS = new Set(["bold", "italic", "underline", "strike", "code"]);
const COLORS = new Set<string>(NOTE_TEXT_COLORS.map((c) => c.value));
const HIGHLIGHTS = new Set<string>(NOTE_HIGHLIGHTS.map((c) => c.value));
const FONTS = new Set<string>(NOTE_FONTS.flatMap((f) => (f.value ? [f.value] : [])));

function cleanChildren(
  raw: unknown,
  allowed: Set<string>,
  depth: number,
  budget: { nodes: number },
): NoteNode[] {
  if (!Array.isArray(raw) || depth > MAX_DEPTH) return [];
  const out: NoteNode[] = [];
  for (const child of raw) {
    if (budget.nodes >= MAX_NODES) break;
    if (!isObject(child) || typeof child.type !== "string" || !allowed.has(child.type)) continue;
    budget.nodes++;
    const node = cleanNode(child, depth, budget);
    if (node) out.push(node);
  }
  return out;
}

function cleanNode(n: Record<string, unknown>, depth: number, budget: { nodes: number }): NoteNode | null {
  const type = n.type as string;

  if (type === "text") {
    if (typeof n.text !== "string" || n.text.length === 0) return null;
    const marks = cleanMarks(n.marks);
    return marks.length ? { type, text: n.text, marks } : { type, text: n.text };
  }
  if (type === "hardBreak" || type === "horizontalRule") return { type };

  const content = cleanChildren(n.content, CHILDREN[type], depth + 1, budget);
  const attrs = isObject(n.attrs) ? n.attrs : {};
  switch (type) {
    case "heading": {
      const level = attrs.level === 3 ? 3 : 2;
      return withContent({ type, attrs: { level } }, content);
    }
    case "orderedList": {
      const start =
        Number.isInteger(attrs.start) && (attrs.start as number) > 0 ? (attrs.start as number) : 1;
      return content.length ? { type, attrs: { start }, content } : null;
    }
    case "codeBlock": {
      // Plain text only inside code blocks.
      const text = content.map((c) => c.text ?? "").join("");
      return text ? { type, content: [{ type: "text", text }] } : { type };
    }
    case "bulletList":
      return content.length ? { type, content } : null;
    case "listItem":
    case "blockquote":
      // Both must start with a block; an empty one gets an empty paragraph.
      return { type, content: content.length ? content : [{ type: "paragraph" }] };
    default:
      return withContent({ type }, content);
  }
}

function cleanMarks(raw: unknown): NonNullable<NoteNode["marks"]> {
  if (!Array.isArray(raw)) return [];
  const out: NonNullable<NoteNode["marks"]> = [];
  const seen = new Set<string>();
  for (const m of raw) {
    if (!isObject(m) || typeof m.type !== "string" || seen.has(m.type)) continue;
    const attrs = isObject(m.attrs) ? m.attrs : {};
    if (SIMPLE_MARKS.has(m.type)) {
      out.push({ type: m.type });
    } else if (m.type === "link") {
      const href = safeHref(attrs.href);
      if (href) out.push({ type: "link", attrs: { href } });
    } else if (m.type === "textStyle") {
      const kept: Record<string, string> = {};
      if (typeof attrs.color === "string" && COLORS.has(attrs.color)) kept.color = attrs.color;
      if (typeof attrs.backgroundColor === "string" && HIGHLIGHTS.has(attrs.backgroundColor))
        kept.backgroundColor = attrs.backgroundColor;
      if (typeof attrs.fontFamily === "string" && FONTS.has(attrs.fontFamily))
        kept.fontFamily = attrs.fontFamily;
      if (Object.keys(kept).length === 0) continue;
      out.push({ type: "textStyle", attrs: kept });
    } else {
      continue;
    }
    seen.add(m.type);
  }
  return out;
}

/** Only web links (http / https) survive. */
function safeHref(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function withContent(node: NoteNode, content: NoteNode[]): NoteNode {
  return content.length ? { ...node, content } : node;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
