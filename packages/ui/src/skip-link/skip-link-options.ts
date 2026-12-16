/*
 * The values of SkipLink that a Server Component may read. This file has no
 * "use client": Next.js does not let a Server Component read a value that a
 * "use client" file exports, and SkipLink.tsx has that line.
 */

/**
 * The id of the main element of a page: the target of the skip link when the
 * app gives no "href". AppShell gives it to its <main> when the app gives no
 * "mainId", so the two defaults match.
 */
export const mainContentId = "main-content";

/** The texts of SkipLink. An app gives its own in the prop "labels". */
export type SkipLinkLabels = {
  /** The text of the link. */
  skipToContent: string;
};

/** The texts in English. */
export const defaultSkipLinkLabels: SkipLinkLabels = {
  skipToContent: "Skip to content",
};
