import type { ComponentProps, ElementType, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";

/*
 * The classes are the ones of the TopBar of the app Intraweb
 * (components/layout/top-bar.tsx): a bar of 56 pixels that stays at the top
 * of the window, with the names of the current module and page, and the
 * actions at the right. Intraweb shows it only under 1024 pixels ("lg:hidden")
 * through AppShell; the bar itself has no breakpoint class, so the catalog
 * shows it at any width.
 *
 * A mobile-first app also uses it with a button at the left ("leading"), for
 * a main page, or with a back arrow ("back"), for a page opened from another.
 */
const rootClass = "sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-default bg-surface pr-2 pl-4";

/** With a button or a back arrow at the left, the bar has 8 pixels at its left, the same as at its right. */
const rootWithStartClass = "pl-2";

/** The two names, each cut with three dots when too long. With no name it is an empty space that keeps the actions at the right. */
const titlesClass = "min-w-0 flex-1";

/** The name of the module: the values of Intraweb's text style "caption-overline". */
const moduleClass = "truncate font-heading text-xs/4 font-medium tracking-[0.05em] text-tertiary uppercase";

/** The name of the page: the values of Intraweb's text style "label-lg". */
const pageClass = "truncate font-heading text-base/6 font-medium text-primary";

/** The slot at the left. */
const leadingClass = "flex shrink-0 items-center";

/** The buttons at the right, in a row with 4 pixels between them, as the brief says. */
const actionsClass = "flex shrink-0 items-center gap-1";

/** The back arrow: the look of a ghost IconButton of the size "md", a square of 40 pixels. */
const backClass = classNames(
  "inline-flex size-10 shrink-0 items-center justify-center rounded-md text-icon",
  "hover:bg-muted hover:text-icon-strong motion-safe:transition-colors",
  focusRingClass,
);

/** The arrow points the other way in a right-to-left page. */
const backIconClass = "size-5 rtl:rotate-180";

/** The back arrow of an inside page: a link or a button. */
export type TopBarBack =
  | {
      /** The name of the arrow for a screen reader, for example "Back to Library". Required: the arrow has no visible text. */
      label: string;
      /** The address of the page before. With it, the arrow is a link. */
      href: string;
      /** Called on a press, before the link is followed. */
      onClick?: () => void;
    }
  | {
      /** The name of the arrow for a screen reader, for example "Back to Library". Required: the arrow has no visible text. */
      label: string;
      href?: undefined;
      /** Called on a press. With no "href", the arrow is a <button>. */
      onClick: () => void;
    };

export type TopBarProps = Omit<ComponentProps<"header">, "children"> & {
  /** The name of the current module, in small capital letters above the name of the page. It is not shown when it is the same text as "pageLabel". */
  moduleLabel?: string;
  /** The name of the current page. A main page of a mobile-first app can leave it out and show only the buttons. */
  pageLabel?: string;
  /** What the app puts at the right, for example the bell of the notifications and the picture of the person. */
  action?: ReactNode;
  /** What the app puts at the left, for example a button that opens a panel. Not shown when "back" is given. */
  leading?: ReactNode;
  /** The back arrow at the left of an inside page, a link ("href") or a button ("onClick"). */
  back?: TopBarBack;
  /**
   * The component that renders the link of "back", when it has "href". It
   * receives "href", "className", "aria-label" and "children". When missing:
   * "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
};

/** The arrow of "back". The shape is the icon "chevron-left" of Lucide (https://lucide.dev, ISC license). */
function BackIcon() {
  return (
    <svg
      className={backIconClass}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function BackArrow({ back, linkComponent: LinkComponent }: { back: TopBarBack; linkComponent: ElementType }) {
  if (back.href !== undefined) {
    return (
      <LinkComponent href={back.href} onClick={back.onClick} aria-label={back.label} className={backClass} data-slot="back">
        <BackIcon />
      </LinkComponent>
    );
  }
  return (
    <button type="button" onClick={back.onClick} aria-label={back.label} className={backClass} data-slot="back">
      <BackIcon />
    </button>
  );
}

/**
 * The bar at the top of a page: the names of the current module and page, and
 * the actions of the app at the right. On a desktop screen with a side menu,
 * AppShell hides it from 1024 pixels.
 *
 * A mobile-first app uses it in two more forms:
 * - A main page: a button at the left ("leading") and the actions at the
 *   right, with or without a name.
 * - An inside page: a back arrow at the left ("back"), the name of the page,
 *   and the actions at the right, for example the three dots of ActionMenu.
 *
 * - It is a <header>, 56 pixels high, that stays at the top while the page scrolls.
 * - The texts are cut with three dots when the bar is too narrow.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <header>, and "ref" points to it.
 */
export function TopBar({
  moduleLabel,
  pageLabel,
  action,
  leading,
  back,
  linkComponent = "a",
  className,
  ...headerProps
}: TopBarProps) {
  const hasLeading = leading !== undefined && leading !== null && leading !== false;
  const hasStart = back !== undefined || hasLeading;
  const hasAction = action !== undefined && action !== null && action !== false;

  return (
    <header {...headerProps} className={classNames(rootClass, hasStart && rootWithStartClass, className)}>
      {back !== undefined ? (
        <BackArrow back={back} linkComponent={linkComponent} />
      ) : hasLeading ? (
        <div className={leadingClass} data-slot="leading">
          {leading}
        </div>
      ) : null}
      <div className={titlesClass} data-slot="titles">
        {moduleLabel && moduleLabel !== pageLabel ? (
          <p className={moduleClass} data-slot="module">
            {moduleLabel}
          </p>
        ) : null}
        {pageLabel ? (
          <p className={pageClass} data-slot="page">
            {pageLabel}
          </p>
        ) : null}
      </div>
      {hasAction ? (
        <div className={actionsClass} data-slot="actions">
          {action}
        </div>
      ) : null}
    </header>
  );
}
