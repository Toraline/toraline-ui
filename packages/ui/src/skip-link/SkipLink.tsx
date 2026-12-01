"use client";

import type { ComponentProps, MouseEvent } from "react";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";
import { defaultSkipLinkLabels, mainContentId } from "./skip-link-options.js";
import type { SkipLinkLabels } from "./skip-link-options.js";

/*
 * The classes are the ones of the SkipLink of the app Intraweb
 * (components/layout/skip-link.tsx). The link is only for a screen reader
 * ("sr-only") until it has the focus: then it is a button in the top left
 * corner of the window, above everything else, with the text in the values of
 * Intraweb's text style "label".
 */
const rootClass = classNames(
  "sr-only rounded-md bg-primary px-4 py-2 font-heading text-sm/5 font-medium text-inverse",
  "focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70]",
  focusRingClass,
);

export type SkipLinkProps = Omit<ComponentProps<"a">, "children"> & {
  /** The address of the link: "#" and the id of the main element. When missing: "#main-content". */
  href?: string;
  /** The texts. When missing, or for each missing text: the English default. */
  labels?: Partial<SkipLinkLabels>;
};

/**
 * The first link of a page, for a person who uses the keyboard: it is hidden
 * until it has the focus, and a press on it moves the focus to the main
 * element, past the menu.
 *
 * - A press moves the focus to the element whose id is in "href", when the
 *   page has it, and the address of the page does not change. The element
 *   must be able to get the focus: AppShell gives its <main> tabIndex={-1}.
 *   When the page has no such element, the press is a normal press on a link.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <a>, and "ref" points to it.
 */
export function SkipLink({
  href = `#${mainContentId}`,
  labels: givenLabels,
  className,
  onClick,
  ...anchorProps
}: SkipLinkProps) {
  const labels = { ...defaultSkipLinkLabels, ...givenLabels };

  const moveFocus = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !href.startsWith("#")) {
      return;
    }
    const target = event.currentTarget.ownerDocument.getElementById(href.slice(1));
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  return (
    <a {...anchorProps} href={href} className={classNames(rootClass, className)} onClick={moveFocus}>
      {labels.skipToContent}
    </a>
  );
}
