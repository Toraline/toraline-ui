import type { ComponentProps, ElementType } from "react";
import { classNames } from "../shared/class-names.js";
import { focusRingClass } from "../shared/focus-ring.js";

/*
 * The classes are the ones of the BackToListLink of the app Intraweb
 * (components/ui/record-detail.tsx), plus the focus ring of the library.
 */

/** A small link in the quiet text color, darker under the pointer, with the arrow before the text. */
const linkClass = classNames(
  "inline-flex items-center gap-1 rounded-md text-sm font-medium text-secondary hover:text-primary",
  focusRingClass,
);

/** The arrow: 16 pixels. The shape is the icon "arrow-left" of Lucide (https://lucide.dev, ISC license), the icon Intraweb shows. */
function ArrowLeftIcon() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-slot="icon"
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

/** The texts of BackToListLink. An app in another language gives its own in the prop "labels". */
export type BackToListLinkLabels = {
  /** The text of the link. */
  backToList: string;
};

/** The texts in English. */
const defaultLabels: BackToListLinkLabels = {
  backToList: "Back to the table",
};

export type BackToListLinkProps = Omit<ComponentProps<"a">, "children"> & {
  /** The address of the table, usually with the record open next to it. */
  href: string;
  /**
   * The component that renders the link. It receives "href", "className" and
   * "children". When missing: "a". A Next.js app gives the Link of "next/link".
   */
  linkComponent?: ElementType;
  /** The texts of the component. A missing text keeps its English default. */
  labels?: Partial<BackToListLinkLabels>;
};

/**
 * The link "Back to the table" above a RecordDetail with mode="page": it
 * goes back to the table, usually with the record open next to it.
 *
 * - It is a real link: an <a>, or the component the app gives.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the link, and "ref" points to it.
 */
export function BackToListLink({
  linkComponent: LinkComponent = "a",
  labels: givenLabels,
  className,
  ...linkProps
}: BackToListLinkProps) {
  const labels = { ...defaultLabels, ...givenLabels };
  return (
    <LinkComponent {...linkProps} className={classNames(linkClass, className)}>
      <ArrowLeftIcon />
      {labels.backToList}
    </LinkComponent>
  );
}
