import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { hasContent } from "../shared/field-messages.js";

/**
 * The card: a <label>, so a press on any part of it selects the option.
 *
 * - Selected: a border of 2 pixels in the main color. It is drawn over the
 *   border of 1 pixel ("before:"), so the content does not move.
 * - The keyboard focus is on the radio button, and the ring of the focus is
 *   around the card. The classes are the ones of the focus ring of the library.
 */
const rootClass = classNames(
  "relative flex w-full cursor-pointer items-start gap-3 rounded-md border border-default bg-surface p-4 font-body",
  "not-has-checked:not-has-disabled:hover:border-hover",
  "has-checked:border-brand has-checked:bg-subtle",
  "before:pointer-events-none before:absolute before:-inset-px before:hidden before:rounded-[inherit] before:border-2 before:border-brand has-checked:before:block",
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
  "has-disabled:cursor-not-allowed has-disabled:opacity-50",
  "motion-safe:transition-colors",
);

/**
 * The circle, drawn by the library ("appearance-none"): 20 pixels. Selected:
 * its border has 6 pixels, which leaves a point of 8 pixels in the middle.
 */
const inputClass = classNames(
  "m-0 size-5 shrink-0 cursor-[inherit] appearance-none rounded-full border-[1.5px] border-strong bg-surface",
  "checked:border-[6px] checked:border-brand",
  "focus:outline-none",
);

const textClass = "min-w-0 flex-1 wrap-anywhere";
const labelClass = "block text-base/5.5 font-semibold text-primary";
const hintClass = "mt-1 block text-sm/5 text-secondary";

export type RadioCardProps = Omit<ComponentProps<"input">, "type"> & {
  /** The title of the option: its name for a screen reader. */
  label: ReactNode;
  /** A short text under the title. A screen reader reads it after the name. */
  hint?: ReactNode;
};

/**
 * One option of a list where only one can be chosen, as a card with a title
 * and a short text.
 *
 * - It is a real <input type="radio"> inside a <label>. Give the same "name" to
 *   every card of a list: the browser then keeps only one selected, and the
 *   arrow keys go from one card to the next.
 * - Put the cards inside FieldGroup, which gives the list its name.
 * - "checked" with "onChange" controls it from the app. "defaultChecked" sets
 *   only how it starts. "disabled" is the HTML attribute.
 * - "className" goes to the outermost element, the <label>. Every other prop
 *   goes to the <input>, and "ref" points to it.
 */
export function RadioCard({
  label,
  hint,
  className,
  "aria-describedby": describedBy,
  ...inputProps
}: RadioCardProps) {
  const textId = useId();
  const labelId = `${textId}-label`;
  const hintId = `${textId}-hint`;
  const hasHint = hasContent(hint);
  const describedByIds = [describedBy, hasHint ? hintId : undefined].filter(Boolean).join(" ");

  return (
    <label className={classNames(rootClass, className)}>
      <input
        aria-labelledby={labelId}
        {...inputProps}
        type="radio"
        aria-describedby={describedByIds || undefined}
        className={inputClass}
        data-slot="input"
      />
      <span className={textClass}>
        <span className={labelClass} data-slot="label" id={labelId}>
          {label}
        </span>
        {hasHint ? (
          <span className={hintClass} data-slot="hint" id={hintId}>
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}
