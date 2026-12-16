/**
 * The list of the modes of RecordDetail and the type of its texts. They are in
 * a file with no "use client", so a Server Component can read them.
 */

/**
 * The modes of the detail. The first one is the default.
 * "panel": next to the table, without covering it. "page": the record's own page, without the table.
 */
export const recordDetailModes = ["panel", "page"] as const;
export type RecordDetailMode = (typeof recordDetailModes)[number];

/** The texts of RecordDetail. An app in another language gives its own in the prop "labels". */
export type RecordDetailLabels = {
  /** The link to the record's own page, shown in the mode "panel" when "fullPageHref" is given. */
  fullScreen: string;
  /** The name of the close button for a screen reader, in the mode "panel" when "onClose" is given. */
  close: string;
};
