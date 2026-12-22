import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/**
 * How many chips of a group can be chosen: "radio" for only one, "checkbox"
 * for any number. It is the type of the <input>.
 */
export const choiceChipTypes = ["radio", "checkbox"] as const;
export type ChoiceChipType = (typeof choiceChipTypes)[number];

/**
 * The chip: a <label> of 44 pixels, with the text on one line. Selected: the
 * colors of the main action. The keyboard focus is on the <input>, and the
 * focus ring of the library is around the chip.
 */
const rootClass = classNames(
  "relative inline-flex h-11 max-w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-default bg-surface px-4 font-body text-sm/5 font-semibold text-primary",
  "not-has-checked:not-has-disabled:hover:border-hover",
  "has-checked:border-transparent has-checked:bg-primary has-checked:text-inverse",
  "has-checked:not-has-disabled:hover:bg-primary-hover",
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
  "has-disabled:cursor-not-allowed has-disabled:opacity-50",
  "motion-safe:transition-colors",
);

/** The <input> covers the chip and cannot be seen: a press on the chip is a press on it. */
const inputClass = "absolute inset-0 m-0 size-full cursor-[inherit] appearance-none rounded-full opacity-0";

export type ChoiceChipProps = Omit<ComponentProps<"input">, "type"> & {
  /** "radio": only one chip of the group can be chosen. "checkbox": any number can. */
  type: ChoiceChipType;
  /** The text of the chip, and its name for a screen reader. */
  label: ReactNode;
};

/**
 * One option of a short list, as a chip, for example an option that filters a list.
 *
 * - It is a real <input> inside a <label>, not a button: a screen reader says
 *   if only one can be chosen or any number, and which ones are.
 * - Put the chips inside FieldGroup, with layout="wrap" or layout="scroll". With
 *   type="radio", give the same "name" to every chip of the group.
 * - "checked" with "onChange" controls it from the app. "defaultChecked" sets
 *   only how it starts. "disabled" is the HTML attribute.
 * - "className" goes to the outermost element, the <label>. Every other prop
 *   goes to the <input>, and "ref" points to it.
 */
export function ChoiceChip({ type, label, className, ...inputProps }: ChoiceChipProps) {
  return (
    <label className={classNames(rootClass, className)}>
      <input {...inputProps} type={type} className={inputClass} data-slot="input" />
      <span className="truncate" data-slot="label">
        {label}
      </span>
    </label>
  );
}
