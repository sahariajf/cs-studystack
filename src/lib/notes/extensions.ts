import StarterKit from "@tiptap/starter-kit";
import { BackgroundColor, Color, FontFamily, TextStyle } from "@tiptap/extension-text-style";
import type { Extensions } from "@tiptap/core";

/**
 * The Tiptap extensions for notes. The editor and the read-only renderer use the same list,
 * so a note looks the same while writing and when others read it. Keep it in step with clean.ts.
 */
export const noteExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      protocols: ["http", "https"],
      HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" },
    },
  }),
  TextStyle,
  Color,
  BackgroundColor,
  FontFamily,
];
