"use client";

import type { ComponentProps, ReactNode } from "react";
import { Button } from "../button/index.js";
import { classNames } from "../shared/class-names.js";

/*
 * The classes are the ones of the Pagination of the portfolio monorepo and of
 * the boilerplate (packages/ui/src/components/pagination.tsx): the two buttons
 * and the text in one line, 12 pixels apart, that goes to the next line when
 * the place is narrow. The text has the small size and the quiet color.
 */
const rootClass = "flex flex-wrap items-center gap-3";

const statusClass = "text-sm text-secondary";

export type PaginationLabels = {
  /** The name of the group for a screen reader, for example "Pages of the list". */
  navigation: string;
  /** The text of the button for the page before. */
  previous: string;
  /** The text of the button for the page after. */
  next: string;
  /** The text between the buttons. It receives the page that is shown and the number of pages. */
  status: (page: number, pageCount: number) => ReactNode;
};

/** The texts in English. An app gives its own in the prop "labels". */
const defaultLabels: PaginationLabels = {
  navigation: "Pagination",
  previous: "Previous",
  next: "Next",
  status: (page, pageCount) => `Page ${page} of ${pageCount}`,
};

export type PaginationProps = ComponentProps<"nav"> & {
  /** The number of the page that is shown. The first page is 1. */
  page: number;
  /** How many pages the list has. With 1 or less the component shows nothing. */
  pageCount: number;
  /** Called with the number of the page that the person asked for. */
  onPageChange: (page: number) => void;
  /** The texts. Each one has an English default. */
  labels?: Partial<PaginationLabels>;
};

/**
 * The page controls of a list that is not a table: the button for the page
 * before, the page that is shown ("Page 2 of 3"), and the button for the page
 * after.
 *
 * - It is a <nav> with the name "labels.navigation". The two buttons are the
 *   Button of this library, "secondary" and "sm". The button for the page
 *   before is disabled on the first page, the one for the page after on the
 *   last page.
 * - It shows nothing when the list has one page or none.
 * - The text between the buttons has aria-live="polite", so a screen reader
 *   says the new page after a press.
 * - "className" is added after the library's classes. Every other prop goes
 *   to the <nav>, and "ref" points to it.
 * - It is a Client Component, because it has the event handlers of the buttons.
 */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  labels: givenLabels,
  className,
  ...navProps
}: PaginationProps) {
  const labels = { ...defaultLabels, ...givenLabels };

  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav aria-label={labels.navigation} {...navProps} className={classNames(rootClass, className)}>
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        data-slot="previous"
      >
        {labels.previous}
      </Button>
      <span aria-live="polite" className={statusClass} data-slot="status">
        {labels.status(page, pageCount)}
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        data-slot="next"
      >
        {labels.next}
      </Button>
    </nav>
  );
}
