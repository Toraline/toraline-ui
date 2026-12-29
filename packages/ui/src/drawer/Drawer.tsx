"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { createPortal } from "react-dom";
import { DiscardConfirmation } from "../discard-confirmation/DiscardConfirmation.js";
import type { DiscardConfirmationTexts } from "../discard-confirmation/DiscardConfirmation.js";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import { mergeRefs } from "../shared/merge-refs.js";
import { useIsPhone } from "../shared/phone.js";
import { tabbableElements } from "../shared/overlay/focusable.js";
import { OverlayHeader } from "../shared/overlay/OverlayHeader.js";
import { useIsClient } from "../shared/overlay/use-is-client.js";
import {
  OVERLAY_PANEL_ATTRIBUTE,
  useOverlayLayer,
  useOverlayToken,
} from "../shared/overlay/use-overlay-layer.js";
import { useUnsavedChanges } from "../shared/overlay/use-unsaved-changes.js";
import type { DrawerSide } from "./drawer-options.js";

/*
 * The classes of Drawer are the ones of the Drawer of the app Intraweb
 * (components/ui/overlay.tsx). A panel on one side of the screen (the right
 * by default, or the left), above a dark layer that covers the page. On a
 * phone it leaves a strip of 56 pixels of the page visible; from the
 * breakpoint "md" of Tailwind CSS (768 pixels) it has round corners on the side
 * that faces the page. The dark layer from "md" on is the library's own:
 * Intraweb keeps the page next to the panel usable, which is modal={false}.
 */

/**
 * The panel: the full height of the window. On a phone it is 56 pixels
 * narrower than the screen, so the page stays visible on the other side. It
 * shows no outline when it has the focus itself.
 */
const panelClass =
  "fixed inset-y-0 z-40 flex w-[calc(100%-var(--spacing)*14)] flex-col bg-surface shadow-2xl focus:outline-none md:w-full";

/** The dark layer behind the panel. */
const backdropClass = "fixed inset-0 z-40 bg-overlay";
/** With modal={false} there is none from "md" on: the page next to the panel stays usable. */
const phoneBackdropClass = "md:hidden";

/**
 * The side the panel opens from. From the breakpoint "md" the round corners
 * are on the side that faces the page.
 */
const sideClass: Record<DrawerSide, string> = {
  right: "right-0 md:rounded-l-2xl",
  left: "left-0 md:rounded-r-2xl",
};

/** The widest the panel gets from the breakpoint "md": 512 pixels, or 896 pixels for a wide panel. */
const narrowClass = "md:max-w-lg";
const wideClass = "md:max-w-4xl";

/**
 * The content. It scrolls; the header and the footer stay in place. When it
 * can get the focus (see below), the focus ring is drawn inside it.
 */
const bodyClass = classNames(
  "flex-1 overflow-y-auto p-4 md:p-6",
  focusRingClass,
  "focus-visible:-outline-offset-2",
);

/** The footer: its buttons are on the right. */
const footerClass = "flex flex-wrap justify-end gap-2 border-t border-default px-4 py-3 md:px-6";

export type DrawerProps = Omit<ComponentProps<"div">, "title"> & {
  /** The title of the panel. It is also its name for a screen reader. */
  title: ReactNode;
  /**
   * Called when a person closes the panel: the button with the cross, the
   * Escape key or a press on the dark layer. The app then stops rendering the Drawer.
   */
  onClose: () => void;
  /** Buttons or links next to the title, before the button that closes the panel. */
  actions?: ReactNode;
  /**
   * Stays at the bottom of the panel, outside the part that scrolls, for
   * example the button "Save" of a form (a button with form="the id of the form").
   */
  footer?: ReactNode;
  /** true for a wide panel (896 pixels), for a form with a table. When missing: false (512 pixels). */
  wide?: boolean;
  /**
   * The side of the window the panel opens from: "right", or "left" (for
   * example a panel of shortcuts opened by a button at the top left). The
   * side is the same in a right-to-left page. When missing: "right".
   */
  side?: DrawerSide;
  /**
   * true: a dark layer covers the page, a press on it closes the panel, and the
   * focus stays inside. false: from the breakpoint "md" there is no layer, and
   * the page next to the panel stays usable, for example a list whose rows open
   * in the panel. On a phone the panel is always as with true. When missing: true.
   */
  modal?: boolean;
  /** The name of the button that closes the panel, for a screen reader. When missing: "Close". */
  closeLabel?: string;
  /**
   * The 4 texts of the question "discard the changes?". When the app gives
   * them, the panel asks before it closes with something typed and not saved,
   * and with modal={false} before a click on the page next to it is done. When missing: no question.
   */
  discardConfirmation?: DiscardConfirmationTexts;
};

/**
 * A panel on one side of the screen (the right by default, or the left), above
 * the page, for example the details of the row a person chose in a list.
 *
 * The app renders it while it is open, and stops rendering it in "onClose":
 * {isOpen ? <Drawer title="Order 12" onClose={close}>...</Drawer> : null}
 *
 * - The focus goes into the panel when it opens: to the element with the
 *   attribute data-overlay-autofocus, or to the panel itself.
 * - Tab and Shift+Tab stay inside the panel.
 * - Escape closes the panel. With several overlays open, only the newest.
 * - When it closes, the focus goes back to the element that had it before.
 * - A dark layer covers the page. A press on it closes the panel, and asks
 *   first with "discardConfirmation".
 * - With "modal={false}", from the breakpoint "md" there is no dark layer: the
 *   page next to the panel can still be clicked, and gets the focus. On a phone
 *   the page next to the panel is only 56 pixels wide, so the layer stays.
 * - With "discardConfirmation": a person who typed in a field inside the
 *   panel and did not send the form is asked before the panel closes, and with
 *   "modal={false}" before a click on the page next to it is done. After
 *   "discard", that click is done again. A field with the attribute data-overlay-ignore-dirty does not count.
 * - While it is open, <body> has the attribute data-drawer-open ("narrow" or
 *   "wide") and data-drawer-side ("right" or "left"), so the CSS of the app
 *   can make room for the panel on the correct side.
 * - "className", every other prop and "ref" go to the panel, the element with role="dialog".
 */
export function Drawer(props: DrawerProps) {
  // The panel is rendered into <body>, which the server does not have.
  return useIsClient() ? <DrawerPanel {...props} /> : null;
}

function DrawerPanel({
  title,
  onClose,
  actions,
  footer,
  wide = false,
  side = "right",
  modal = true,
  closeLabel = "Close",
  discardConfirmation,
  className,
  children,
  ref,
  ...panelProps
}: DrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [isBodyInTabOrder, setIsBodyInTabOrder] = useState(false);

  const token = useOverlayToken();
  const { requestClose, isAsking, discard, keepEditing } = useUnsavedChanges({
    enabled: discardConfirmation !== undefined,
    panelRef,
    token,
    onClose,
  });
  const isPhone = useIsPhone();
  const isModal = modal || isPhone;
  useOverlayLayer({ token, panelRef, onEscape: requestClose, containFocus: isModal });

  // Content with nothing to stop at (only text) is put in the Tab order itself,
  // so a person who uses the keyboard can scroll it with the arrow keys.
  useEffect(() => {
    const body = bodyRef.current;
    if (body !== null) {
      setIsBodyInTabOrder(tabbableElements(body).length === 0);
    }
  });

  // The CSS of the app can make room for the panel: body[data-drawer-open="narrow"] main { ... }
  useEffect(() => {
    document.body.dataset.drawerOpen = wide ? "wide" : "narrow";
    document.body.dataset.drawerSide = side;
    return () => {
      delete document.body.dataset.drawerOpen;
      delete document.body.dataset.drawerSide;
    };
  }, [wide, side]);

  return createPortal(
    <>
      <div
        aria-hidden="true"
        {...{ [OVERLAY_PANEL_ATTRIBUTE]: "" }}
        className={classNames(backdropClass, !modal && phoneBackdropClass)}
        data-slot="backdrop"
        onClick={requestClose}
      />
      <div
        aria-labelledby={titleId}
        {...panelProps}
        ref={mergeRefs(panelRef, ref)}
        {...{ [OVERLAY_PANEL_ATTRIBUTE]: "" }}
        role="dialog"
        aria-modal={isModal ? "true" : "false"}
        tabIndex={-1}
        className={classNames(panelClass, sideClass[side], wide ? wideClass : narrowClass, className)}
        data-wide={wide}
        data-side={side}
      >
        <OverlayHeader
          id={titleId}
          title={title}
          actions={actions}
          closeLabel={closeLabel}
          onClose={requestClose}
        />
        <div
          ref={bodyRef}
          className={bodyClass}
          data-slot="body"
          tabIndex={isBodyInTabOrder ? 0 : undefined}
        >
          {children}
        </div>
        {footer === undefined || footer === null || footer === false ? null : (
          <div className={footerClass} data-slot="footer">
            {footer}
          </div>
        )}
      </div>
      {isAsking && discardConfirmation !== undefined ? (
        <DiscardConfirmation {...discardConfirmation} onDiscard={discard} onKeepEditing={keepEditing} />
      ) : null}
    </>,
    document.body,
  );
}
