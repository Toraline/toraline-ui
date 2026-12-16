"use client";

import { useId, useState } from "react";
import type { ComponentProps, ElementType } from "react";
import { CountBadge } from "../count-badge/CountBadge.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import { NavLink, navRowClass } from "./NavLink.js";
import { ChevronDownIcon } from "./sidebar-icons.js";
import {
  defaultSidebarLabels,
  findActiveNavItem,
  isNavPathActive,
  navItemHasPending,
} from "./sidebar-options.js";
import type { NavItem, NavSection, NavTreeLabels } from "./sidebar-options.js";

/*
 * The classes are the ones of the NavTree of the app Intraweb
 * (components/layout/nav-tree.tsx). The current page is selected by
 * aria-current="page", the accordion of the current app by
 * aria-current="true", and an open accordion by aria-expanded="true".
 */

/** The sections, 20 pixels apart. */
const rootClass = "space-y-5";

/** The title of a section: the values of Intraweb's text style "caption-overline". */
const headingClass =
  "px-3 pb-1.5 font-heading text-xs/4 font-medium tracking-[0.05em] text-tertiary uppercase";

const itemsClass = "space-y-0.5";

/** The button of an accordion: a row like a link. The app of the current page has the brand color and no background under the pointer. */
const accordionButtonClass = classNames(
  "group/nav-item",
  navRowClass,
  "w-full text-left text-secondary",
  "hover:bg-subtle hover:text-primary",
  "aria-[current=true]:text-brand aria-[current=true]:hover:bg-transparent",
  "motion-safe:transition-colors",
  focusRingClass,
);

const accordionIconClass =
  "size-5 shrink-0 text-icon group-aria-[current=true]/nav-item:text-icon-brand";

const labelClass = "min-w-0 flex-1 truncate";

/** The dot on a closed accordion that has a page with pending items. */
const pendingDotClass = "size-2 shrink-0 rounded-full bg-data-warning";

/** The arrow of the accordion. It is turned upside down while the accordion is open. */
const chevronClass =
  "size-4 shrink-0 text-icon motion-safe:transition-transform group-aria-expanded/nav-item:rotate-180";

/** The pages of an open accordion: a guide line at the left, 22 pixels from the edge. */
const pagesClass = "relative mt-0.5 mb-1 ml-5.5 space-y-0.5 border-l border-default pl-3";

const pageClass = "relative";

/** The mark on the guide line, next to the current page. */
const currentMarkClass = "absolute inset-y-1.5 -left-[13.5px] w-0.5 rounded-full bg-primary";

/** The link of a page: 36 pixels high, small text, the brand color and a medium weight on the current page. */
const pageLinkClass = classNames(
  "flex min-h-9 items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-secondary no-underline",
  "hover:bg-subtle hover:text-primary",
  "aria-[current=page]:bg-primary-subtle aria-[current=page]:font-medium aria-[current=page]:text-brand",
  "motion-safe:transition-colors",
  focusRingClass,
);

export type NavTreeProps = Omit<ComponentProps<"div">, "children"> & {
  /** The sections of the menu, each with its apps. */
  sections: readonly NavSection[];
  /**
   * The path of the page the person is on, for example "/orders/12". The
   * link of that page has aria-current="page", and the accordion of its app
   * starts open. A Next.js app gives the result of usePathname().
   */
  currentPath: string;
  /**
   * The component that renders each link. It receives "href", "className",
   * "aria-current", "onClick" and "children". When missing: "a". A Next.js
   * app gives the Link of "next/link", so a press does not load the whole page again.
   */
  linkComponent?: ElementType;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<NavTreeLabels>;
  /** Called after a press on a link. A drawer that holds the tree closes with it. */
  onNavigate?: () => void;
};

/**
 * The sections of the menu of a desktop app, each with a title and its apps.
 * An app with pages is an accordion: a button that shows or hides the links
 * of its pages. An app without pages is a link (NavLink). The Sidebar shows
 * it while the menu is open; a drawer can show it on a small screen.
 *
 * - The accordion of the app of the current page starts open. When the
 *   current path moves to another app, that app's accordion opens too. The
 *   accordions a person closed stay closed.
 * - Keyboard: Tab goes through the buttons and the links. Enter or Space on
 *   a button opens or closes its accordion.
 * - Screen reader: each section is a region named by its title (an <h2>). A
 *   button has aria-expanded, and aria-current="true" when its app is the app
 *   of the current page. The link of the current page has aria-current="page".
 *   A closed accordion with a page that has pending items shows a dot, read
 *   as "labels.withPending".
 * - "className", every other prop and "ref" go to the outermost <div>.
 */
export function NavTree({
  sections,
  currentPath,
  linkComponent = "a",
  labels: givenLabels,
  onNavigate,
  className,
  ...divProps
}: NavTreeProps) {
  const baseId = useId();
  const labels = { ...defaultSidebarLabels, ...givenLabels };
  const activeId = findActiveNavItem(sections, currentPath)?.id;

  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set(activeId === undefined ? [] : [activeId]),
  );
  // The accordion of the current app opens when the current app changes.
  const [openedFor, setOpenedFor] = useState(activeId);
  if (activeId !== openedFor) {
    setOpenedFor(activeId);
    if (activeId !== undefined && !openIds.has(activeId)) {
      setOpenIds(new Set([...openIds, activeId]));
    }
  }

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      {sections.map((section) => {
        const headingId = `${baseId}-section-${toIdPart(section.id)}`;
        return (
          <section key={section.id} aria-labelledby={headingId} data-slot="section">
            <h2 id={headingId} className={headingClass} data-slot="heading">
              {section.label}
            </h2>
            <ul className={itemsClass} data-slot="items">
              {section.items.map((item) => (
                <li key={item.id} data-slot="item">
                  <NavTreeItem
                    item={item}
                    current={item.id === activeId}
                    expanded={openIds.has(item.id)}
                    groupId={`${baseId}-pages-${toIdPart(item.id)}`}
                    onToggle={() => toggle(item.id)}
                    currentPath={currentPath}
                    linkComponent={linkComponent}
                    labels={labels}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** The part of an id that comes from the app: letters, digits and dashes only. */
const toIdPart = (value: string) => value.replace(/\W+/g, "-");

type NavTreeItemProps = {
  item: NavItem;
  current: boolean;
  expanded: boolean;
  groupId: string;
  onToggle: () => void;
  currentPath: string;
  linkComponent: ElementType;
  labels: NavTreeLabels;
  onNavigate?: () => void;
};

function NavTreeItem({
  item,
  current,
  expanded,
  groupId,
  onToggle,
  currentPath,
  linkComponent: LinkComponent,
  labels,
  onNavigate,
}: NavTreeItemProps) {
  const Icon = item.icon;

  if (item.children === undefined || item.children.length === 0) {
    return (
      <NavLink
        href={item.href}
        label={item.label}
        icon={Icon}
        current={current}
        linkComponent={LinkComponent}
        labels={labels}
        onClick={onNavigate}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? groupId : undefined}
        aria-current={current ? "true" : undefined}
        onClick={onToggle}
        className={accordionButtonClass}
        data-slot="accordion-button"
      >
        <Icon aria-hidden="true" className={accordionIconClass} />
        <span className={labelClass} data-slot="label">
          {item.label}
        </span>
        {!expanded && navItemHasPending(item) ? (
          <span className={pendingDotClass} data-slot="pending">
            <span className="sr-only">{labels.withPending}</span>
          </span>
        ) : null}
        <ChevronDownIcon className={chevronClass} />
      </button>
      {expanded ? (
        <ul id={groupId} className={pagesClass} data-slot="pages">
          {item.children.map((child) => {
            const childCurrent = isNavPathActive(currentPath, child.href);
            return (
              <li key={child.href} className={pageClass} data-slot="page">
                {childCurrent ? (
                  <span aria-hidden="true" className={currentMarkClass} data-slot="current-mark" />
                ) : null}
                <LinkComponent
                  href={child.href}
                  onClick={onNavigate}
                  aria-current={childCurrent ? "page" : undefined}
                  className={pageLinkClass}
                  data-slot="page-link"
                >
                  <span className={labelClass} data-slot="label">
                    {child.label}
                  </span>
                  {child.badge ? (
                    <CountBadge
                      count={child.badge}
                      label={labels.pendingCount(child.badge)}
                      data-slot="badge"
                    />
                  ) : null}
                </LinkComponent>
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}
