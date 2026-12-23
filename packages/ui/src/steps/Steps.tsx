import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";

const rootClass = "m-0 flex w-full list-none gap-2 p-0 font-body";

/**
 * One step: every step has the same width. A step is never narrower than the
 * longest word of its label, so on a small screen a long word makes its own
 * column wider and the others narrower, and no word is cut.
 */
const stepClass = "flex-1 basis-0 text-sm/5";
const currentStepClass = "font-semibold text-primary";
const otherStepClass = "font-normal text-secondary";

/** The line above the label: 4 pixels high, with round ends. */
const lineClass = "mb-2 h-1 rounded-full";
const reachedLineClass = "bg-primary";
/** The color of the default border: there is no class "bg-*" for it. */
const nextLineClass = "bg-(--border-default)";

export type StepsProps = Omit<ComponentProps<"ol">, "children" | "aria-label"> & {
  /** The names of the steps, in order. Made for 2 to 5 short names. */
  labels: readonly string[];
  /** The number of the open step. The first step is 1. */
  currentStep: number;
  /** The name of the list for a screen reader, for example "Steps of the order". */
  "aria-label": string;
};

/**
 * The steps of a task, side by side: a line and a name for each one. The line
 * of the open step and of the steps before it has the primary color.
 *
 * - It is only to read: no step is a link or a button, and nothing gets the focus.
 * - Screen reader: an ordered list, and the open step has aria-current="step".
 * - "className", every other prop and "ref" go to the <ol>.
 */
export function Steps({ labels, currentStep, className, ...listProps }: StepsProps) {
  return (
    <ol {...listProps} className={classNames(rootClass, className)}>
      {labels.map((label, index) => {
        const step = index + 1;
        const isCurrent = step === currentStep;
        return (
          <li
            key={`${step}-${label}`}
            data-slot="step"
            aria-current={isCurrent ? "step" : undefined}
            className={classNames(stepClass, isCurrent ? currentStepClass : otherStepClass)}
          >
            <div
              data-slot="line"
              aria-hidden="true"
              className={classNames(lineClass, step <= currentStep ? reachedLineClass : nextLineClass)}
            />
            {label}
          </li>
        );
      })}
    </ol>
  );
}
