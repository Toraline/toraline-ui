"use client";

import { Fragment, useState } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { IconButton } from "../icon-button/IconButton.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";
import { Tooltip } from "../tooltip/Tooltip.js";
import { NavTree } from "./NavTree.js";
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "./sidebar-icons.js";
import {
  defaultSidebarLabels,
  findActiveNavItem,
  navItemHasPending,
  navItemPrimaryHref,
} from "./sidebar-options.js";
import type { NavSection, SidebarLabels } from "./sidebar-options.js";

/*
 * The classes are the ones of the Sidebar of the app Intraweb
 * (components/layout/sidebar.tsx). The open menu is 288 pixels wide, the
 * closed menu 80. The width moves only for a person who did not ask for
 * less motion.
 */

/** The two states of the menu. The state is written on the root as data-state. */
type SidebarState = "open" | "closed";

const rootClass = classNames(
  "flex h-full flex-col border-r border-default bg-surface py-3",
  "motion-safe:transition-[width] motion-safe:duration-200",
);

/** The width of the menu in each state. */
const rootStateClass: Record<SidebarState, string> = {
  open: "w-72",
  closed: "w-20 items-center",
};

/** The top: the link to the home page and the button that opens or closes the menu. */
const headerClass = "flex items-center gap-2";

const headerStateClass: Record<SidebarState, string> = {
  open: "justify-between pr-3 pl-3",
  closed: "flex-col",
};

/** The link to the home page: the brand color on the home page. */
const homeLinkClass = classNames(
  "flex items-center rounded-lg text-primary no-underline",
  "hover:bg-subtle",
  "aria-[current=page]:bg-primary-subtle aria-[current=page]:text-brand",
  "motion-safe:transition-colors",
  focusRingClass,
);

/** Open: 48 pixels high, the logo beside the text ("label-lg"). Closed: the logo above the text ("label-sm"). */
const homeLinkStateClass: Record<SidebarState, string> = {
  open: "min-h-12 gap-3 px-2 font-heading text-base/6 font-medium",
  closed: "w-16 flex-col gap-1 py-2 font-heading text-xs/4 font-medium",
};

/** The logo: 32 pixels high in the open menu, 28 in the closed menu. */
const logoStateClass: Record<SidebarState, string> = {
  open: "h-8 text-icon-brand",
  closed: "h-7 text-icon-brand",
};

const navClass = "mt-3 flex-1 overflow-y-auto";

const navStateClass: Record<SidebarState, string> = {
  open: "px-3",
  closed: "px-2",
};

/** The closed menu: one list for each section, with a line between two lists, 6 pixels apart. */
const closedItemsClass = "flex flex-col items-center gap-1.5";

/** The icons of one section of the closed menu, 6 pixels apart. */
const closedSectionClass = "flex flex-col items-center gap-1.5";

/** The line between two sections of the closed menu: an <hr>, 32 pixels wide. */
const separatorClass = "my-1.5 w-8 border-t border-default";

/** An icon of the closed menu: a square of 48 pixels, the brand colors on the current app. */
const closedLinkClass = classNames(
  "relative flex size-12 items-center justify-center rounded-lg text-icon no-underline",
  "hover:bg-subtle hover:text-icon-strong",
  "aria-[current=page]:bg-primary-subtle aria-[current=page]:text-icon-brand",
  "motion-safe:transition-colors",
  focusRingClass,
);

const closedIconClass = "size-6";

/** The mark at the left edge of the current app, in the closed menu. */
const closedCurrentMarkClass = "absolute inset-y-2 -left-2 w-[3px] rounded-r-full bg-primary";

/** The dot of an app with pending items, in the closed menu: a dot of 8 pixels with a halo of 2 pixels in the surface color. */
const closedPendingClass =
  "absolute top-2 right-2 flex size-3 items-center justify-center rounded-full bg-surface";

const closedPendingDotClass = "size-2 rounded-full bg-data-warning";

/** The bottom: what the app puts under the menu, above a line. */
const footerClass = "mt-2 flex flex-col gap-1 border-t border-default pt-3";

const footerStateClass: Record<SidebarState, string> = {
  open: "px-3",
  closed: "items-center px-2",
};

export type SidebarProps = Omit<ComponentProps<"div">, "children"> & {
  /** The sections of the menu, each with its apps. */
  sections: readonly NavSection[];
  /**
   * The path of the page the person is on, for example "/orders/12". The
   * link of that page has aria-current="page". A Next.js app gives the result
   * of usePathname().
   */
  currentPath: string;
  /**
   * The component that renders each link. It receives "href", "className",
   * "aria-current", "aria-label" and "children". When missing: "a". A Next.js
   * app gives the Link of "next/link", so a press does not load the whole page again.
   */
  linkComponent?: ElementType;
  /**
   * true when the menu is open, when the app holds the state (controlled).
   * Give it together with "onOpenChange".
   */
  open?: boolean;
  /** Called with the new state when a person presses the button that opens or closes the menu. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the menu starts open, when the component holds the state
   * (uncontrolled). When missing: true. An app that remembers the choice, or
   * that opens the menu only on a wide screen, gives "open" and "onOpenChange" instead.
   */
  defaultOpen?: boolean;
  /** The logo, shown in the link to the home page: a component that draws an <svg> with the color of the text. */
  logo?: IconComponent;
  /** The address of the home page. When missing: "/". */
  homeHref?: string;
  /**
   * What the app puts at the bottom of the menu: for example the user and a
   * button that installs the app. A function receives whether the menu is
   * open, so the app can show less while it is closed.
   */
  footer?: ReactNode | ((open: boolean) => ReactNode);
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<SidebarLabels>;
};

/**
 * The side menu of a desktop app. Open, it is 288 pixels wide and shows the
 * link to the home page, the sections with their apps and pages (NavTree),
 * and the footer. Closed, it is 80 pixels wide and shows only the icons; each
 * icon links to the first page of its app and has a tooltip with its name.
 *
 * - Two ways to hold the state. Uncontrolled: the component holds it, and
 *   "defaultOpen" says how it starts. Controlled: the app gives "open" and
 *   "onOpenChange", and stores the choice itself. The app also decides where
 *   the menu is shown: Intraweb shows it from 1024 pixels, open from 1280.
 * - Keyboard: Tab goes through the home link, the toggle button, the links
 *   and the footer. Enter or Space on the toggle button opens or closes the menu.
 * - Screen reader: the toggle button has aria-expanded. The links are in a
 *   navigation region named "labels.navigation". In the closed menu, the
 *   sections are separated by a separator named after the section, and an
 *   app with pending items is named "labels.withPending" after its name.
 * - "className", every other prop and "ref" go to the outermost <div>, which
 *   has data-state="open" or "closed".
 */
export function Sidebar({
  sections,
  currentPath,
  linkComponent: LinkComponent = "a",
  open,
  onOpenChange,
  defaultOpen = true,
  logo: Logo,
  homeHref = "/",
  footer,
  labels: givenLabels,
  className,
  ...divProps
}: SidebarProps) {
  const labels = { ...defaultSidebarLabels, ...givenLabels };
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = open ?? ownOpen;
  const state: SidebarState = isOpen ? "open" : "closed";
  const toggleLabel = isOpen ? labels.closeMenu : labels.openMenu;
  const homeCurrent = currentPath === homeHref;

  const toggle = () => {
    setOwnOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <div
      {...divProps}
      className={classNames(rootClass, rootStateClass[state], className)}
      data-state={state}
    >
      <div className={classNames(headerClass, headerStateClass[state])} data-slot="header">
        <LinkComponent
          href={homeHref}
          aria-current={homeCurrent ? "page" : undefined}
          className={classNames(homeLinkClass, homeLinkStateClass[state])}
          data-slot="home-link"
        >
          {Logo ? <Logo aria-hidden="true" className={logoStateClass[state]} /> : null}
          {labels.home}
        </LinkComponent>
        <Tooltip label={toggleLabel}>
          <IconButton
            icon={isOpen ? PanelLeftCloseIcon : PanelLeftOpenIcon}
            size="sm"
            aria-label={toggleLabel}
            aria-expanded={isOpen}
            onClick={toggle}
            data-slot="toggle"
          />
        </Tooltip>
      </div>

      <nav
        aria-label={labels.navigation}
        className={classNames(navClass, navStateClass[state])}
        data-slot="nav"
      >
        {isOpen ? (
          <NavTree
            sections={sections}
            currentPath={currentPath}
            linkComponent={LinkComponent}
            labels={labels}
          />
        ) : (
          <ClosedItems
            sections={sections}
            currentPath={currentPath}
            linkComponent={LinkComponent}
            labels={labels}
          />
        )}
      </nav>

      {footer === undefined ? null : (
        <div className={classNames(footerClass, footerStateClass[state])} data-slot="footer">
          {typeof footer === "function" ? footer(isOpen) : footer}
        </div>
      )}
    </div>
  );
}

type ClosedItemsProps = {
  sections: readonly NavSection[];
  currentPath: string;
  linkComponent: ElementType;
  labels: SidebarLabels;
};

/**
 * The closed menu: the icon of each app, with a tooltip. Each section is one
 * list, and a line named after the section comes before the second list and
 * the next ones. (A separator inside one list is not allowed in a <ul>.)
 */
function ClosedItems({ sections, currentPath, linkComponent: LinkComponent, labels }: ClosedItemsProps) {
  const activeId = findActiveNavItem(sections, currentPath)?.id;

  return (
    <div className={closedItemsClass} data-slot="closed-items">
      {sections.map((section, index) => (
        <Fragment key={section.id}>
          {index > 0 ? (
            <hr aria-label={section.label} className={separatorClass} data-slot="separator" />
          ) : null}
          <ul className={closedSectionClass} data-slot="closed-section">
            {section.items.map((item) => {
              const current = item.id === activeId;
              const pending = navItemHasPending(item);
              const Icon = item.icon;
              return (
                <li key={item.id} data-slot="closed-item">
                  <Tooltip label={item.label}>
                    <LinkComponent
                      href={navItemPrimaryHref(item)}
                      aria-label={pending ? `${item.label}, ${labels.withPending}` : item.label}
                      aria-current={current ? "page" : undefined}
                      className={closedLinkClass}
                      data-slot="closed-link"
                    >
                      {current ? (
                        <span aria-hidden="true" className={closedCurrentMarkClass} data-slot="current-mark" />
                      ) : null}
                      <Icon aria-hidden="true" className={closedIconClass} />
                      {pending ? (
                        <span aria-hidden="true" className={closedPendingClass} data-slot="pending">
                          <span className={closedPendingDotClass} />
                        </span>
                      ) : null}
                    </LinkComponent>
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}
