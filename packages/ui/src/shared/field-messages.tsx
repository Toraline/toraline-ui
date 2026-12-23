import type { ReactNode } from "react";
import { ErrorIcon } from "./ErrorIcon.js";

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
      <ErrorIcon className={errorIconClass} />
      {children}
    </p>
  );
}
