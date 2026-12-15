/**
 * The list of the sizes of Sheet.
 * It is in a file with no "use client", so a Server Component can read it.
 */

/**
 * The widest the dialog gets from the breakpoint "md" (768 pixels): 384
 * pixels for "sm" and 512 for "md". On a phone the sheet is as wide as the
 * screen. The default is "md".
 */
export const sheetSizes = ["sm", "md"] as const;
export type SheetSize = (typeof sheetSizes)[number];
