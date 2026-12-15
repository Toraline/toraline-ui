import { Children } from "react";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../shared/class-names.js";

/*
 * A bar fixed at the bottom of an inside page of a mobile-first app, with one
 * or two actions, for example "Add items". The page scrolls behind it. The
 * look is the one of the Curiodeca design.
 */

/** The most actions the bar is made for. */
export const ACTION_BAR_MAX_ACTIONS = 2;

/**
 * The bar: fixed at the bottom, on the surface color with a line at the top,
 * 16 pixels at the sides, 12 pixels above the buttons and 12 pixels under
 * them plus the safe area of the phone. One child is as wide as the bar; two
 * children share the width in halves, 8 pixels apart.
 */
const rootClass = classNames(
  "fixed inset-x-0 bottom-0 z-20 border-t border-default bg-surface",
  "px-4 pt-3 pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))]",
  "grid auto-cols-fr grid-flow-col gap-2",
);

export type ActionBarProps = Omit<ComponentProps<"div">, "children"> & {
  /** One or two Buttons of the library. With more, the bar warns in the console. */
  children: ReactNode;
  /** The name of the group for a screen reader, for example "Actions of the list". */
  "aria-label"?: string;
};

/**
 * A bar of one or two actions, fixed at the bottom of the window.
 *
 * - A <div> with role="group". The buttons are its children.
 * - Inside the slot "bottomBar" of AppShell, AppShell keeps it in the width
 *   of the content column and leaves room under the content, so the last
 *   item is never hidden. Outside AppShell it is as wide as the window.
 * - "className", every other prop and "ref" go to the <div>.
 */
export function ActionBar({ children, className, ...divProps }: ActionBarProps) {
  const count = Children.toArray(children).length;
  if (count > ACTION_BAR_MAX_ACTIONS) {
    console.warn(`ActionBar: give 1 or ${ACTION_BAR_MAX_ACTIONS} actions; it received ${count}.`);
  }

  return (
    <div role="group" {...divProps} className={classNames(rootClass, className)}>
      {children}
    </div>
  );
}
