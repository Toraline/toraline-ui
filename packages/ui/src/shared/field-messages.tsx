import type { ReactNode } from "react";

/*
 * The hint and the error message under a control (Field) and under a group of
 * controls (FieldGroup). The classes are the ones of the Field of the app
 * Intraweb (components/ui/form-controls.tsx).
 */

const hintClass = "text-xs text-tertiary";

const errorClass = "flex items-start gap-1.5 text-sm text-danger";

const errorIconClass = "mt-0.5 size-4 shrink-0";

/** true when a prop holds something to show. */
export const hasContent = (value: ReactNode) =>
  value !== undefined && value !== null && value !== false && value !== "";

/** The icon of the error message: a triangle with an exclamation mark. It is decoration, so a screen reader skips it. */
function ErrorIcon() {
  // The shape is the icon "triangle-alert" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows here.
  return (
    <svg
      className={errorIconClass}
      data-slot="error-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

/** The hint: a small quiet text. "id" is for the "aria-describedby" of what it describes. */
export function FieldHint({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className={hintClass} data-slot="hint" id={id}>
      {children}
    </p>
  );
}

/** The error message, with its icon. "id" is for the "aria-describedby" of what it describes. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className={errorClass} data-slot="error" id={id}>
      <ErrorIcon />
      {children}
    </p>
  );
}
