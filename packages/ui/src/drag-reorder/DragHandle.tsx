import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the DragHandle of the app Intraweb
 * (components/ui/drag-reorder.tsx). The disabled look is selected by the
 * attribute data-disabled: the handle is hidden from a screen reader, so it
 * has no ARIA state to read.
 */

/** The texts of the handle in English. An app gives its own in the prop "labels". */
export type DragHandleLabels = {
  /** The tooltip of the handle. "label" is the name of the row. */
  drag: (label: string) => string;
};

const defaultLabels: DragHandleLabels = {
  drag: (label) => `Drag ${label}`,
};

/**
 * The classes every handle has: 20 pixels wide, the icon in the middle. While
 * it can be dragged, the pointer is a hand; while the row is dragged, a closed
 * hand. Disabled: the muted color, half of the opacity and the normal pointer.
 */
const baseClass = classNames(
  "inline-flex w-5 cursor-grab justify-center text-icon hover:text-icon-strong active:cursor-grabbing",
  "data-[disabled=true]:cursor-default data-[disabled=true]:text-muted data-[disabled=true]:opacity-50",
  "data-[disabled=true]:hover:text-muted data-[disabled=true]:active:cursor-default",
);

/** The six dots. The shape is the icon "grip-vertical" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows. */
function GripIcon() {
  return (
    <svg
      className="size-4"
      data-slot="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="19" r="1" />
    </svg>
  );
}

export type DragHandleProps = Omit<ComponentProps<"span">, "children" | "title"> & {
  /** The name of the row for the tooltip, for example the name of the product. */
  label: string;
  /** true: the row cannot be dragged. The drag props are not put on the handle. When missing: false. */
  disabled?: boolean;
  /** The texts of the handle. Each one that is missing has its English default. */
  labels?: Partial<DragHandleLabels>;
};

/**
 * The handle at the start of a row that starts a drag: six dots, with the
 * props of "handleProps" of useDragReorder spread on it.
 *
 * - It is hidden from a screen reader (aria-hidden="true") and cannot get the
 *   focus: the keyboard way to reorder is the two buttons of MoveButtons.
 * - Its tooltip is "labels.drag(label)".
 * - When "disabled" is true, "draggable", "onDragStart" and "onDragEnd" are
 *   left out, and the handle has data-disabled="true".
 * - Every other prop goes to the <span>, and "ref" points to it.
 */
export function DragHandle({
  label,
  disabled = false,
  labels: givenLabels,
  className,
  draggable,
  onDragStart,
  onDragEnd,
  ...spanProps
}: DragHandleProps) {
  const labels = { ...defaultLabels, ...givenLabels };
  const dragProps = disabled ? {} : { draggable, onDragStart, onDragEnd };
  return (
    <span
      {...spanProps}
      {...dragProps}
      aria-hidden="true"
      title={labels.drag(label)}
      className={classNames(baseClass, className)}
      data-disabled={disabled ? "true" : undefined}
    >
      <GripIcon />
    </span>
  );
}
