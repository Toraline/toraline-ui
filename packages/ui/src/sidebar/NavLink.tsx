import type { ComponentProps, ElementType } from "react";
import { CountBadge } from "../count-badge/CountBadge.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";
import { defaultSidebarLabels } from "./sidebar-options.js";
import type { NavLinkLabels } from "./sidebar-options.js";

/*
 * The classes are the ones of the NavLink and the NavTree of the app Intraweb
 * (components/layout/nav-link.tsx, nav-tree.tsx). The current page is
 * selected by aria-current="page", the attribute a screen reader reads.
 */

/**
 * One row of the menu: a link or the button of an accordion. 40 pixels high,
 * with the text of Intraweb's text style "label". NavTree uses it for the
 * button of an accordion.
 */
export const navRowClass =
  "flex min-h-10 items-center gap-3 rounded-md px-3 py-2 font-heading text-sm/5 font-medium";

/** The link: quiet at rest, a light background under the pointer, the brand color on the current page. */
const linkClass = classNames(
  "group/nav-link",
  navRowClass,
  "text-secondary no-underline",
  "hover:bg-subtle hover:text-primary",
  "aria-[current=page]:bg-primary-subtle aria-[current=page]:text-brand",
  "motion-safe:transition-colors",
  focusRingClass,
);

/** The icon: 20 pixels, in the icon color, in the brand color on the current page. */
const iconClass = "size-5 shrink-0 text-icon group-aria-[current=page]/nav-link:text-icon-brand";

const labelClass = "min-w-0 flex-1 truncate";

export type NavLinkProps = Omit<ComponentProps<"a">, "href" | "children"> & {
  /** The address of the page. */
  href: string;
  /** The text of the link. */
  label: string;
  /** The icon: a component the app gives, for example an icon of "lucide-react". It is decoration: a screen reader skips it. */
  icon: IconComponent;
  /** true when the link is the current page: it has aria-current="page" and the brand color. */
  current?: boolean;
  /** The pending items of the page. A badge with the number is shown when it is more than 0. */
  badge?: number;
  /**
   * The component that renders the link. It receives "href", "className",
   * "aria-current", "onClick" and "children". When missing: "a". A Next.js
   * app gives the Link of "next/link", so a press does not load the whole page again.
   */
  linkComponent?: ElementType;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<NavLinkLabels>;
};

/**
 * One link of the menu of a desktop app, with an icon, a text and the number
 * of pending items. NavTree shows one for each app that has no pages.
 *
 * - Screen reader: the current page has aria-current="page". The badge is
 *   read as "labels.pendingCount", for example "3 pending".
 * - "className", every other prop and "ref" go to the link, the element that
 *   "linkComponent" renders.
 */
export function NavLink({
  href,
  label,
  icon: Icon,
  current = false,
  badge,
  linkComponent: LinkComponent = "a",
  labels: givenLabels,
  className,
  ...linkProps
}: NavLinkProps) {
  const labels = { ...defaultSidebarLabels, ...givenLabels };

  return (
    <LinkComponent
      {...linkProps}
      href={href}
      aria-current={current ? "page" : undefined}
      className={classNames(linkClass, className)}
    >
      <Icon aria-hidden="true" className={iconClass} />
      <span className={labelClass} data-slot="label">
        {label}
      </span>
      {badge ? <CountBadge count={badge} label={labels.pendingCount(badge)} data-slot="badge" /> : null}
    </LinkComponent>
  );
}
