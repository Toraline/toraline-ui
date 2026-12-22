import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/**
 * The colors of the label. The first one is the default. "surface": the color
 * of a card. "accent": the quiet accent color. "primary": the color of the main action.
 */
export const itemTagVariants = ["surface", "accent", "primary"] as const;
export type ItemTagVariant = (typeof itemTagVariants)[number];

/** The label: 32 pixels high, with square corners. A text that does not fit is cut with "...". */
const rootClass = "inline-flex h-8 max-w-full items-center pl-3 font-body text-sm/5 font-semibold";

/** The right end. Pointed: 4 pixels after the text, the last 14 pixels of the label are cut into a point. */
const pointedClass =
  "pr-4.5 [clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]";
const straightClass = "pr-3";

const variantClass: Record<ItemTagVariant, string> = {
  surface: "bg-surface text-primary",
  accent: "bg-accent-subtle text-primary",
  primary: "bg-primary text-inverse",
};

export type ItemTagProps = ComponentProps<"span"> & {
  /** The text of the label, for example a price. */
  children: ReactNode;
  /** The colors. When missing: "surface". */
  variant?: ItemTagVariant;
  /** false: the right end is straight. When missing or true: it is pointed. */
  pointed?: boolean;
};

/**
 * A small label that says one thing about an item, for example its price, or
 * "Main" on a photo. Its right end is pointed, as a paper label.
 *
 * - It has no position of its own: the app, or the component that shows the
 *   photo, places it.
 * - It is only text, not a button or a link.
 * - "className", every other prop and "ref" go to the outermost <span>.
 */
export function ItemTag({ children, variant = "surface", pointed = true, className, ...spanProps }: ItemTagProps) {
  return (
    <span
      data-slot="item-tag"
      {...spanProps}
      className={classNames(rootClass, pointed ? pointedClass : straightClass, variantClass[variant], className)}
    >
      <span className="truncate" data-slot="text">
        {children}
      </span>
    </span>
  );
}
