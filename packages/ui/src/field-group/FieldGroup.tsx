import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { FieldError, FieldHint, hasContent } from "../shared/field-messages.js";
import { OptionsRow } from "./OptionsRow.js";

/** "min-w-0": a browser never makes a <fieldset> narrower than its content without it. */
const rootClass = "m-0 min-w-0 space-y-1.5 border-0 p-0 font-body";

/** The name of the group: the look of the label of Field, with more space under it. */
const legendClass = "mb-3 block p-0 text-sm font-medium text-strong";

/** How the options are placed. The first one is the default. */
export const fieldGroupLayouts = ["stack", "wrap", "scroll"] as const;
export type FieldGroupLayout = (typeof fieldGroupLayouts)[number];

/**
 * The box of the options in each layout, with 8 pixels between the options.
 * "scroll" cuts what is outside the box, so it has a space of 4 pixels around
 * the options for the focus ring. The negative margin takes that space back.
 */
const layoutClass: Record<FieldGroupLayout, string> = {
  stack: "flex flex-col gap-2",
  wrap: "flex flex-wrap gap-2",
  scroll: "-m-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:thin]",
};

export type FieldGroupProps = Omit<ComponentProps<"fieldset">, "children"> & {
  /** The name of the group, for example a question. A screen reader says it before the first option. */
  legend: ReactNode;
  /**
   * true when the name is already visible in another place, for example the
   * title of a sheet: only a screen reader gets it. When missing: false.
   */
  hideLegend?: boolean;
  /**
   * How the options are placed. "stack": one under the other. "wrap": side by
   * side, and on the next line when they do not fit. "scroll": on one line that
   * scrolls sideways and opens at the chosen option. When missing: "stack".
   */
  layout?: FieldGroupLayout;
  /** A short help text, shown under the options while the group has no error. */
  hint?: ReactNode;
  /** The error message, shown under the options with an icon, in the place of the hint. */
  error?: ReactNode;
  /** The options, for example one RadioCard or one ChoiceChip for each. */
  children: ReactNode;
};

/**
 * A group of options that answer one question: its name, the options, and
 * under them a hint or an error message. Field is for one control; FieldGroup
 * is for a list of radio buttons or checkboxes.
 *
 * - It is a <fieldset> with a <legend>. "disabled" is the HTML attribute: it
 *   disables every option.
 * - Screen reader: the hint or the error message that is shown is read with the
 *   name of the group ("aria-describedby").
 * - "className", every other prop and "ref" go to the <fieldset>.
 */
export function FieldGroup({
  legend,
  hideLegend = false,
  layout = "stack",
  hint,
  error,
  className,
  children,
  "aria-describedby": describedBy,
  ...fieldsetProps
}: FieldGroupProps) {
  const messageId = useId();
  const hintId = `${messageId}-hint`;
  const errorId = `${messageId}-error`;
  const hasError = hasContent(error);
  const hasHint = hasContent(hint) && !hasError;
  const describedByIds = [describedBy, hasHint ? hintId : undefined, hasError ? errorId : undefined]
    .filter(Boolean)
    .join(" ");
  const Options = layout === "scroll" ? OptionsRow : "div";

  return (
    <fieldset
      {...fieldsetProps}
      aria-describedby={describedByIds || undefined}
      className={classNames(rootClass, className)}
    >
      <legend className={hideLegend ? "sr-only" : legendClass} data-slot="legend">
        {legend}
      </legend>
      <Options className={layoutClass[layout]} data-slot="options">
        {children}
      </Options>
      {hasHint ? <FieldHint id={hintId}>{hint}</FieldHint> : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </fieldset>
  );
}
