import type { ElementType, HTMLAttributes, MouseEventHandler, Ref } from "react";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import type { IconComponent } from "../shared/icon.js";

/*
 * The round button for the main action of a main page of a mobile-first app,
 * for example "+" to add something. It floats at the bottom right of the
 * window, above BottomNav. The look is a circle in the brand color with one
 * icon.
 */

/**
 * The circle: 56 pixels, in the brand color, with the shadow "lg", fixed at
 * 16 pixels from the right edge (from the left edge in a right-to-left page).
 * A pressed button has a smaller shadow. A disabled button has half of its
 * opacity. The focus ring is round, because the button is round.
 */
const baseClass = classNames(
  "fixed end-4 z-30 inline-flex size-14 cursor-pointer items-center justify-center rounded-full",
  "bg-primary text-inverse shadow-lg hover:bg-primary-hover active:shadow-sm",
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary",
  "motion-safe:transition-[background-color,box-shadow]",
  focusRingClass,
);

/**
 * The space under the button: 16 pixels above the safe area of the phone, or
 * 72 pixels above it when BottomNav (56 pixels high) is under the button.
 */
const bottomClass = {
  alone: "bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))]",
  aboveBottomNav: "bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))]",
} as const;

/** The icon: 24 pixels. Its wrapper has "contents", so it adds no box of its own. */
const iconClass = "size-6";

type FloatingActionButtonElement = HTMLButtonElement | HTMLAnchorElement;

export type FloatingActionButtonProps = Omit<HTMLAttributes<HTMLElement>, "children" | "aria-label" | "onClick"> & {
  /**
   * The icon: a component that draws an <svg>, for example the icon "Plus"
   * of "lucide-react". It is decoration: a screen reader skips it.
   */
  icon: IconComponent;
  /** The name of the button for a screen reader, for example "Add an item". Required: the button has no visible text. */
  "aria-label": string;
  /** The address the button goes to. With it, the button is a link. */
  href?: string;
  /** Called on a press. */
  onClick?: MouseEventHandler<HTMLElement>;
  /**
   * The component that renders the link, when the button has "href". It
   * receives "href", "className", "onClick", "aria-label" and "children".
   * When missing: "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
  /** true: the button sits above BottomNav, 72 pixels above the safe area. When missing: false (16 pixels above it). AppShell sets it in its slot "floatingAction". */
  aboveBottomNav?: boolean;
  /** The HTML attribute of a <button>: it cannot get focus and cannot be pressed. A link has no disabled state. */
  disabled?: boolean;
  /** Points to the element: the <button> or the <a>. */
  ref?: Ref<FloatingActionButtonElement>;
};

/**
 * A round button for the main action of a page, fixed at the bottom right of
 * the window.
 *
 * - With "href" it is a link (rendered by "linkComponent"); without it, a
 *   <button type="button">.
 * - "aria-label" is required, because the button shows only an icon.
 * - Keyboard: Tab moves the focus to it; Enter presses it, and Space too for a button.
 * - "className", every other prop and "ref" go to the element.
 */
export function FloatingActionButton({
  icon: Icon,
  href,
  onClick,
  linkComponent: LinkComponent = "a",
  aboveBottomNav = false,
  disabled,
  className,
  ref,
  ...elementProps
}: FloatingActionButtonProps) {
  const classes = classNames(baseClass, bottomClass[aboveBottomNav ? "aboveBottomNav" : "alone"], className);
  const icon = (
    <span className="contents" data-slot="icon">
      <Icon aria-hidden="true" className={iconClass} />
    </span>
  );

  if (href !== undefined) {
    return (
      <LinkComponent {...elementProps} ref={ref} href={href} onClick={onClick} className={classes}>
        {icon}
      </LinkComponent>
    );
  }
  return (
    <button
      {...elementProps}
      ref={ref as Ref<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {icon}
    </button>
  );
}
