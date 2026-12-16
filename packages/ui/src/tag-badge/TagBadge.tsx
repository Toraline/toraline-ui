import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";

/**
 * The form a tag color must have: "#" and 6 hexadecimal digits, for example
 * "#1565C0". Any other text is not a color of a tag.
 */
const tagColorPattern = /^#[0-9a-fA-F]{6}$/;

/** true when "color" has the form "#RRGGBB". */
export function isTagColor(color: string): boolean {
  return tagColorPattern.test(color);
}

/*
 * The classes of the badge. They are the ones of the TagBadge of the
 * boilerplate (packages/ui/src/components/tag-badge.tsx): a pill with a
 * border, a small text and a dot before it. The text color and the
 * background are token classes with a known contrast in both themes
 * (text-primary on bg-subtle, in the contrast test of the tokens), so the
 * color of the tag never touches the text.
 */
const baseClass =
  "inline-flex max-w-full items-center gap-1.5 rounded-full border border-default bg-subtle px-2 py-0.5 text-sm text-primary";

/** The dot: a circle of 10 pixels with a border, so a light color is seen on a light background. */
const dotClass = "size-2.5 flex-none rounded-full border border-strong";

/** The background of the dot when "color" is not a valid color: the grey of the neutral dot of StatusBadge. */
const dotFallbackClass = "bg-data-neutral";

export type TagBadgeProps = Omit<ComponentProps<"span">, "children" | "color"> & {
  /** The name of the tag. It is always shown: the color alone never tells tags apart. */
  name: string;
  /**
   * The color of the tag, in the form "#RRGGBB". It colors only the dot.
   * A value in another form gives a grey dot.
   */
  color: string;
};

/**
 * One tag: a dot in the color of the tag, and its name. The app chooses the
 * color; the library draws it only on the dot.
 *
 * - It is a <span> with the name as its text. A screen reader reads the name
 *   and skips the dot. The name is cut with "..." when the place is too narrow.
 * - The text and the background are token classes (text-primary on bg-subtle),
 *   so the text can be read in both themes whatever the color of the tag.
 * - It has no behaviour: it cannot get the focus.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <span>, and "ref" points to it.
 */
export function TagBadge({ name, color, className, ...spanProps }: TagBadgeProps) {
  const validColor = isTagColor(color);
  return (
    <span {...spanProps} className={classNames(baseClass, className)} data-slot="tag">
      <span
        aria-hidden="true"
        className={classNames(dotClass, validColor ? undefined : dotFallbackClass)}
        data-slot="tag-color"
        style={validColor ? { backgroundColor: color } : undefined}
      />
      <span className="truncate" data-slot="name">
        {name}
      </span>
    </span>
  );
}
