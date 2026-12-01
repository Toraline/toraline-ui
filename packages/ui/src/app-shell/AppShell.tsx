import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";
import { SkipLink } from "../skip-link/SkipLink.js";
import { mainContentId } from "../skip-link/skip-link-options.js";
import type { SkipLinkLabels } from "../skip-link/skip-link-options.js";

/*
 * The classes are the ones of the AppShell of the app Intraweb
 * (components/layout/app-shell.tsx). From 1024 pixels ("lg"): the side menu
 * at the left, as high as the window and fixed while the page scrolls, and the
 * content at its right. Under 1024 pixels: the top bar, the content, and the
 * navigation of a phone (a bar at the bottom and a drawer), which the app gives.
 */

/** The root fills its parent: Intraweb's <body> is a flex column as high as the page. */
const rootClass = "flex flex-1";

/** The side menu: shown from 1024 pixels, as high as the window, fixed at the top while the page scrolls. */
const sidebarClass = "sticky top-0 hidden h-screen shrink-0 lg:flex";

/** The column at the right of the menu: the top bar, the banner, the content and the phone navigation. */
const contentClass = "flex min-w-0 flex-1 flex-col";

/**
 * The top bar: hidden from 1024 pixels. The wrapper has no box of its own
 * ("contents"), so the bar stays at the top of the column while the page scrolls.
 */
const topBarClass = "contents lg:hidden";

/** The content: 16 pixels at the sides and at the top, 24 from the breakpoint "md". The focus from the skip link shows no outline. */
const mainClass = "flex w-full flex-1 flex-col gap-4 px-4 pt-4 focus:outline-none md:px-6 md:pt-5";

/** The space under the content: 88 pixels plus the safe area of the phone for the bar at the bottom, 20 pixels from 1024 pixels. */
const mainBottomClass: Record<"phone" | "desktop", string> = {
  phone: "pb-[calc(var(--spacing)*22+env(safe-area-inset-bottom))] lg:pb-5",
  desktop: "pb-5",
};

/** The navigation of a phone: hidden from 1024 pixels. */
const phoneNavigationClass = "lg:hidden";

/** The texts of AppShell: the ones of its SkipLink. */
export type AppShellLabels = SkipLinkLabels;

export type AppShellProps = ComponentProps<"div"> & {
  /** The side menu, for example <Sidebar />. Shown from 1024 pixels. */
  sidebar?: ReactNode;
  /** The bar at the top of a small screen, for example <TopBar />. Hidden from 1024 pixels. */
  topBar?: ReactNode;
  /** A band between the top bar and the content, for example <OfflineBanner />. Shown at every width. */
  banner?: ReactNode;
  /**
   * The navigation of a phone, which the app gives: a bar at the bottom of
   * the screen and a drawer with every app. Hidden from 1024 pixels. With it,
   * the content leaves 88 pixels under itself for the bar.
   */
  phoneNavigation?: ReactNode;
  /** The id of the <main> element, the target of the skip link. When missing: "main-content". */
  mainId?: string;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<AppShellLabels>;
  /** The content of the page, inside the <main> element. */
  children?: ReactNode;
};

/**
 * The frame of a page of an app, after the person signed in: the skip link,
 * the side menu, the top bar, a banner, the content and the navigation of a
 * phone. Each part is an element the app gives; the shell places them and
 * says at which widths each one is shown.
 *
 * - The skip link is the first element: the first Tab of the page focuses
 *   it, and a press on it moves the focus to the <main> element, which has
 *   the id "mainId" and tabIndex={-1}.
 * - The side menu is shown from 1024 pixels. The top bar and the phone
 *   navigation are shown under 1024 pixels. The app decides the rest: whether
 *   the menu starts open, and where it stores the choice.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the outermost <div>, and "ref" points to it.
 */
export function AppShell({
  sidebar,
  topBar,
  banner,
  phoneNavigation,
  mainId = mainContentId,
  labels,
  className,
  children,
  ...divProps
}: AppShellProps) {
  const hasPhoneNavigation = phoneNavigation !== undefined && phoneNavigation !== null && phoneNavigation !== false;

  return (
    <div {...divProps} className={classNames(rootClass, className)}>
      <SkipLink href={`#${mainId}`} labels={labels} data-slot="skip-link" />
      {sidebar ? (
        <div className={sidebarClass} data-slot="sidebar">
          {sidebar}
        </div>
      ) : null}
      <div className={contentClass} data-slot="content">
        {topBar ? (
          <div className={topBarClass} data-slot="top-bar">
            {topBar}
          </div>
        ) : null}
        {banner}
        <main
          id={mainId}
          tabIndex={-1}
          className={classNames(mainClass, mainBottomClass[hasPhoneNavigation ? "phone" : "desktop"])}
          data-slot="main"
        >
          {children}
        </main>
        {hasPhoneNavigation ? (
          <div className={phoneNavigationClass} data-slot="phone-navigation">
            {phoneNavigation}
          </div>
        ) : null}
      </div>
    </div>
  );
}
