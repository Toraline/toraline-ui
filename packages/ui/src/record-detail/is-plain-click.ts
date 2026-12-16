import type { MouseEvent } from "react";

/**
 * true for a plain press of the main button of the pointer: no Ctrl, Cmd,
 * Shift or Alt, and not the middle button. On the link of a record's name in a
 * table, a plain press opens the detail next to the table, and any other press
 * lets the browser follow the link (a new tab, for example).
 *
 * It is the helper of Intraweb's record-detail.tsx, unchanged.
 */
export function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
