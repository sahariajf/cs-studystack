"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { PasswordField } from "@/components/ui/form";
import { checkPasswordStrength, suggestPassword, type StrengthScore } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

type PasswordFieldProps = React.ComponentProps<typeof PasswordField>;

/**
 * Bar colour for each score (palette status colours). The label text stays dark, because
 * amber and green text on white is too faint to read at this size.
 */
const BAR: Record<StrengthScore, string> = {
  0: "bg-rejected",
  1: "bg-rejected",
  2: "bg-pending",
  3: "bg-approved",
  4: "bg-brand",
};

/**
 * A "new password" field with a live strength meter, a checklist and a
 * "Suggest a strong password" button. The same rules run on the server (passwordRule).
 *
 * `personalFields`: names of other inputs in the same form (e.g. "name", "email") whose
 * values the password should not contain. `personal`: fixed values (e.g. the account email).
 */
export function NewPasswordField({
  personalFields = [],
  personal = [],
  ...field
}: PasswordFieldProps & { personalFields?: string[]; personal?: string[] }) {
  const meterId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [others, setOthers] = useState<string[]>([]);
  const [suggested, setSuggested] = useState<string | null>(null);

  /** The current values of the name / email fields in the same form. */
  function readOthers(form: HTMLFormElement | null | undefined) {
    return personalFields.map((name) => {
      const el = form?.elements.namedItem(name);
      return el instanceof HTMLInputElement ? el.value : "";
    });
  }

  // Follow the name / email fields as they change, and clear everything when the form resets.
  useEffect(() => {
    const form = wrapRef.current?.closest("form");
    if (!form) return;
    const onInput = (e: Event) => {
      // Ignore typing in the password itself: setting state here, before React handles the
      // keystroke, makes React re-render with the old value and throw the typed character away.
      // The password's own onChange reads the other fields instead.
      if (e.target instanceof HTMLInputElement && e.target.name === field.name) return;
      setOthers(readOthers(form));
    };
    const onReset = () => {
      setValue("");
      setSuggested(null);
    };
    form.addEventListener("input", onInput);
    form.addEventListener("reset", onReset);
    return () => {
      form.removeEventListener("input", onInput);
      form.removeEventListener("reset", onReset);
    };
    // personalFields and the field name are fixed per form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const result = checkPasswordStrength(value, [...personal, ...others]);
  const filled = value ? Math.max(1, result.score) : 0; // show at least one red segment once typing

  function suggest() {
    const pw = suggestPassword();
    setOthers(readOthers(wrapRef.current?.closest("form")));
    setValue(pw);
    setSuggested(pw);
  }

  async function copy() {
    if (!suggested) return;
    try {
      await navigator.clipboard.writeText(suggested);
      toast.success("Password copied. Save it in your password manager.");
    } catch {
      toast.error("Could not copy. Select the password and copy it yourself.");
    }
  }

  return (
    <div ref={wrapRef}>
      <PasswordField
        {...field}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOthers(readOthers(e.target.form));
          if (suggested && e.target.value !== suggested) setSuggested(null);
        }}
        labelAside={
          <button
            type="button"
            onClick={suggest}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Suggest a strong password
          </button>
        }
      />

      {suggested && (
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-brand/30 bg-primary-soft/50 px-3 py-2">
          <code className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main select-all">
            {suggested}
          </code>
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand hover:bg-surface"
          >
            <Copy className="size-3.5" aria-hidden="true" /> Copy
          </button>
        </div>
      )}

      <div id={meterId} className="mt-2.5" hidden={!value}>
        <div className="flex items-center gap-3">
          <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  i <= filled ? BAR[result.score] : "bg-line",
                )}
              />
            ))}
          </div>
          <p className="w-24 shrink-0 text-right text-xs font-bold text-text-main" aria-live="polite">
            <span className="visually-hidden">Password strength: </span>
            {result.label}
          </p>
        </div>

        <ul className="mt-2.5 grid gap-1 text-xs sm:grid-cols-2">
          {result.checks.map((c) => (
            <li
              key={c.id}
              className={cn(
                "flex items-start gap-1.5",
                c.ok ? "text-brand" : "text-text-muted",
                c.id === "guessable" && "sm:col-span-2",
              )}
            >
              {c.ok ? (
                <Check className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <X className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                <span className="visually-hidden">{c.ok ? "Done: " : "Missing: "}</span>
                {c.label}
              </span>
            </li>
          ))}
        </ul>
        {result.tip && <p className="mt-2 text-xs text-text-muted">{result.tip}</p>}
      </div>
    </div>
  );
}
