/*
 * The functions and the class of a reorder, with no "use client": a Server
 * Component can read them. They are the ones of the app Intraweb
 * (components/ui/drag-reorder.tsx).
 */

/** The key of a row: what the app uses to tell one row from another. */
export type DragReorderKey = string | number;

/**
 * Takes "from" to the position of "to": before it when it goes up, after it
 * when it goes down. Returns the same array when nothing moves.
 */
export function moveKey<Key extends DragReorderKey>(keys: Key[], from: Key, to: Key): Key[] {
  const target = keys.indexOf(to);
  if (from === to || target < 0 || !keys.includes(from)) return keys;
  const rest = keys.filter((key) => key !== from);
  rest.splice(target, 0, from);
  return rest;
}

/**
 * Puts the items of "keys" in that order, in the positions they already had;
 * the other items stay where they are. This is what a filtered list on the
 * screen needs: only the visible items change places.
 */
export function applyOrder<Item, Key extends DragReorderKey>(
  items: Item[],
  getKey: (item: Item) => Key,
  keys: Key[],
): Item[] {
  const wanted = new Set(keys);
  const byKey = new Map(items.map((item) => [getKey(item), item]));
  const ordered = keys.flatMap((key) => (byKey.has(key) ? [byKey.get(key) as Item] : []));
  let next = 0;
  return items.map((item) => (wanted.has(getKey(item)) ? (ordered[next++] ?? item) : item));
}

/**
 * The classes of a row that useDragReorder marks: the row where the dragged
 * row will drop has the selected background and an outline of 2 pixels inside
 * its edge in the focus color; the dragged row has 75% of its opacity. An app
 * puts them on the row, next to the "rowProps" of the hook.
 *
 * Intraweb gives the dragged row 50% of its opacity. At 50% the text of the
 * row has a contrast of 3.4 on a white background; at 75% it has more than
 * 4.5 in both themes.
 */
export const dragRowClass =
  "data-[drag-over=true]:bg-selected data-[drag-over=true]:outline-2 data-[drag-over=true]:-outline-offset-2 data-[drag-over=true]:outline-focus data-[dragging=true]:opacity-75";
