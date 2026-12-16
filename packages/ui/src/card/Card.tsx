import type { ElementType, HTMLAttributes, Ref } from "react";
import { classNames } from "../shared/class-names.js";

/** The looks of a card. The first one is the default. */
export const cardVariants = ["subtle", "strong"] as const;
export type CardVariant = (typeof cardVariants)[number];

/** The HTML elements a card can be. The first one is the default. */
export const cardElements = ["div", "article", "section", "li"] as const;
export type CardElement = (typeof cardElements)[number];

/** The classes every card has: the corner of a card, a border of 1 pixel and a padding of 16 pixels. */
const baseClass = "rounded-xl border p-4";

/**
 * The colors of each variant. Every color is a token class.
 * "subtle": the background of the page and the pale border of a card. No shadow.
 * "strong": its own surface, the same border, and the shadow of a card.
 */
const variantClass: Record<CardVariant, string> = {
  subtle: "border-default bg-page",
  strong: "border-default bg-surface shadow-card",
};

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** The HTML element of the card. When missing: "div". */
  as?: CardElement;
  /**
   * How much the card stands out. "strong": its own surface, a border and a
   * shadow, for a grid of many cards. "subtle": the color of the page, a pale
   * border and no shadow, for one item of a list. When missing: "subtle".
   */
  variant?: CardVariant;
  /** Points to the element of the card. */
  ref?: Ref<HTMLElement>;
};

/**
 * A card: the plain box around one item, with no header and no parts of its
 * own. The content is written by the app. For a card with a title, a
 * subtitle and actions, see Panel.
 *
 * - "as" chooses the element: a <div> (the default), an <article> for an item
 *   that stands alone, a <section> for a part of a page, an <li> for an item
 *   of a list.
 * - "className" is added after the library's classes, for the layout of the
 *   content ("flex flex-col gap-3"). A class of the app replaces the class of
 *   the library that sets the same CSS property.
 * - Every other prop goes to the element, and "ref" points to it.
 */
export function Card({ as = "div", variant = "subtle", className, ...elementProps }: CardProps) {
  // The 4 tags have 4 element types (HTMLDivElement, HTMLLIElement...). Read as
  // an "ElementType", the tag takes the one props type of the card, with its "ref".
  const Element = as as ElementType;

  return (
    <Element
      {...elementProps}
      className={classNames(baseClass, variantClass[variant], className)}
      data-variant={variant}
    />
  );
}
