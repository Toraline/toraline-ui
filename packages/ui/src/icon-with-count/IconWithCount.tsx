import type { ComponentProps } from "react";
import { classNames } from "../shared/class-names.js";
import type { IconComponent } from "../shared/icon.js";

/**
 * What is behind the icon. The first one is the default.
 * "surface": a card or a bar. "page": the page. "inverse": a dark pill, as the current item of BottomNav.
 */
export const iconWithCountBackgrounds = ["surface", "page", "inverse"] as const;
export type IconWithCountBackground = (typeof iconWithCountBackgrounds)[number];

/** The box of the icon. The number is placed from its corner. */
const rootClass = "relative inline-flex shrink-0";

/** The icon: 24 pixels. */
const iconClass = "size-6 shrink-0";

/**
 * The number: a pill 16 pixels high and at least 16 pixels wide, so one digit
 * is a circle. It ends 7 pixels after the icon, and a longer number grows over
 * the icon: it never covers the text next to the icon or leaves the screen.
 * "bg-current" fills it with its text color, the accent color. The digits have
 * their own color in the element inside.
 */
const countClass =
  "pointer-events-none absolute -top-1 -right-[7px] flex h-4 min-w-4 items-center justify-center rounded-full bg-current px-1 text-accent ring-2";

/** The digits, all with the same width. */
const digitsClass = "font-heading text-xs/4 font-medium text-inverse tabular-nums";

/** The ring has the color of what is behind the icon, so the number stands out from it. */
const ringClass: Record<IconWithCountBackground, string> = {
  surface: "ring-(color:--bg-surface)",
  page: "ring-(color:--bg-page)",
  inverse: "ring-(color:--bg-inverse)",
};

export type IconWithCountProps = Omit<ComponentProps<"span">, "children" | "aria-hidden"> & {
  /** The icon: a component that draws an <svg> with the color of the text, for example an icon of "lucide-react". */
  icon: IconComponent;
  /** The number at the corner of the icon. With 0, only the icon shows. */
  count: number;
  /** What is behind the icon: the ring around the number has this color. When missing: "surface". */
  behind?: IconWithCountBackground;
};

/**
 * An icon with a number at its top right corner, for example the items in a
 * cart. Use it next to the text of a link, as in a tab of TabNav. An item of
 * BottomNav has it already, with "count".
 *
 * - It is decoration: a screen reader skips the icon and the number. The app
 *   writes the count in the text of the link ("Cart, 3 items").
 * - The number takes no space in the layout.
 * - "className", every other prop and "ref" go to the outermost <span>.
 */
export function IconWithCount({
  icon: Icon,
  count,
  behind = "surface",
  className,
  ...spanProps
}: IconWithCountProps) {
  return (
    <span {...spanProps} aria-hidden="true" className={classNames(rootClass, className)}>
      <Icon aria-hidden="true" className={iconClass} />
      {count > 0 ? (
        <span className={classNames(countClass, ringClass[behind])} data-slot="count">
          <span className={digitsClass} data-slot="digits">
            {count}
          </span>
        </span>
      ) : null}
    </span>
  );
}
