"use client";

import { useState } from "react";
import type { DragEvent, HTMLAttributes } from "react";
import { moveKey } from "./reorder.js";
import type { DragReorderKey } from "./reorder.js";

/*
 * The hook is the useDragReorder of the app Intraweb
 * (components/ui/drag-reorder.tsx), with the same behaviour.
 */

/** The props the hook gives the handle of a row: the start of a drag. They go on a DragHandle. */
export type DragHandleDragProps = {
  draggable: true;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDragEnd: (event: DragEvent<HTMLElement>) => void;
};

/** The props the hook gives a row: where the dragged row can drop, and the marks of the drag. */
export type DragRowProps = Pick<HTMLAttributes<HTMLElement>, "onDragOver" | "onDrop"> & {
  /** "true" on the row where the dragged row will drop. */
  "data-drag-over"?: "true";
  /** "true" on the row that is dragged. */
  "data-dragging"?: "true";
};

export type DragReorder<Key extends DragReorderKey> = {
  /** The props of the handle of the row "key" of the list "list". */
  handleProps: (list: string, key: Key) => DragHandleDragProps;
  /** The props of the row "key" of the list "list", whose rows are "keys" in their order. */
  rowProps: (list: string, key: Key, keys: Key[]) => DragRowProps;
};

/**
 * Reorder by a drag, with the native drag and drop of the browser. Each list
 * has an id ("list") and takes only its own rows: a row of one list cannot
 * drop in another, for example the products of a category. The handle starts
 * the drag; the whole row takes the drop. The drag is the pointer way to
 * reorder; the keyboard way is the two buttons of MoveButtons.
 *
 * "onReorder" is called with the id of the list and its keys in the new
 * order, after a drop that changes the order.
 */
export function useDragReorder<Key extends DragReorderKey>(
  onReorder: (list: string, keys: Key[]) => void,
): DragReorder<Key> {
  const [dragging, setDragging] = useState<{ list: string; key: Key } | null>(null);
  const [over, setOver] = useState<Key | null>(null);

  function reset() {
    setDragging(null);
    setOver(null);
  }

  function handleProps(list: string, key: Key): DragHandleDragProps {
    return {
      draggable: true,
      onDragStart(event) {
        event.dataTransfer.effectAllowed = "move";
        // Firefox starts a drag only when it has some data.
        event.dataTransfer.setData("text/plain", String(key));
        // The image under the pointer is the whole row, not only the handle.
        const row = event.currentTarget.closest("tr, li");
        if (row) event.dataTransfer.setDragImage(row, 16, 16);
        setDragging({ list, key });
      },
      onDragEnd: reset,
    };
  }

  function rowProps(list: string, key: Key, keys: Key[]): DragRowProps {
    const active = dragging?.list === list;
    return {
      onDragOver(event) {
        if (!active) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        if (over !== key) setOver(key);
      },
      onDrop(event) {
        if (!active || !dragging) return;
        event.preventDefault();
        const next = moveKey(keys, dragging.key, key);
        reset();
        if (next !== keys) onReorder(list, next);
      },
      "data-drag-over": active && over === key && dragging.key !== key ? "true" : undefined,
      "data-dragging": active && dragging.key === key ? "true" : undefined,
    };
  }

  return { handleProps, rowProps };
}
