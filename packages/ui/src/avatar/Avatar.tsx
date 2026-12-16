import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the UserAvatar of the app Intraweb
 * (features/personal/components/user-avatar.tsx).
 */

/** The sizes of the avatar: 32, 40 and 96 pixels. */
export const avatarSizes = ["sm", "md", "lg"] as const;
export type AvatarSize = (typeof avatarSizes)[number];

/** The classes every Avatar has. The initials are in the heading font with the medium weight, as Intraweb's text styles. */
const baseClass =
  "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-heading font-medium";

/**
 * The width, the height and the text of the initials of each size. The text
 * sizes are the computed values of Intraweb's text styles "label-sm", "label"
 * and "heading-section".
 */
const sizeClass: Record<AvatarSize, string> = {
  sm: "size-8 text-xs/4",
  md: "size-10 text-sm/5",
  lg: "size-24 text-lg/7",
};

/** The background behind a picture, seen while it loads. */
const pictureFrameClass = "bg-subtle";

/** The colors of the initials. */
const initialsClass = "bg-primary-muted text-brand";

/** The picture fills the circle and keeps its proportions. */
const pictureClass = "size-full object-cover";

/**
 * The initials of a name: the first letter of the first word and the first
 * letter of the last word, in capitals. A name with one word gives its first
 * 2 letters.
 */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words.at(-1)?.[0] ?? ""}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase();
}

export type AvatarProps = ComponentProps<"span"> & {
  /** The name of the person. Its initials are shown when there is no picture. */
  name: string;
  /** The address of the picture. When missing or empty, the initials are shown. */
  src?: string;
  /** The size. When missing: "md". */
  size?: AvatarSize;
};

/**
 * The picture of a person, or the initials of their name, in a circle.
 *
 * - It is decoration: it has aria-hidden="true", so a screen reader skips it.
 *   The element around it gives the name, for example the button of UserMenu.
 *   An app that shows the avatar alone gives it aria-hidden={false}, role="img"
 *   and aria-label.
 * - The picture is a plain <img> with an empty "alt". The library does not
 *   import Next.js.
 * - "className", every other prop and "ref" go to the <span>.
 */
export function Avatar({ name, src, size = "md", className, ...spanProps }: AvatarProps) {
  const hasPicture = src !== undefined && src !== "";
  return (
    <span
      aria-hidden="true"
      {...spanProps}
      className={classNames(
        baseClass,
        sizeClass[size],
        hasPicture ? pictureFrameClass : initialsClass,
        className,
      )}
      data-size={size}
    >
      {hasPicture ? <img src={src} alt="" className={pictureClass} data-slot="picture" /> : initialsOf(name)}
    </span>
  );
}
