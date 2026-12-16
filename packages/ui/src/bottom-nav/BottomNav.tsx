import type { ComponentProps, ElementType } from "react";
import { classNames } from "../shared/class-names.js";
import { isCurrentRoute } from "../shared/current-route.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";

/*
 * The menu fixed at the bottom of a phone that opens the 3 to 5 main pages
 * of a mobile-first app. Every item shows its icon, and the current item
 * shows its icon and its name in a dark pill. The app Intraweb keeps its own
 * bottom bar.
 */

/** The bar: fixed at the bottom, 56 pixels high, with the safe area of the phone under it. */
const rootClass = classNames(
  "fixed inset-x-0 bottom-0 z-20 border-t border-default bg-surface",
  "pb-[env(safe-area-inset-bottom)]",
);

/** The list: the items side by side, spread over the width, in the direction of the document. */
const listClass = "flex h-14 items-center justify-around px-2";

/**
 * One link: at least 44 by 44 pixels, round. The icon follows the theme and
 * is stronger under the pointer; a pressed item gets a light background.
 */
const itemClass = classNames(
  "flex min-h-11 min-w-11 items-center justify-center rounded-full text-icon no-underline",
  "hover:text-icon-strong active:bg-muted",
  "motion-safe:transition-colors",
  focusRingClass,
);

/** The current link: the pill holds the icon and the name, so the link keeps the colors of the pill. */
const currentItemClass = "text-inverse hover:text-inverse active:bg-transparent";

/** The pill of the current item: dark, 40 pixels high, with the icon and the name. */
const pillClass = "flex h-10 items-center gap-2 rounded-full bg-inverse px-4 text-inverse";

const iconClass = "size-6 shrink-0";

/** The name in the pill: ends with "…" past 120 pixels. */
const labelClass = "max-w-30 truncate font-heading text-xs/4 font-medium";

export type BottomNavItem = {
  /** The name of the page. Shown in the pill of the current item, and read by a screen reader for every item. */
  label: string;
  /** The address of the page. Unique in the menu: it is also the key of the item for React. */
  href: string;
  /**
   * true: the item is current only on its own page. When missing or false, it
   * is also current on every page under it ("/library" is current on
   * "/library/shelf/3"), as in TabNav.
   */
  exact?: boolean;
  /** The icon: a component that draws an <svg> with the color of the text. */
  icon: IconComponent;
};

export type BottomNavProps = Omit<ComponentProps<"nav">, "children" | "aria-label"> & {
  /** The 3 to 5 items, in their order. */
  items: readonly BottomNavItem[];
  /**
   * The path of the page the person is on, for example "/library/shelf/3".
   * The item of that route, or of a route above it, is current: it has
   * aria-current="page" and the pill. A Next.js app gives the result of usePathname().
   */
  currentPath?: string;
  /** The name of the <nav> for a screen reader, for example "Main menu". */
  "aria-label": string;
  /**
   * The component that renders each link. It receives "href", "className",
   * "aria-current", "data-slot" and "children". When missing: "a". A Next.js
   * app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
};

/**
 * The bottom menu of a phone: a <nav> with a list of 3 to 5 links.
 *
 * - The current item (the item of "currentPath", or of a route above it, as
 *   in TabNav) shows its icon and its
 *   name in a pill and has aria-current="page". The other items show only
 *   the icon; their name is hidden on the screen and read by a screen reader.
 * - Fixed at the bottom of the window, above the safe area of the phone.
 *   AppShell puts it in its slot "phoneNavigation".
 * - Keyboard: Tab goes through the links; Enter follows one.
 * - "className", every other prop and "ref" go to the <nav>.
 */
export function BottomNav({
  items,
  currentPath,
  linkComponent: LinkComponent = "a",
  className,
  ...navProps
}: BottomNavProps) {
  return (
    <nav {...navProps} className={classNames(rootClass, className)}>
      <ul data-slot="list" className={listClass}>
        {items.map((item) => {
          const isCurrent = currentPath !== undefined && isCurrentRoute(item, currentPath);
          const Icon = item.icon;
          const icon = (
            <span data-slot="icon" className="contents">
              <Icon aria-hidden="true" className={iconClass} />
            </span>
          );
          return (
            <li key={item.href} className="flex">
              <LinkComponent
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                data-slot="item"
                className={classNames(itemClass, isCurrent && currentItemClass)}
              >
                {isCurrent ? (
                  <span data-slot="pill" className={pillClass}>
                    {icon}
                    <span data-slot="label" className={labelClass}>
                      {item.label}
                    </span>
                  </span>
                ) : (
                  <>
                    {icon}
                    <span data-slot="label" className="sr-only">
                      {item.label}
                    </span>
                  </>
                )}
              </LinkComponent>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
