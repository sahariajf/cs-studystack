"use client";

import { useEffect, useId, useState, type InputHTMLAttributes, type RefObject } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/components/ui/button";

const inputClasses =
  "block h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-text-main transition-colors placeholder:text-text-muted/70 hover:border-primary-mist focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none";

function LeadingIcon({ icon: Icon }: { icon?: LucideIcon }) {
  if (!Icon) return null;
  return (
    <Icon
      className="pointer-events-none absolute top-1/2 left-4 size-[17px] -translate-y-1/2 text-text-muted/80"
      aria-hidden="true"
    />
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  /** Short help text under the field. */
  hint?: string;
  /** Message shown by the browser check (after the user leaves the field). */
  clientError?: string;
  /** Message returned by the server for this field. */
  serverError?: string;
  /** Extra content on the right of the label (e.g. a link). */
  labelAside?: React.ReactNode;
  /** Icon inside the input, on the left. */
  icon?: LucideIcon;
}

/** Label + input + hint + error, wired up for screen readers. */
export function Field({
  label,
  name,
  hint,
  clientError,
  serverError,
  labelAside,
  icon,
  className,
  id,
  ...input
}: FieldProps) {
  const autoId = useId();
  const inputId = id ?? `${name}-${autoId}`;
  return (
    <FieldShell
      inputId={inputId}
      label={label}
      labelAside={labelAside}
      hint={hint}
      clientError={clientError}
      serverError={serverError}
    >
      {(a11y) => (
        <div className="relative">
          <LeadingIcon icon={icon} />
          <input id={inputId} name={name} className={cn(inputClasses, icon && "pl-11", className)} {...a11y} {...input} />
        </div>
      )}
    </FieldShell>
  );
}

/** Same as Field, with a show / hide password button. */
export function PasswordField(props: Omit<FieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  const { label, name, hint, clientError, serverError, labelAside, icon, className, id, ...input } = props;
  const autoId = useId();
  const inputId = id ?? `${name}-${autoId}`;
  return (
    <FieldShell
      inputId={inputId}
      label={label}
      labelAside={labelAside}
      hint={hint}
      clientError={clientError}
      serverError={serverError}
    >
      {(a11y) => (
        <div className="relative">
          <LeadingIcon icon={icon} />
          <input
            id={inputId}
            name={name}
            type={visible ? "text" : "password"}
            className={cn(inputClasses, "pr-11", icon && "pl-11", className)}
            spellCheck={false}
            autoCapitalize="off"
            {...a11y}
            {...input}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-text-muted hover:text-text-main"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            aria-controls={inputId}
          >
            {visible ? (
              <EyeOff className="size-4.5" aria-hidden="true" />
            ) : (
              <Eye className="size-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </FieldShell>
  );
}

function FieldShell({
  inputId,
  label,
  labelAside,
  hint,
  clientError,
  serverError,
  children,
}: {
  inputId: string;
  label: string;
  labelAside?: React.ReactNode;
  hint?: string;
  clientError?: string;
  serverError?: string;
  children: (a11y: Record<string, string | undefined>) => React.ReactNode;
}) {
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = `${inputId}-error`;
  const hasServerError = Boolean(serverError);
  // aria-invalid starts "false"; useFormA11y flips it once the browser marks the field :user-invalid.
  const a11y = {
    "aria-invalid": hasServerError ? "true" : "false",
    "aria-describedby": [hintId, hasServerError ? errorId : undefined].filter(Boolean).join(" ") || undefined,
    "data-error": errorId,
  };
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-bold tracking-wide text-text-muted uppercase">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="flex flex-col">
        {children(a11y)}
        <p
          id={errorId}
          className="field-error mt-1.5 flex items-center gap-1.5 text-sm text-rejected"
          data-show={hasServerError ? "true" : undefined}
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {serverError ?? clientError}
        </p>
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/**
 * Keeps aria-invalid / aria-describedby in step with the browser's :user-invalid state,
 * so screen readers hear an error only after the user has interacted with the field,
 * and announces a newly shown error through one polite live region.
 */
export function useFormA11y(formRef: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.append(announcer);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const announced = new WeakSet<Element>();

    const link = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((i) => i && i !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const sync = (target: EventTarget | null, announce = false) => {
      if (!(target instanceof HTMLElement) || !target.matches("input, select, textarea")) return;
      const invalid = target.matches(":user-invalid");
      if (invalid) {
        target.setAttribute("aria-invalid", "true");
        link(target, true);
        if (announce && !announced.has(target)) {
          announced.add(target);
          const error = target.dataset.error ? document.getElementById(target.dataset.error) : null;
          const labelText = (target as HTMLInputElement).labels?.[0]?.textContent ?? "";
          clearTimeout(timer);
          announcer.textContent = "";
          timer = setTimeout(() => {
            announcer.textContent = `${labelText}: ${error?.textContent ?? "invalid"}`;
          }, 500);
        }
      } else if (target.getAttribute("aria-invalid") === "true") {
        target.setAttribute("aria-invalid", "false");
        link(target, false);
        announced.delete(target);
      }
    };

    const onBlur = (e: Event) => sync(e.target, true);
    const onInput = (e: Event) => sync(e.target);
    const onInvalid = (e: Event) => {
      if (e.target instanceof Element) announced.add(e.target);
      sync(e.target);
    };
    form.addEventListener("blur", onBlur, true);
    form.addEventListener("change", onBlur, true);
    form.addEventListener("input", onInput);
    form.addEventListener("invalid", onInvalid, true);
    return () => {
      clearTimeout(timer);
      announcer.remove();
      form.removeEventListener("blur", onBlur, true);
      form.removeEventListener("change", onBlur, true);
      form.removeEventListener("input", onInput);
      form.removeEventListener("invalid", onInvalid, true);
    };
  }, [formRef]);
}

/** Submit button that shows a spinner while its form's server action runs. */
export function SubmitButton({ children, ...props }: ButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} {...props}>
      {children}
    </Button>
  );
}

/** Form-level message (error or success). role="alert" makes screen readers read it at once. */
export function FormMessage({ type = "error", children }: { type?: "error" | "success"; children?: React.ReactNode }) {
  if (!children) return null;
  const Icon = type === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm",
        type === "error"
          ? "border-rejected/30 bg-rejected-soft text-rejected"
          : "border-approved/30 bg-approved-soft text-primary-deep",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
