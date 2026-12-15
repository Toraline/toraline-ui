"use client";

import { useEffect, useId, useRef } from "react";
import type { ComponentProps, PointerEvent, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { classNames } from "../shared/class-names.js";
import { mergeRefs } from "../shared/merge-refs.js";
import { OverlayHeader } from "../shared/overlay/OverlayHeader.js";
import { useIsClient } from "../shared/overlay/use-is-client.js";
import {
  OVERLAY_PANEL_ATTRIBUTE,
  useOverlayLayer,
  useOverlayToken,
} from "../shared/overlay/use-overlay-layer.js";

/*
 * Sheet uses the overlay code of Modal and Drawer (shared/overlay). On a
 * phone it rises from the bottom of the screen, as wide as the screen, with
 * round corners at the top and a handle. From the breakpoint "md" of Tailwind
 * CSS (768 pixels) it is a dialog in the middle of the screen.
 */

/** The dark layer over the page. The sheet is at its bottom on a phone, and in its middle from "md". */
const backdropClass =
  "fixed inset-0 z-50 flex items-end justify-center bg-overlay md:items-center md:p-8";

/**
 * The panel. At most 92% of the height of the screen: the header and the
 * footer stay in place and the body scrolls. It slides up when it opens; with
 * reduced motion it shows with no movement. It shows no outline when it has
 * the focus itself: the focus is on it only right after it opens.
 */
const panelClass = classNames(
  "relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-surface shadow-2xl focus:outline-none md:max-w-lg md:rounded-xl",
  "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
  "motion-safe:starting:translate-y-full md:motion-safe:starting:translate-y-0",
);

/**
 * The area of the handle: 24 pixels high and as wide as the panel, so a
 * finger finds it easily. The browser does not scroll the page on it
 * ("touch-none"), so a swipe down moves the sheet. Shown only on a phone.
 */
const handleAreaClass = "flex shrink-0 cursor-grab touch-none justify-center pt-2 pb-3 md:hidden";

/** The small bar of the handle. Its grey is the one of the handle of Modal, the same in the light and the dark theme. */
const handleClass = "h-1 w-10 rounded-full bg-handle";

/**
 * The body: it scrolls. It has no padding at the sides, so the rows of a menu
 * touch the edges of the sheet. With no footer it leaves room for the safe
 * area at the bottom of a phone.
 */
const bodyClass = "min-h-0 flex-1 overflow-y-auto py-2";

/**
 * The header when the title is hidden: it floats at the top right, over the
 * first row of the content, under the handle on a phone and at the top from
 * "md" (where there is no handle). Only the close button and the actions show.
 */
const floatingHeaderClass = "absolute end-0 top-6 z-10 py-1 pl-0 md:top-0 md:py-3 md:pl-0";
const bodyWithoutFooterClass = "pb-[calc(var(--spacing)*2+env(safe-area-inset-bottom))] md:pb-2";

/** The footer: its buttons are on the right. It stays at the bottom, above the safe area of a phone. */
const footerClass =
  "flex shrink-0 flex-wrap justify-end gap-2 border-t border-default px-4 pt-3 pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))] md:px-6 md:pb-3";

/** How far down, in pixels, a swipe must move the sheet to close it. */
export const SHEET_SWIPE_DISTANCE = 80;
/** How fast, in pixels per millisecond, a short swipe down must be to close the sheet. */
export const SHEET_SWIPE_SPEED = 0.5;

export type SheetProps = Omit<ComponentProps<"div">, "title"> & {
  /**
   * false: the Sheet renders nothing, and moves no focus and locks no scroll.
   * true, or missing: the sheet is shown. An app that keeps the Sheet in its
   * tree writes open={isOpen}; an app that renders the Sheet only while it is
   * open leaves the prop out.
   */
  open?: boolean;
  /** The title of the sheet. It is also its name for a screen reader. */
  title: ReactNode;
  /**
   * true: the title is not shown, and a screen reader still reads it. For a
   * sheet whose content shows what it is about, for example the options of an
   * item that start with the item. When missing: false.
   */
  hideTitle?: boolean;
  /**
   * Called when a person closes the sheet: the button with the cross, the
   * Escape key, a press on the dark layer, or a swipe down on the handle.
   * The app then stops rendering the Sheet, or sets "open" to false.
   */
  onClose: () => void;
  /** Buttons or links next to the title, before the button that closes the sheet. */
  actions?: ReactNode;
  /** Stays at the bottom of the sheet, outside the part that scrolls, for example the buttons of a short form. */
  footer?: ReactNode;
  /** The name of the button that closes the sheet, for a screen reader. When missing: "Close". */
  closeLabel?: string;
  /**
   * Where the focus goes when the sheet closes and the element that opened
   * it is no longer on the page. When missing, or when that element is still
   * on the page: the focus goes back to that element.
   */
  fallbackFocus?: RefObject<HTMLElement | null>;
};

/**
 * A panel that rises from the bottom of a phone, for menus, options and short
 * forms. From 768 pixels it is a dialog in the middle of the screen.
 *
 * The app renders it while it is open, and stops rendering it in "onClose":
 * {isOpen ? <Sheet title="Options" onClose={close}>...</Sheet> : null}
 * Or it keeps the Sheet in its tree and opens it with the prop "open".
 *
 * - The focus goes into the sheet when it opens: to the element with the
 *   attribute data-overlay-autofocus, or to the sheet itself.
 * - Tab and Shift+Tab stay inside the sheet.
 * - Escape closes the sheet. With several overlays open, only the newest.
 * - When it closes, the focus goes back to the element that had it before.
 *   When that element left the page, the focus goes to "fallbackFocus".
 * - A press on the dark layer closes it. On a phone, a swipe down on the
 *   handle closes it too. The page behind does not scroll.
 * - It has aria-modal="true": a screen reader reads only the sheet.
 * - "className", every other prop and "ref" go to the panel, the element with role="dialog".
 */
export function Sheet({ open = true, ...props }: SheetProps) {
  // The sheet is rendered into <body>, which the server does not have.
  const isClient = useIsClient();
  // With open={false} nothing is mounted, so no effect of the sheet runs.
  return open && isClient ? <SheetDialog {...props} /> : null;
}

/** Where a swipe on the handle started: the position and the time. */
type SwipeStart = { y: number; time: number };

function SheetDialog({
  title,
  hideTitle = false,
  onClose,
  actions,
  footer,
  closeLabel = "Close",
  fallbackFocus,
  className,
  children,
  ref,
  ...panelProps
}: Omit<SheetProps, "open">) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  /** The click closes only when the press started on the dark layer: selecting text and letting go outside does not close. */
  const pressedBackdrop = useRef(false);
  const swipeStart = useRef<SwipeStart | null>(null);

  const fallbackFocusRef = useRef(fallbackFocus);
  useEffect(() => {
    fallbackFocusRef.current = fallbackFocus;
  }, [fallbackFocus]);

  // Before useOverlayLayer on purpose, as in Modal: it runs while the focus is
  // still on the element that opened the sheet.
  useEffect(() => {
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) {
        return;
      }
      fallbackFocusRef.current?.current?.focus();
    };
  }, []);

  const token = useOverlayToken();
  useOverlayLayer({ token, panelRef, onEscape: onClose, containFocus: true });

  // The page behind does not scroll while the sheet is open.
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  /** Moves the panel down by "distance" pixels, with no transition while the finger moves it. */
  const movePanel = (distance: number, isDragging: boolean) => {
    const panel = panelRef.current;
    if (panel === null) {
      return;
    }
    panel.style.transform = distance > 0 ? `translateY(${distance}px)` : "";
    panel.style.transition = isDragging ? "none" : "";
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = { y: event.clientY, time: performance.now() };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    if (start !== null) {
      movePanel(event.clientY - start.y, true);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (start === null) {
      return;
    }
    const distance = event.clientY - start.y;
    const elapsed = Math.max(performance.now() - start.time, 1);
    if (distance >= SHEET_SWIPE_DISTANCE || (distance > 0 && distance / elapsed >= SHEET_SWIPE_SPEED)) {
      onClose();
      return;
    }
    // Not far or fast enough: the sheet goes back to its place.
    movePanel(0, false);
  };

  const handlePointerCancel = () => {
    swipeStart.current = null;
    movePanel(0, false);
  };

  return createPortal(
    <div
      className={backdropClass}
      data-slot="backdrop"
      // The dark layer is part of the overlay: a click on it is handled here, not as a click behind a panel.
      {...{ [OVERLAY_PANEL_ATTRIBUTE]: "" }}
      onMouseDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) {
          onClose();
        }
        pressedBackdrop.current = false;
      }}
    >
      <div
        aria-labelledby={titleId}
        {...panelProps}
        ref={mergeRefs(panelRef, ref)}
        {...{ [OVERLAY_PANEL_ATTRIBUTE]: "" }}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={classNames(panelClass, className)}
      >
        <div
          aria-hidden="true"
          className={handleAreaClass}
          data-slot="handle"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className={handleClass} />
        </div>
        <OverlayHeader
          id={titleId}
          title={title}
          hideTitle={hideTitle}
          className={hideTitle ? floatingHeaderClass : undefined}
          actions={actions}
          closeLabel={closeLabel}
          onClose={onClose}
        />
        <div className={classNames(bodyClass, footer ? undefined : bodyWithoutFooterClass)} data-slot="body">
          {children}
        </div>
        {footer ? (
          <div className={footerClass} data-slot="footer">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
