/**
 * How the small photos are placed. The first one is the default. "row": side
 * by side. "column": one under the other, larger. "responsive": a row on a
 * narrow screen, and a column from the breakpoint "md".
 */
export const photoPickerOrientations = ["row", "column", "responsive"] as const;
export type PhotoPickerOrientation = (typeof photoPickerOrientations)[number];
