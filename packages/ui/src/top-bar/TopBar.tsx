import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the TopBar of the app Intraweb
 * (components/layout/top-bar.tsx): a bar of 56 pixels that stays at the top
 * of the window, with the names of the current module and page, and the
 * actions at the right. Intraweb shows it only under 1024 pixels ("lg:hidden")
 * through AppShell; the bar itself has no breakpoint class, so the catalog
 * shows it at any width.
 */
const rootClass =
  "sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-default bg-surface pr-2 pl-4";

/** The two names, each cut with three dots when too long. */
const titlesClass = "min-w-0 flex-1";

/** The name of the module: the values of Intraweb's text style "caption-overline". */
const moduleClass = "truncate font-heading text-xs/4 font-medium tracking-[0.05em] text-tertiary uppercase";

/** The name of the page: the values of Intraweb's text style "label-lg". */
const pageClass = "truncate font-heading text-base/6 font-medium text-primary";

export type TopBarProps = Omit<ComponentProps<"header">, "children"> & {
  /** The name of the current module, in small capital letters above the name of the page. It is not shown when it is the same text as "pageLabel". */
  moduleLabel?: string;
  /** The name of the current page. */
  pageLabel: string;
  /** What the app puts at the right, for example the bell of the notifications. */
  action?: ReactNode;
};

/**
 * The bar at the top of a page on a small screen: the names of the current
 * module and page, and the actions of the app at the right. On a desktop
 * screen the side menu takes its place, so AppShell hides it from 1024 pixels.
 *
 * - It is a <header>, 56 pixels high, that stays at the top while the page scrolls.
 * - The texts are cut with three dots when the bar is too narrow.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <header>, and "ref" points to it.
 */
export function TopBar({ moduleLabel, pageLabel, action, className, ...headerProps }: TopBarProps) {
  return (
    <header {...headerProps} className={classNames(rootClass, className)}>
      <div className={titlesClass} data-slot="titles">
        {moduleLabel && moduleLabel !== pageLabel ? (
          <p className={moduleClass} data-slot="module">
            {moduleLabel}
          </p>
        ) : null}
        <p className={pageClass} data-slot="page">
          {pageLabel}
        </p>
      </div>
      {action}
    </header>
  );
}
