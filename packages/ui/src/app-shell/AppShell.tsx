import { cloneElement, isValidElement } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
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
 *
 * The layout "mobile-first" (TOR-1374) is for an app made for phones that
 * also works on a desktop: no side menu; the top bar and BottomNav at every
 * width; the content, the top bar and the bars at the bottom in one column
 * of 640 pixels, centered, with the color of the page around it.
 */

/** The two layouts. "sidebar" is the layout of Intraweb, and the default. */
export const appShellLayouts = ["sidebar", "mobile-first"] as const;

export type AppShellLayout = (typeof appShellLayouts)[number];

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

/** Mobile-first: the root centers the column, on the color of the page. */
const mobileFirstRootClass = "flex flex-1 justify-center bg-page";

/** Mobile-first: the column of 640 pixels, with the top bar, the banner and the content. */
const mobileFirstContentClass = "flex w-full min-w-0 max-w-160 flex-col";

/**
 * Mobile-first: the space under the content, so the last item is never under
 * a bar. 88 pixels plus the safe area of the phone for BottomNav or an
 * ActionBar, 72 more for a floating button above BottomNav, 20 pixels with no bar.
 */
const mobileFirstBottomClass = {
  none: "pb-5",
  bar: "pb-[calc(var(--spacing)*22+env(safe-area-inset-bottom))]",
  barAndFloatingAction: "pb-[calc(var(--spacing)*40+env(safe-area-inset-bottom))]",
} as const;

/**
 * Mobile-first: the wrapper of each part fixed at the bottom of the window
 * (BottomNav, the floating button, ActionBar). It is fixed at the bottom, as
 * wide as the column and 0 pixels high, and its "transform" makes it the box
 * of its fixed children: they keep the width of the column on a desktop, and
 * stay at the bottom of the window.
 */
const mobileFirstFixedClass = "fixed inset-x-0 bottom-0 z-20 mx-auto h-0 w-full max-w-160 [transform:translateZ(0)]";

/** Mobile-first: the floating button is above BottomNav. */
const mobileFirstFloatingActionClass = classNames(mobileFirstFixedClass, "z-30");

function isPresent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

/** The texts of AppShell: the ones of its SkipLink. */
export type AppShellLabels = SkipLinkLabels;

export type AppShellProps = ComponentProps<"div"> & {
  /**
   * The layout. "sidebar": the side menu from 1024 pixels, the top bar and
   * the phone navigation under 1024 pixels, as in Intraweb. "mobile-first":
   * no side menu; the top bar and the phone navigation at every width, in a
   * centered column of 640 pixels. When missing: "sidebar".
   */
  layout?: AppShellLayout;
  /** The side menu, for example <Sidebar />. Shown from 1024 pixels. Ignored in the layout "mobile-first". */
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
  /**
   * Only in the layout "mobile-first": the round button of the main action, a
   * <FloatingActionButton />. Shown only with "phoneNavigation"; AppShell
   * gives it "aboveBottomNav", so it sits above BottomNav.
   */
  floatingAction?: ReactNode;
  /**
   * Only in the layout "mobile-first": the bar of actions of an inside page,
   * an <ActionBar />. An inside page gives it in the place of
   * "phoneNavigation": it is shown only when "phoneNavigation" is missing.
   * The content leaves room for it.
   */
  bottomBar?: ReactNode;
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
 * - The layout "mobile-first" has no side menu, shows the top bar and the
 *   phone navigation at every width, and puts the page in a centered column
 *   of 640 pixels. Its slots "floatingAction" and "bottomBar" hold a
 *   FloatingActionButton and an ActionBar, which keep the width of the column.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the outermost <div>, and "ref" points to it.
 */
export function AppShell({
  layout = "sidebar",
  sidebar,
  topBar,
  banner,
  phoneNavigation,
  floatingAction,
  bottomBar,
  mainId = mainContentId,
  labels,
  className,
  children,
  ...divProps
}: AppShellProps) {
  if (layout === "mobile-first") {
    return (
      <MobileFirstShell
        {...divProps}
        topBar={topBar}
        banner={banner}
        phoneNavigation={phoneNavigation}
        floatingAction={floatingAction}
        bottomBar={bottomBar}
        mainId={mainId}
        labels={labels}
        className={className}
      >
        {children}
      </MobileFirstShell>
    );
  }

  const hasPhoneNavigation = isPresent(phoneNavigation);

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

type MobileFirstShellProps = Omit<AppShellProps, "layout" | "sidebar"> & { mainId: string };

/** The layout "mobile-first": one centered column, the bars at the bottom in its width. */
function MobileFirstShell({
  topBar,
  banner,
  phoneNavigation,
  floatingAction,
  bottomBar,
  mainId,
  labels,
  className,
  children,
  ...divProps
}: MobileFirstShellProps) {
  const hasPhoneNavigation = isPresent(phoneNavigation);
  const hasFloatingAction = hasPhoneNavigation && isPresent(floatingAction);
  const hasBottomBar = !hasPhoneNavigation && isPresent(bottomBar);
  const bottomSpace = hasFloatingAction
    ? "barAndFloatingAction"
    : hasPhoneNavigation || hasBottomBar
      ? "bar"
      : "none";

  return (
    <div {...divProps} className={classNames(mobileFirstRootClass, className)} data-layout="mobile-first">
      <SkipLink href={`#${mainId}`} labels={labels} data-slot="skip-link" />
      <div className={mobileFirstContentClass} data-slot="content">
        {topBar ? (
          <div className="contents" data-slot="top-bar">
            {topBar}
          </div>
        ) : null}
        {banner}
        <main
          id={mainId}
          tabIndex={-1}
          className={classNames(mainClass, mobileFirstBottomClass[bottomSpace])}
          data-slot="main"
        >
          {children}
        </main>
        {hasPhoneNavigation ? (
          <div className={mobileFirstFixedClass} data-slot="phone-navigation">
            {phoneNavigation}
          </div>
        ) : null}
        {hasFloatingAction ? (
          <div className={mobileFirstFloatingActionClass} data-slot="floating-action">
            {withAboveBottomNav(floatingAction)}
          </div>
        ) : null}
        {hasBottomBar ? (
          <div className={mobileFirstFixedClass} data-slot="bottom-bar">
            {bottomBar}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Gives a FloatingActionButton the prop "aboveBottomNav", so it sits above BottomNav. */
function withAboveBottomNav(node: ReactNode): ReactNode {
  if (!isValidElement(node)) return node;
  return cloneElement(node as ReactElement<{ aboveBottomNav?: boolean }>, { aboveBottomNav: true });
}
